import { test } from 'node:test';
import assert from 'node:assert/strict';
import GameState, { capacityUsed } from '../src/core/GameState.js';
import { TANK_CAPACITY } from '../src/data/species.js';

test('a new game has no tank until one is chosen', () => {
  const state = new GameState();
  assert.equal(state.current, null);
  assert.deepEqual(state.fishOf(), []);
});

test('choosing a tank creates an empty setup and emits once', () => {
  const state = new GameState();
  const seen = [];
  state.on('tank', (e) => seen.push(e.id));
  assert.ok(state.chooseTank('freshwater'));
  assert.deepEqual(state.fishOf(), []);
  assert.ok(!state.chooseTank('freshwater'));
  assert.ok(!state.chooseTank('atlantis'));
  assert.deepEqual(seen, ['freshwater']);
});

test('each tank keeps its own fish when switching back and forth', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  state.addFish('freshwater', 'guppy');
  state.addFish('freshwater', 'betta');
  state.chooseTank('night');
  assert.deepEqual(state.fishOf(), []);
  state.addFish('night', 'moon_jelly');
  state.chooseTank('freshwater');
  assert.deepEqual(state.fishOf().map((f) => f.species), ['guppy', 'betta']);
  state.chooseTank('night');
  assert.deepEqual(state.fishOf().map((f) => f.species), ['moon_jelly']);
});

test('addFish assigns unique ids and emits an event', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  const seen = [];
  state.on('fish', (e) => seen.push(e));
  const a = state.addFish('freshwater', 'betta', 'juvenile');
  const b = state.addFish('freshwater', 'betta');
  assert.notEqual(a.id, b.id);
  assert.equal(seen.length, 2);
  assert.equal(seen[0].fish.stage, 'juvenile');
  assert.equal(state.addFish('freshwater', 'unicorn'), null);
  assert.equal(state.addFish('reef', 'betta'), null);
});

test('species only live in tanks they belong to', () => {
  const state = new GameState();
  state.chooseTank('reef');
  assert.equal(state.addFish('reef', 'guppy'), null);
});

test('capacity is enforced', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  while (state.addFish('freshwater', 'flowerhorn'));
  assert.ok(capacityUsed(state.fishOf()) <= TANK_CAPACITY);
  assert.equal(state.addFish('freshwater', 'guppy'), null);
});

test('listeners can be removed with the returned function', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  let calls = 0;
  const off = state.on('food', () => calls++);
  state.feed('freshwater', 70);
  off();
  state.feed('freshwater', 70);
  assert.equal(calls, 1);
  assert.equal(state.listeners.food.length, 0);
});

test('feed only works for tanks that have a setup', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  assert.ok(state.feed('freshwater', 70));
  assert.ok(!state.feed('reef', 70));
});

test('snapshot round-trips through a new state', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  state.addFish('freshwater', 'angelfish');
  const copy = new GameState(JSON.parse(JSON.stringify(state.snapshot())));
  assert.equal(copy.current, 'freshwater');
  assert.deepEqual(copy.fishOf(), state.fishOf());
  assert.equal(copy.addFish('freshwater', 'betta').id, state.fishOf().at(-1).id + 1);
});

test('each tank starts with its default decor and keeps changes separately', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  assert.deepEqual(state.decorOf(), ['grass', 'rock_big', 'bush', 'driftwood', 'sword', 'airstone']);
  assert.ok(state.setDecor('freshwater', 0, 'rock_small'));
  state.chooseTank('reef');
  assert.equal(state.decorOf()[0], 'shipwreck');
  state.chooseTank('freshwater');
  assert.equal(state.decorOf()[0], 'rock_small');
});

test('setDecor validates slot and tank and emits only on real changes', () => {
  const state = new GameState();
  state.chooseTank('reef');
  const seen = [];
  state.on('decor', (e) => seen.push(e));
  assert.ok(!state.setDecor('reef', 6, 'starfish'));
  assert.ok(!state.setDecor('reef', -1, 'starfish'));
  assert.ok(!state.setDecor('reef', 1.5, 'starfish'));
  assert.ok(!state.setDecor('reef', 0, 'grass'));
  assert.ok(!state.setDecor('reef', 0, 'nothing'));
  assert.ok(!state.setDecor('night', 0, 'crystal'));
  assert.ok(!state.setDecor('reef', 0, 'shipwreck'));
  assert.ok(state.setDecor('reef', 0, 'starfish'));
  assert.ok(state.setDecor('reef', 0, null));
  assert.deepEqual(seen, [{ tankId: 'reef', slot: 0, item: 'starfish' }, { tankId: 'reef', slot: 0, item: null }]);
});

test('unique decor such as the air stone moves instead of duplicating', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  assert.equal(state.decorOf()[5], 'airstone');
  assert.ok(state.setDecor('freshwater', 1, 'airstone'));
  assert.equal(state.decorOf()[5], null);
  assert.equal(state.decorOf().filter((id) => id === 'airstone').length, 1);
  assert.ok(state.setDecor('freshwater', 2, 'rock_small'));
  assert.ok(state.setDecor('freshwater', 3, 'rock_small'));
});

test('decor survives a snapshot round trip', () => {
  const state = new GameState();
  state.chooseTank('cold');
  state.setDecor('cold', 4, 'lantern');
  const copy = new GameState(JSON.parse(JSON.stringify(state.snapshot())));
  assert.deepEqual(copy.decorOf('cold'), state.decorOf('cold'));
});

test('removeFish takes the newest of a species, emits, and frees capacity', () => {
  const state = new GameState();
  state.chooseTank('cold');
  const a = state.addFish('cold', 'koi');
  const b = state.addFish('cold', 'koi');
  state.addFish('cold', 'goldfish');
  const seen = [];
  state.on('fish', (e) => seen.push(e.action));
  assert.equal(state.countOf('koi'), 2);
  assert.equal(state.removeFish('cold', 'koi').id, b.id);
  assert.deepEqual(state.fishOf().map((f) => f.id), [a.id, 3]);
  assert.equal(state.removeFish('cold', 'ryukin'), null);
  assert.equal(state.removeFish('nowhere', 'koi'), null);
  assert.deepEqual(seen, ['removed']);
  for (let i = 0; i < 20; i++) state.addFish('cold', 'goldfish');
  assert.equal(state.addFish('cold', 'goldfish'), null);
  state.removeFish('cold', 'goldfish');
  assert.ok(state.addFish('cold', 'goldfish'));
});

test('species stay in their own tank types', () => {
  const state = new GameState();
  state.chooseTank('reef');
  assert.equal(state.addFish('reef', 'koi'), null);
  assert.equal(state.addFish('reef', 'betta'), null);
  assert.ok(state.addFish('reef', 'clownfish'));
  state.chooseTank('night');
  assert.ok(state.addFish('night', 'moon_jelly'));
  assert.equal(state.addFish('freshwater', 'moon_jelly'), null);
});

test('care: ticking, eating, wasting and cleaning change the current tank only', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  state.addFish('freshwater', 'guppy');
  state.chooseTank('reef');
  const events = [];
  state.on('stats', () => events.push('stats'));
  state.on('cleaned', () => events.push('cleaned'));
  state.tick(3600);
  assert.ok(state.careOf('reef').clean < 1);
  assert.equal(state.careOf('reef').food, 1, 'no fish means no hunger');
  assert.equal(state.careOf('freshwater').clean, 1, 'other tanks stand still');
  state.chooseTank('freshwater');
  state.tick(3600);
  assert.ok(state.careOf('freshwater').food < 1);
  const before = state.careOf().food;
  state.eat('freshwater', 1);
  assert.ok(state.careOf().food > before);
  const clean = state.careOf().clean;
  state.waste('freshwater', 5);
  assert.ok(state.careOf().clean < clean);
  assert.ok(state.cleanTank('freshwater'));
  assert.equal(state.careOf().clean, 1);
  assert.ok(events.includes('cleaned'));
  assert.ok(!state.cleanTank('nowhere'));
});

test('care survives a snapshot round trip', () => {
  const state = new GameState();
  state.chooseTank('cold');
  state.addFish('cold', 'koi');
  state.tick(7200);
  const copy = new GameState(JSON.parse(JSON.stringify(state.snapshot())));
  assert.ok(Math.abs(copy.careOf().food - state.careOf().food) < 0.001);
  assert.ok(Math.abs(copy.careOf().clean - state.careOf().clean) < 0.001);
});
