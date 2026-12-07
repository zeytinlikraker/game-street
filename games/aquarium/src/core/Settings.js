import { AUDIO_DEFAULTS, AUDIO_FIELDS, cleanAudio, loadAudio, saveAudio } from '../../../../shared/audioSettings.js';

export const SETTINGS_KEY = 'aquarium_settings';
export const SCENE_TIMES = ['auto', 'morning', 'day', 'evening', 'night'];
export const DEFAULTS = { ...AUDIO_DEFAULTS, dim: 0, time: 'auto' };

const unit = (value, fallback) => (Number.isFinite(value) ? Math.round(Math.min(1, Math.max(0, value)) * 100) / 100 : fallback);

const valid = (key, value) => {
  if (key === 'time') return SCENE_TIMES.includes(value);
  if (key === 'musicOn' || key === 'sfxOn') return typeof value === 'boolean';
  return Number.isFinite(value);
};

export function cleanSettings(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    ...cleanAudio(data),
    dim: unit(data.dim, DEFAULTS.dim),
    time: SCENE_TIMES.includes(data.time) ? data.time : DEFAULTS.time,
  };
}

function oldAudio(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const music = typeof raw.music === 'boolean' ? (raw.music ? 0.5 : 0) : raw.music;
  return { music, sfx: raw.volume };
}

export default class Settings {
  constructor(storage = null) {
    this.storage = storage;
    this.listeners = [];
    let raw = null;
    try {
      raw = JSON.parse(storage?.getItem(SETTINGS_KEY) ?? 'null');
    } catch {
      raw = null;
    }
    this.values = cleanSettings({ ...raw, ...loadAudio(storage, oldAudio(raw)) });
  }

  get(key) {
    return this.values[key];
  }

  set(key, value) {
    if (!(key in DEFAULTS)) return false;
    if (!valid(key, value)) return false;
    const next = cleanSettings({ ...this.values, [key]: value });
    if (next[key] === this.values[key]) return false;
    this.values = next;
    if (AUDIO_FIELDS.includes(key)) saveAudio(this.storage, next);
    const own = { dim: next.dim, time: next.time };
    try {
      this.storage?.setItem(SETTINGS_KEY, JSON.stringify(own));
    } catch {
      /* storage is optional */
    }
    [...this.listeners].forEach((listener) => listener({ key, value: next[key] }));
    return true;
  }

  on(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}
