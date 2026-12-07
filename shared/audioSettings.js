// One audio record shared by Game Street and every game (same origin, same localStorage key).
export const AUDIO_KEY = 'game_street_audio';
export const AUDIO_DEFAULTS = { music: 0.6, sfx: 0.65, rain: 0.5, musicOn: true, sfxOn: true };
export const AUDIO_FIELDS = Object.keys(AUDIO_DEFAULTS);

const volume = (value, fallback) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.round(Math.min(1, Math.max(0, value)) * 100) / 100 : fallback;

export function cleanAudio(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    music: volume(data.music, AUDIO_DEFAULTS.music),
    sfx: volume(data.sfx, AUDIO_DEFAULTS.sfx),
    rain: volume(data.rain, AUDIO_DEFAULTS.rain),
    musicOn: typeof data.musicOn === 'boolean' ? data.musicOn : AUDIO_DEFAULTS.musicOn,
    sfxOn: typeof data.sfxOn === 'boolean' ? data.sfxOn : AUDIO_DEFAULTS.sfxOn,
  };
}

export function loadAudio(storage, legacy = null) {
  try {
    const saved = JSON.parse(storage?.getItem(AUDIO_KEY));
    if (saved && typeof saved === 'object') return cleanAudio(saved);
  } catch {
    /* fall through to the game's own old settings */
  }
  return cleanAudio(legacy);
}

export function saveAudio(storage, values) {
  const next = cleanAudio(values);
  try {
    storage?.setItem(AUDIO_KEY, JSON.stringify(next));
  } catch {
    /* storage is optional */
  }
  return next;
}
