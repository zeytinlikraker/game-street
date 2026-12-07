import test from 'node:test';
import assert from 'node:assert/strict';
import GameState from '../src/core/GameState.js';
import { REQUESTS, getRequest } from '../src/data/requests.js';
import { CUSTOMERS } from '../src/data/customers.js';
import { evaluate, tipFor, canSatisfy, BASE_TIP } from '../src/systems/scoring.js';
import en from '../src/i18n/en.js';

const cup = (base, ...additions) => ({ base, additions });

test('scoring tiers follow the plan examples', () => {
  const request = getRequest('warm_up');
  assert.equal(evaluate(cup('black_tea', 'cinnamon', 'honey'), request), 'perfect');
  assert.equal(evaluate(cup('green_tea', 'mint'), request), 'different');
  assert.equal(evaluate(cup('black_tea', 'cinnamon'), request), 'good');
});

test('an unwanted feeling prevents a perfect cup', () => {
  assert.equal(evaluate(cup('green_tea', 'mint', 'lemon', 'cinnamon'), getRequest('refresh')), 'good');
});

test('tips never drop below the base tip', () => {
  assert.deepEqual(['different', 'good', 'perfect'].map((tier) => tipFor(tier, false)), [BASE_TIP, 11, 16]);
  assert.equal(tipFor('different', true), BASE_TIP + 3);
});

test('the first requests can be matched with the starting ingredients', () => {
  const { unlocked } = new GameState();
  REQUESTS.filter(({ id }) => !['orchard', 'bouquet'].includes(id))
    .forEach((request) => assert.ok(canSatisfy(request, unlocked), request.id));
});

test('a full visit pays once and frees the seat', () => {
  const state = new GameState();
  assert.equal(state.serve(), null);
  assert.ok(state.callCustomer());
  assert.equal(state.callCustomer(), false);
  state.advance('arriving');
  assert.equal(state.canServe(), false);
  state.pick('black_tea');
  const { tip } = state.serve();
  assert.equal(state.cup.base, null);
  assert.equal(state.serve(), null);
  assert.equal(state.coins, 0);
  state.advance('drinking');
  state.advance('drinking');
  assert.equal(state.coins, tip);
  state.advance('reacting');
  state.advance('leaving');
  assert.equal(state.visit, null);
});

test('the next visit brings a different person and wish', () => {
  const state = new GameState();
  for (let i = 0; i < 20; i++) {
    const previous = state.previousVisit;
    state.callCustomer();
    if (previous) {
      assert.notEqual(state.visit.customerId, previous.customerId);
      assert.notEqual(state.visit.requestId, previous.requestId);
    }
    state.advance('arriving');
    state.pick('green_tea');
    state.serve();
    ['drinking', 'reacting', 'leaving'].forEach((phase) => state.advance(phase));
  }
});

test('every customer, request and reaction has text', () => {
  CUSTOMERS.forEach(({ id }) => assert.ok(en[`customer.${id}`], id));
  REQUESTS.forEach(({ id }) => [1, 2].forEach((n) => assert.ok(en[`request.${id}.line${n}`], id)));
  ['different', 'good', 'perfect'].forEach((tier) => [1, 2, 3].forEach((n) => assert.ok(en[`reaction.${tier}.${n}`])));
});
