import { TANKS } from '../data/tanks.js';
import { SPECIES, STAGES, TANK_CAPACITY } from '../data/species.js';
import { DECOR, SLOT_COUNT } from '../data/decor.js';
import { VERSION } from './GameState.js';
import { newCare } from '../systems/care.js';

export const SAVE_KEY = 'aquarium_save';
export const BACKUP_KEY = 'aquarium_save_backup';

function cleanFish(list, tankId) {
  const out = [];
  const seen = new Set();
  let used = 0;
  for (const f of Array.isArray(list) ? list : []) {
    const spec = SPECIES[f?.species];
    if (!spec || !spec.tanks.includes(tankId) || !STAGES.includes(f.stage)) continue;
    if (!Number.isInteger(f.id) || f.id < 1 || seen.has(f.id)) continue;
    if (used + spec.capacity > TANK_CAPACITY) continue;
    seen.add(f.id);
    used += spec.capacity;
    out.push({ id: f.id, species: f.species, stage: f.stage });
  }
  return out;
}

function cleanDecor(list, tankId) {
  if (!Array.isArray(list)) return undefined;
  const placed = new Set();
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const id = list[i];
    const item = typeof id === 'string' ? DECOR[id] : null;
    if (!item || !item.tanks.includes(tankId) || (item.unique && placed.has(id))) return null;
    placed.add(id);
    return id;
  });
}

function cleanCare(raw) {
  const unit = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1);
  return raw && typeof raw === 'object' ? { food: unit(raw.food), clean: unit(raw.clean) } : newCare();
}

export function parseSave(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object' || !Number.isInteger(data.version) || data.version < 1 || data.version > VERSION) return null;
  const setups = {};
  for (const id of Object.keys(TANKS)) {
    const setup = data.setups?.[id];
    if (setup && typeof setup === 'object') {
      setups[id] = { fish: cleanFish(setup.fish, id), decor: cleanDecor(setup.decor, id) ?? [...TANKS[id].defaultDecor], care: cleanCare(setup.care) };
    }
  }
  const tank = typeof data.tank === 'string' && TANKS[data.tank] ? data.tank : null;
  const savedAt = Number.isFinite(data.savedAt) && data.savedAt > 0 ? data.savedAt : null;
  return { version: VERSION, tank, savedAt, setups };
}

export default class SaveManager {
  constructor(storage) {
    this.storage = storage;
  }

  load() {
    try {
      const raw = this.storage?.getItem(SAVE_KEY);
      if (raw == null) return null;
      const save = parseSave(raw);
      if (!save) this.storage.setItem(BACKUP_KEY, raw);
      return save;
    } catch {
      return null;
    }
  }

  save(state) {
    try {
      this.storage?.setItem(SAVE_KEY, JSON.stringify(state.snapshot()));
    } catch {
      return false;
    }
    return true;
  }
}
