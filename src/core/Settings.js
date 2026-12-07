import { detectLang, LANGS } from '../i18n/index.js';
import { AUDIO_FIELDS, loadAudio, saveAudio } from '../../shared/audioSettings.js';

export const KEY = 'game_street_settings';
export const TIMES = ['auto', 'day', 'dusk', 'night'];
const DEFAULTS = { music: 0.6, rain: 0.5, sfx: 0.65 };

const volume = (value, fallback) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;

export function sanitize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    lang: LANGS.includes(r.lang) ? r.lang : null,
    music: volume(r.music, DEFAULTS.music),
    rain: volume(r.rain, DEFAULTS.rain),
    sfx: volume(r.sfx, DEFAULTS.sfx),
    musicOn: r.musicOn === undefined ? r.muted !== true : r.musicOn !== false,
    sfxOn: r.sfxOn === undefined ? r.muted !== true : r.sfxOn !== false,
    time: TIMES.includes(r.time) ? r.time : 'auto',
    lastGame: typeof r.lastGame === 'string' ? r.lastGame : null,
  };
}

export function safeStorage() {
  try {
    const store = window.localStorage;
    store.setItem('__probe', '1');
    store.removeItem('__probe');
    return store;
  } catch {
    const memory = new Map();
    return {
      getItem: (k) => memory.get(k) ?? null,
      setItem: (k, v) => memory.set(k, String(v)),
      removeItem: (k) => memory.delete(k),
    };
  }
}

export default class Settings {
  constructor(storage, language) {
    this.storage = storage;
    this.detected = detectLang(language);
    this.listeners = new Set();
    let raw = null;
    try {
      raw = JSON.parse(storage.getItem(KEY));
    } catch {
      raw = null;
    }
    this.audio = loadAudio(storage, raw);
    this.data = sanitize({ ...raw, ...this.audio });
  }

  get lang() {
    return this.data.lang || this.detected;
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    const next = sanitize({ ...this.data, [key]: value });
    if (JSON.stringify(next) === JSON.stringify(this.data)) return;
    this.data = next;
    if (AUDIO_FIELDS.includes(key)) this.audio = saveAudio(this.storage, next);
    const own = Object.fromEntries(Object.entries(next).filter(([field]) => !AUDIO_FIELDS.includes(field)));
    try {
      this.storage.setItem(KEY, JSON.stringify(own));
    } catch {
      /* storage full or blocked: the setting still holds for this visit */
    }
    this.listeners.forEach((fn) => fn(key, next[key]));
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}
