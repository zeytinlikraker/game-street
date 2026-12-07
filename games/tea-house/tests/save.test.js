import test from 'node:test';
import assert from 'node:assert/strict';
import GameState from '../src/core/GameState.js';
import SaveManager, { SAVE_KEY, BACKUP_KEY } from '../src/core/SaveManager.js';
import { record, sortedRecipes, NAME_LIMIT } from '../src/systems/notebook.js';
import { REQUESTS } from '../src/data/requests.js';
import en from '../src/i18n/en.js';

const memory = (data = new Map()) => ({
  data,
  getItem: (key) => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value),
});

function open(storage) {
  const manager = new SaveManager(storage);
  const state = new GameState(manager.load());
  manager.attach(state);
  return state;
}

function serve(state, ...ids) {
  state.callCustomer();
  state.advance('arriving');
  ids.forEach((id) => state.pick(id));
  return state.serve();
}

const finish = (state) => ['drinking', 'reacting', 'leaving'].forEach((phase) => state.advance(phase));

test('serving writes the blend to the notebook once', () => {
  const state = open(memory());
  assert.equal(serve(state, 'black_tea', 'honey').isNew, true);
  finish(state);
  assert.equal(serve(state, 'honey', 'black_tea').isNew, false);
  const [recipe, ...rest] = Object.values(state.recipes);
  assert.equal(rest.length, 0);
  assert.equal(recipe.count, 2);
});

test('the notebook keeps the best result and the wishes it matched', () => {
  const entry = (recipes, tier, requestId) =>
    record(recipes, { key: 'black_tea|', cup: { base: 'black_tea', additions: [] }, tier, requestId, now: 1 });
  const recipes = entry(entry({}, 'perfect', 'wake_up'), 'different', 'garden');
  assert.equal(recipes['black_tea|'].bestTier, 'perfect');
  assert.deepEqual(recipes['black_tea|'].requests, ['wake_up']);
});

test('coins, names and favorites survive a reload', () => {
  const storage = memory();
  const state = open(storage);
  const { key, tip } = serve(state, 'green_tea', 'mint');
  finish(state);
  state.renameRecipe(key, `  Morning ${'x'.repeat(50)}`);
  state.toggleFavorite(key);
  const reloaded = open(storage);
  assert.equal(reloaded.coins, tip);
  assert.equal(reloaded.recipes[key].name.length, NAME_LIMIT);
  assert.equal(reloaded.recipes[key].favorite, true);
});

test('a tip is not lost or doubled around the drinking moment', () => {
  const storage = memory();
  const state = open(storage);
  const { tip } = serve(state, 'black_tea');
  assert.equal(open(memory(new Map(storage.data))).coins, tip);
  state.advance('drinking');
  assert.equal(open(storage).coins, tip);
});

test('a broken save is backed up and the game starts fresh', () => {
  const storage = memory(new Map([[SAVE_KEY, '{broken']]));
  assert.equal(open(storage).coins, 0);
  assert.equal(storage.data.get(BACKUP_KEY), '{broken');
});

test('unknown content in a save is ignored', () => {
  const saved = { coins: -5, unlocked: ['dragon'], recipes: { a: { base: 'dragon', additions: [] } } };
  const state = open(memory(new Map([[SAVE_KEY, JSON.stringify(saved)]])));
  assert.equal(state.coins, 0);
  assert.deepEqual(state.recipes, {});
  assert.ok(!state.unlocked.includes('dragon'));
});

test('a saved blend can be prepared again', () => {
  const state = open(memory());
  const { key } = serve(state, 'black_tea', 'milk');
  assert.equal(state.prepare(key), true);
  assert.deepEqual(state.cup, { base: 'black_tea', additions: ['milk'] });
  assert.equal(state.prepare('nothing'), false);
});

test('favorites come first, then the newest', () => {
  const list = sortedRecipes({
    a: { favorite: false, discoveredAt: 3 },
    b: { favorite: true, discoveredAt: 1 },
    c: { favorite: false, discoveredAt: 9 },
  });
  assert.deepEqual(list.map((item) => item.discoveredAt), [1, 9, 3]);
});

test('every wish has a short name', () => {
  REQUESTS.forEach(({ id }) => assert.ok(en[`wish.${id}`], id));
});
