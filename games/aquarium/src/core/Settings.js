export const SETTINGS_KEY = 'aquarium_settings';
export const SCENE_TIMES = ['auto', 'morning', 'day', 'evening', 'night'];
export const DEFAULTS = { volume: 0.6, dim: 0, time: 'auto', music: 0.5 };

const unit = (value, fallback) => (Number.isFinite(value) ? Math.round(Math.min(1, Math.max(0, value)) * 100) / 100 : fallback);

const valid = (key, value) => {
  if (key === 'time') return SCENE_TIMES.includes(value);
  return Number.isFinite(value);
};

export function cleanSettings(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    volume: unit(data.volume, DEFAULTS.volume),
    dim: unit(data.dim, DEFAULTS.dim),
    time: SCENE_TIMES.includes(data.time) ? data.time : DEFAULTS.time,
    music: typeof data.music === 'boolean' ? (data.music ? 0.5 : 0) : unit(data.music, DEFAULTS.music),
  };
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
    this.values = cleanSettings(raw);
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
    try {
      this.storage?.setItem(SETTINGS_KEY, JSON.stringify(this.values));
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
