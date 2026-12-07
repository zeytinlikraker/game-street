import { test } from 'node:test';
import assert from 'node:assert/strict';
import GameState from '../src/core/GameState.js';
import SaveManager, { parseSave, SAVE_KEY, BACKUP_KEY } from '../src/core/SaveManager.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } };
}

test('a saved game loads back the same', () => {
  const storage = fakeStorage();
  const manager = new SaveManager(storage);
  const state = new GameState();
  state.chooseTank('night');
  state.addFish('night', 'betta');
  assert.ok(manager.save(state));
  const loaded = new GameState(manager.load());
  assert.equal(loaded.current, 'night');
  assert.deepEqual(loaded.fishOf(), state.fishOf());
});

test('no save means a fresh start', () => {
  assert.equal(new SaveManager(fakeStorage()).load(), null);
  assert.equal(new SaveManager(null).load(), null);
});

test('a broken save is copied to the backup key and the game starts fresh', () => {
  const storage = fakeStorage({ [SAVE_KEY]: '{not json' });
  assert.equal(new SaveManager(storage).load(), null);
  assert.equal(storage.data[BACKUP_KEY], '{not json');
});

test('a save from a newer version is rejected and backed up', () => {
  const raw = JSON.stringify({ version: 99, tank: 'night', setups: {} });
  const storage = fakeStorage({ [SAVE_KEY]: raw });
  assert.equal(new SaveManager(storage).load(), null);
  assert.equal(storage.data[BACKUP_KEY], raw);
});

test('unknown fields, tanks, species and stages are dropped', () => {
  const save = parseSave(JSON.stringify({
    version: 1,
    tank: 'freshwater',
    coins: 999,
    setups: {
      freshwater: {
        extra: true,
        fish: [
          { id: 1, species: 'guppy', stage: 'adult', hat: 'red' },
          { id: 2, species: 'dragon', stage: 'adult' },
          { id: 3, species: 'guppy', stage: 'ancient' },
          { id: 1, species: 'betta', stage: 'adult' },
          { id: 4, species: 'clown', stage: 'adult' },
        ],
      },
      atlantis: { fish: [] },
    },
  }));
  assert.equal(save.version, 3);
  assert.equal(save.tank, 'freshwater');
  assert.deepEqual(save.setups.freshwater.fish, [{ id: 1, species: 'guppy', stage: 'adult' }]);
  assert.equal(Object.keys(save.setups).length, 1);
});

test('an unknown current tank becomes none, and overfull tanks are trimmed', () => {
  const fish = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, species: 'flowerhorn', stage: 'adult' }));
  const save = parseSave(JSON.stringify({ version: 1, tank: 'moon', setups: { freshwater: { fish } } }));
  assert.equal(save.tank, null);
  assert.equal(save.setups.freshwater.fish.length, 6);
});

test('saving survives a storage that throws', () => {
  const broken = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  const state = new GameState();
  state.chooseTank('freshwater');
  assert.equal(new SaveManager(broken).save(state), false);
});

test('a version 1 save upgrades with default decor and keeps its fish', () => {
  const v1 = JSON.stringify({ version: 1, tank: 'freshwater', setups: { freshwater: { fish: [{ id: 1, species: 'guppy', stage: 'adult' }] } } });
  const state = new GameState(parseSave(v1));
  assert.equal(state.current, 'freshwater');
  assert.deepEqual(state.fishOf().map((f) => f.species), ['guppy']);
  assert.deepEqual(state.decorOf(), ['grass', 'rock_big', 'bush', 'driftwood', 'sword', 'airstone']);
});

test('saved decor is cleaned: wrong tank items, unknown ids, duplicates of unique items', () => {
  const save = parseSave(JSON.stringify({
    version: 2,
    tank: 'reef',
    setups: { reef: { fish: [], decor: ['starfish', 'grass', 'airstone', 'airstone', 'bogus', 7, 'shipwreck', 'extra'] } },
  }));
  assert.deepEqual(save.setups.reef.decor, ['starfish', null, 'airstone', null, null, null]);
});

test('missing or malformed decor falls back to the tank defaults', () => {
  const save = parseSave(JSON.stringify({ version: 2, tank: 'night', setups: { night: { fish: [], decor: 'nope' } } }));
  assert.deepEqual(save.setups.night.decor, ['glow_plant', 'airstone', 'crystal', 'driftwood', 'glow_plant', 'lighthouse']);
});

test('new saves are written as version 3 with decor, care and a timestamp', () => {
  const storage = fakeStorage();
  const state = new GameState();
  state.chooseTank('cold');
  new SaveManager(storage).save(state);
  const written = JSON.parse(storage.data[SAVE_KEY]);
  assert.equal(written.version, 3);
  assert.equal(written.setups.cold.decor.length, 6);
  assert.deepEqual(written.setups.cold.care, { food: 1, clean: 1 });
  assert.ok(written.savedAt > 0);
});

import { createState } from '../src/core/setup.js';

test('createState autosaves tank, fish and decor changes and reloads them', () => {
  const storage = fakeStorage();
  const state = createState(storage);
  state.chooseTank('reef');
  state.setDecor('reef', 0, 'starfish');
  state.setups.reef.fish.push({ id: 99, species: 'guppy', stage: 'adult' });
  state.emit('fish', { action: 'added', tankId: 'reef' });
  const again = createState(storage);
  assert.equal(again.current, 'reef');
  assert.equal(again.decorOf()[0], 'starfish');
  assert.equal(again.fishOf().length, 0);
});

test('care values load, are clamped, and old saves start full', () => {
  const save = parseSave(JSON.stringify({
    version: 3,
    tank: 'reef',
    savedAt: 12345,
    setups: { reef: { fish: [], care: { food: 0.4, clean: 7 } }, cold: { fish: [], care: 'nope' }, night: { fish: [] } },
  }));
  assert.equal(save.savedAt, 12345);
  assert.deepEqual(save.setups.reef.care, { food: 0.4, clean: 1 });
  assert.deepEqual(save.setups.cold.care, { food: 1, clean: 1 });
  assert.deepEqual(save.setups.night.care, { food: 1, clean: 1 });
  assert.equal(parseSave(JSON.stringify({ version: 2, tank: 'reef', setups: {} })).savedAt, null);
});

test('time away dirties and starves the current tank, with a floor', () => {
  const storage = fakeStorage();
  const state = new GameState();
  state.chooseTank('reef');
  state.addFish('reef', 'clownfish');
  state.tick(3600);
  const manager = new SaveManager(storage);
  const raw = JSON.parse(JSON.stringify(state.snapshot(Date.now() - 3 * 3600 * 1000)));
  storage.data[SAVE_KEY] = JSON.stringify(raw);
  const back = createState(storage);
  const care = back.careOf();
  assert.ok(care.food < state.careOf().food - 0.5, 'three hours away eats most of the food');
  assert.ok(care.food >= 0.15 && care.clean >= 0.15);
  raw.savedAt = Date.now() - 400 * 3600 * 1000;
  storage.data[SAVE_KEY] = JSON.stringify(raw);
  const long = createState(storage).careOf();
  assert.equal(long.food, 0.15);
  assert.ok(manager);
});
