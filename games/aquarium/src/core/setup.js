import GameState from './GameState.js';
import SaveManager from './SaveManager.js';

export function safeStorage() {
  try {
    const storage = window.localStorage;
    storage.getItem('aquarium_probe');
    return storage;
  } catch {
    return null;
  }
}

const STATS_SAVE_MS = 30000;

function watchVisibility(state, manager) {
  if (typeof document === 'undefined') return;
  let hiddenAt = null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      manager.save(state);
    } else if (hiddenAt !== null) {
      state.catchUp(Date.now() - hiddenAt);
      hiddenAt = null;
    }
  });
  window.addEventListener('pagehide', () => manager.save(state));
}

export function createState(storage) {
  const manager = new SaveManager(storage);
  const save = manager.load();
  const state = new GameState(save);
  if (save?.savedAt) state.catchUp(Date.now() - save.savedAt);
  for (const event of ['tank', 'fish', 'decor', 'cleaned']) state.on(event, () => manager.save(state));
  let lastSave = Date.now();
  state.on('stats', () => {
    if (Date.now() - lastSave < STATS_SAVE_MS) return;
    lastSave = Date.now();
    manager.save(state);
  });
  watchVisibility(state, manager);
  return state;
}
