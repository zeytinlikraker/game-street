export const SETTINGS_KEY = 'kedi_settings';
export const LEGACY_MUSIC_KEY = 'kedi_bgm_muted';
export const LEGACY_SFX_KEY = 'kedi_sfx_muted';

export const DEFAULTS = {
  music: 0.5,
  effects: 0.65,
  musicMuted: false,
  sfxMuted: false,
};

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
    if (!saved) saved = this._legacy();
    this.values = sanitize(saved);
  }

  _legacy() {
    try {
      return {
        musicMuted: this.storage?.getItem(LEGACY_MUSIC_KEY) === 'true',
        sfxMuted: this.storage?.getItem(LEGACY_SFX_KEY) === 'true',
      };
    } catch {
      return null;
    }
  }

  get(key) {
    return this.values[key];
  }

  set(key, value) {
    this.values = sanitize({ ...this.values, [key]: value });
    try {
      this.storage?.setItem(SETTINGS_KEY, JSON.stringify(this.values));
      this.storage?.setItem(LEGACY_MUSIC_KEY, String(this.values.musicMuted));
      this.storage?.setItem(LEGACY_SFX_KEY, String(this.values.sfxMuted));
    } catch {
      this.storage = null;
    }
    this.listeners.forEach((listener) => listener(key, this.values[key]));
  }

  onChange(listener) {
    this.listeners.push(listener);
  }
}
