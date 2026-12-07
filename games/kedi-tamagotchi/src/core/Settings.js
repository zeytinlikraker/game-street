import { AUDIO_FIELDS, loadAudio, saveAudio } from '../../../../shared/audioSettings.js';

export const SETTINGS_KEY = 'kedi_settings';
export const LEGACY_MUSIC_KEY = 'kedi_bgm_muted';
export const LEGACY_SFX_KEY = 'kedi_sfx_muted';

export const defaultStorage = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

function oldAudio(storage) {
  let saved = null;
  try {
    saved = JSON.parse(storage?.getItem(SETTINGS_KEY));
  } catch {
    saved = null;
  }
  const flag = (key) => {
    try {
      return storage?.getItem(key) === 'true';
    } catch {
      return false;
    }
  };
  const musicMuted = typeof saved?.musicMuted === 'boolean' ? saved.musicMuted : flag(LEGACY_MUSIC_KEY);
  const sfxMuted = typeof saved?.sfxMuted === 'boolean' ? saved.sfxMuted : flag(LEGACY_SFX_KEY);
  return { music: saved?.music, sfx: saved?.effects, musicOn: !musicMuted, sfxOn: !sfxMuted };
}

export default class Settings {
  constructor(storage = defaultStorage()) {
    this.storage = storage;
    this.listeners = [];
    this.values = loadAudio(storage, oldAudio(storage));
  }

  get(key) {
    return this.values[key];
  }

  set(key, value) {
    if (!AUDIO_FIELDS.includes(key)) return;
    this.values = saveAudio(this.storage, { ...this.values, [key]: value });
    try {
      this.storage?.setItem(LEGACY_MUSIC_KEY, String(!this.values.musicOn));
      this.storage?.setItem(LEGACY_SFX_KEY, String(!this.values.sfxOn));
    } catch {
      this.storage = null;
    }
    this.listeners.forEach((listener) => listener(key, this.values[key]));
  }

  onChange(listener) {
    this.listeners.push(listener);
  }
}
