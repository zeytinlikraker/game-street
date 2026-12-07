import test from 'node:test';
import assert from 'node:assert/strict';
import GameState from '../src/core/GameState.js';
import SaveManager from '../src/core/SaveManager.js';
import { CATALOG, SECTIONS, getItem } from '../src/systems/shop.js';
import { INGREDIENTS } from '../src/data/ingredients.js';
import { REQUESTS, getRequest } from '../src/data/requests.js';
import { canSatisfy } from '../src/systems/scoring.js';
import en from '../src/i18n/en.js';

const memory = (data = new Map()) => ({
  getItem: (key) => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value),
});

const rich = (coins = 10000) => {
  const state = new GameState();
  state.coins = coins;
  return state;
};

test('every item has a unique id, a section and a name', () => {
  assert.equal(new Set(CATALOG.map((item) => item.id)).size, CATALOG.length);
  CATALOG.forEach(({ id, kind, section }) => {
    assert.ok(SECTIONS.includes(section), id);
    assert.ok(en[kind === 'ingredient' ? `ingredient.${id}` : `item.${id}`], id);
    if (kind === 'decor') assert.ok(en[`about.${id}`], id);
  });
  INGREDIENTS.forEach(({ id }) => assert.ok(en[`ingredient.${id}`], id));
});

test('buying spends coins once and needs enough of them', () => {
  const poor = rich(10);
  assert.equal(poor.buy('lavender'), false);
  assert.equal(poor.coins, 10);

  const state = rich(100);
  assert.equal(state.buy('lavender'), true);
  assert.equal(state.buy('lavender'), false);
  assert.equal(state.coins, 100 - getItem('lavender').price);
  assert.equal(state.pick('lavender'), 'added');
});

test('bought cups and coats are used right away and can be swapped back', () => {
  const state = rich();
  assert.equal(state.use('mug'), false);
  state.buy('mug');
  state.buy('coat_black');
  assert.deepEqual([state.cupStyle, state.catCoat], ['mug', 'coat_black']);
  state.use('classic');
  state.use('coat_ginger');
  assert.deepEqual([state.cupStyle, state.catCoat], ['classic', 'coat_ginger']);
});

test('decorations can be put away and brought back', () => {
  const state = rich();
  state.buy('radio');
  assert.equal(state.hasDecor('radio'), true);
  state.use('radio');
  assert.equal(state.hasDecor('radio'), false);
  state.use('radio');
  assert.equal(state.hasDecor('radio'), true);
});

test('purchases survive a reload', () => {
  const storage = memory();
  const manager = new SaveManager(storage);
  const state = rich(1000);
  manager.attach(state);
  ['matcha', 'tulip', 'coat_grey', 'yarn', 'plant'].forEach((id) => state.buy(id));
  state.use('plant');
  const reloaded = new GameState(new SaveManager(storage).load());
  assert.equal(reloaded.coins, state.coins);
  assert.ok(reloaded.unlocked.includes('matcha'));
  assert.deepEqual([reloaded.cupStyle, reloaded.catCoat], ['tulip', 'coat_grey']);
  assert.equal(reloaded.hasDecor('yarn'), true);
  assert.equal(reloaded.hasDecor('plant'), false);
});

test('a save cannot select things that were never bought', () => {
  const data = new Map([['cay_evi_save', JSON.stringify({ cupStyle: 'mug', catCoat: 'coat_black', owned: ['dragon'] })]]);
  const state = new GameState(new SaveManager(memory(data)).load());
  assert.deepEqual([state.cupStyle, state.catCoat, state.owned], ['classic', 'coat_ginger', []]);
});

test('new wishes wait until the shelf can answer them', () => {
  const starters = new GameState().unlocked;
  const everything = INGREDIENTS.map((item) => item.id);
  for (const id of ['orchard', 'bouquet']) assert.equal(canSatisfy(getRequest(id), starters), false, id);
  REQUESTS.forEach((request) => assert.ok(canSatisfy(request, everything), request.id));
});
