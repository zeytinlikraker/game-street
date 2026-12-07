import { SCENERY_OPTIONS } from '../systems/daytime.js';

export const SETTINGS_KEY = 'cay_evi_settings';

export const DEFAULTS = {
  master: 0.7,
  ambience: 0.55,
  effects: 0.65,
  music: 0.5,
  muted: false,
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
    this.values = sanitize(saved);
  }

  get(key) {
    return this.values[key];
  }

  set(key, value) {
    this.values = sanitize({ ...this.values, [key]: value });
    try {
      this.storage?.setItem(SETTINGS_KEY, JSON.stringify(this.values));
    } catch {
      this.storage = null;
    }
    this.listeners.forEach((listener) => listener(key, this.values[key]));
  }

  onChange(listener) {
    this.listeners.push(listener);
  }
}
