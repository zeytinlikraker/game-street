import { test } from 'node:test';
import assert from 'node:assert/strict';
import GameState, { AWAY_MS } from '../src/core/GameState.js';
import { titleFor } from '../src/ui/pageTitle.js';

test('a long absence is remembered once, a short one is not', () => {
  const state = new GameState();
  state.chooseTank('freshwater');
  const seen = [];
  state.on('returned', (e) => seen.push(e.ms));
  state.catchUp(5 * 60 * 1000);
  assert.equal(state.takeAway(), 0);
  state.catchUp(AWAY_MS + 1000);
  assert.deepEqual(seen, [AWAY_MS + 1000]);
  assert.equal(state.takeAway(), AWAY_MS + 1000);
  assert.equal(state.takeAway(), 0);
});

test('the tab title stays calm and only hints when something is low', () => {
  assert.equal(titleFor({ food: 1, clean: 1 }), 'Aquarium');
  assert.equal(titleFor(null), 'Aquarium');
  assert.match(titleFor({ food: 0.1, clean: 1 }), /snack/);
  assert.match(titleFor({ food: 0.9, clean: 0.1 }), /rinse/);
  assert.ok(!/hungry|!/i.test(titleFor({ food: 0, clean: 0 })));
});
