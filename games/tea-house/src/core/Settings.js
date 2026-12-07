import { SCENERY_OPTIONS } from '../systems/daytime.js';
import { AUDIO_DEFAULTS, AUDIO_FIELDS, loadAudio, saveAudio } from '../../../../shared/audioSettings.js';

export const SETTINGS_KEY = 'cay_evi_settings';

export const DEFAULTS = {
  ...AUDIO_DEFAULTS,
  dim: 0,
  autoInvite: true,
  language: 'en',
  scenery: 'auto',
};

const CHOICES = { scenery: SCENERY_OPTIONS };

export const defaultStorage = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

function sanitize(saved) {
  const result = { ...DEFAULTS };
  for (const [key, fallback] of Object.entries(DEFAULTS)) {
    const value = saved?.[key];
    if (typeof value !== typeof fallback) continue;
    if (CHOICES[key] && !CHOICES[key].includes(value)) continue;
    result[key] = typeof value === 'number' ? Math.min(1, Math.max(0, value)) : value;
  }
  return result;
}

function oldAudio(saved) {
  if (!saved || typeof saved !== 'object') return null;
  const on = saved.muted !== true;
  return { music: saved.music, sfx: saved.effects, rain: saved.ambience, musicOn: on, sfxOn: on };
}

export default class Settings {
  constructor(storage = defaultStorage()) {
    this.storage = storage;
    this.listeners = [];
    let saved = null;
    try {
      saved = JSON.parse(storage?.getItem(SETTINGS_KEY));
    } catch {
      saved = null;
    }
    this.audio = loadAudio(storage, oldAudio(saved));
    this.values = sanitize({ ...saved, ...this.audio });
  }

  get(key) {
    return this.values[key];
  }

  set(key, value) {
    this.values = sanitize({ ...this.values, [key]: value });
    if (AUDIO_FIELDS.includes(key)) this.audio = saveAudio(this.storage, this.values);
    const own = Object.fromEntries(Object.entries(this.values).filter(([field]) => !AUDIO_FIELDS.includes(field)));
    try {
      this.storage?.setItem(SETTINGS_KEY, JSON.stringify(own));
    } catch {
      this.storage = null;
    }
    this.listeners.forEach((listener) => listener(key, this.values[key]));
  }

  onChange(listener) {
    this.listeners.push(listener);
  }
}
