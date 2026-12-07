import { SPECIES, TANK_CAPACITY } from '../data/species.js';
import { TANKS } from '../data/tanks.js';
import { DECOR, SLOT_COUNT } from '../data/decor.js';
import * as care from '../systems/care.js';

export const VERSION = 3;
export const AWAY_MS = 30 * 60 * 1000;

const nextIdOf = (fish) => fish.reduce((max, f) => Math.max(max, f.id), 0) + 1;

export function capacityUsed(fish) {
  return fish.reduce((sum, f) => sum + (SPECIES[f.species]?.capacity ?? 1), 0);
}

function createSetup(tankId) {
  return { nextId: 1, fish: [], decor: [...TANKS[tankId].defaultDecor], care: care.newCare() };
}

export default class GameState {
  constructor(save = null) {
    this.setups = {};
    for (const [id, setup] of Object.entries(save?.setups ?? {})) {
      this.setups[id] = {
        fish: setup.fish.map((f) => ({ ...f })),
        nextId: nextIdOf(setup.fish),
        decor: [...(setup.decor ?? TANKS[id].defaultDecor)],
        care: { ...(setup.care ?? care.newCare()) },
      };
    }
    this.current = save?.tank ?? null;
    if (this.current) this.setups[this.current] ??= createSetup(this.current);
    this.listeners = {};
    this.statClock = 0;
    this.away = 0;
  }

  on(event, listener) {
    (this.listeners[event] ??= []).push(listener);
    return () => this.off(event, listener);
  }

  off(event, listener) {
    const list = this.listeners[event];
    const i = list?.indexOf(listener) ?? -1;
    if (i >= 0) list.splice(i, 1);
  }

  emit(event, payload) {
    [...(this.listeners[event] ?? [])].forEach((listener) => listener(payload));
  }

  chooseTank(id) {
    if (!TANKS[id] || id === this.current) return false;
    this.setups[id] ??= createSetup(id);
    this.current = id;
    this.emit('tank', { id });
    return true;
  }

  fishOf(tankId = this.current) {
    return this.setups[tankId]?.fish ?? [];
  }

  careOf(tankId = this.current) {
    return this.setups[tankId]?.care ?? null;
  }

  fillOf(tankId) {
    return capacityUsed(this.fishOf(tankId)) / TANK_CAPACITY;
  }

  tick(seconds) {
    const setup = this.setups[this.current];
    if (!setup) return;
    setup.care = care.decay(setup.care, seconds, this.fillOf(this.current), setup.fish.length > 0);
    this.statClock += seconds;
    if (this.statClock >= 1) {
      this.statClock = 0;
      this.emit('stats', { tankId: this.current });
    }
  }

  catchUp(milliseconds) {
    const setup = this.setups[this.current];
    if (!setup) return;
    setup.care = care.catchUp(setup.care, milliseconds / 1000, this.fillOf(this.current), setup.fish.length > 0);
    this.emit('stats', { tankId: this.current });
    if (milliseconds >= AWAY_MS) {
      this.away = milliseconds;
      this.emit('returned', { ms: milliseconds });
    }
  }

  takeAway() {
    const ms = this.away;
    this.away = 0;
    return ms;
  }

  eat(tankId, fishId) {
    const setup = this.setups[tankId];
    if (!setup) return;
    setup.care = care.eat(setup.care);
    this.emit('ate', { tankId, fishId });
    this.emit('stats', { tankId });
  }

  waste(tankId, flakes) {
    const setup = this.setups[tankId];
    if (!setup || flakes <= 0) return;
    setup.care = care.waste(setup.care, flakes);
    this.emit('stats', { tankId });
  }

  cleanTank(tankId) {
    const setup = this.setups[tankId];
    if (!setup) return false;
    setup.care = { ...setup.care, clean: 1 };
    this.emit('stats', { tankId });
    this.emit('cleaned', { tankId });
    return true;
  }

  decorOf(tankId = this.current) {
    return this.setups[tankId]?.decor ?? [];
  }

  setDecor(tankId, slot, itemId) {
    const setup = this.setups[tankId];
    if (!setup || !Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT) return false;
    if (itemId !== null) {
      const item = DECOR[itemId];
      if (!item || !item.tanks.includes(tankId)) return false;
      if (item.unique) setup.decor.forEach((id, i) => { if (id === itemId && i !== slot) setup.decor[i] = null; });
    }
    const before = setup.decor.join('|');
    setup.decor[slot] = itemId;
    if (setup.decor.join('|') === before) return false;
    this.emit('decor', { tankId, slot, item: itemId });
    return true;
  }

  addFish(tankId, speciesId, stage = 'adult') {
    const setup = this.setups[tankId];
    const spec = SPECIES[speciesId];
    if (!setup || !spec) return null;
    if (!spec.tanks.includes(tankId)) return null;
    if (capacityUsed(setup.fish) + spec.capacity > TANK_CAPACITY) return null;
    const fish = { id: setup.nextId++, species: speciesId, stage };
    setup.fish.push(fish);
    this.emit('fish', { action: 'added', tankId, fish });
    return fish;
  }

  removeFish(tankId, speciesId) {
    const setup = this.setups[tankId];
    if (!setup) return null;
    const index = setup.fish.findLastIndex((f) => f.species === speciesId);
    if (index < 0) return null;
    const [fish] = setup.fish.splice(index, 1);
    this.emit('fish', { action: 'removed', tankId, fish });
    return fish;
  }

  countOf(speciesId, tankId = this.current) {
    return this.fishOf(tankId).filter((f) => f.species === speciesId).length;
  }

  feed(tankId, x) {
    if (!this.setups[tankId]) return false;
    this.emit('food', { tankId, x });
    return true;
  }

  snapshot(now = Date.now()) {
    const setups = {};
    for (const [id, setup] of Object.entries(this.setups)) {
      setups[id] = {
        fish: setup.fish.map(({ id: fishId, species, stage }) => ({ id: fishId, species, stage })),
        decor: [...setup.decor],
        care: { food: Math.round(setup.care.food * 1000) / 1000, clean: Math.round(setup.care.clean * 1000) / 1000 },
      };
    }
    return { version: VERSION, tank: this.current, savedAt: now, setups };
  }
}
