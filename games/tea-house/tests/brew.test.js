import test from 'node:test';
import assert from 'node:assert/strict';
import { createCup, pickIngredient, profile, liquidColor, recipeKey } from '../src/systems/brew.js';
import GameState from '../src/core/GameState.js';
import en from '../src/i18n/en.js';
import { INGREDIENTS, TAGS } from '../src/data/ingredients.js';

const brew = (...ids) => ids.reduce((cup, id) => pickIngredient(cup, id).cup, createCup());

test('a new base replaces the old one', () => {
  assert.equal(brew('black_tea', 'green_tea').base, 'green_tea');
});

test('additions toggle and stop at three', () => {
  assert.deepEqual(brew('mint', 'mint').additions, []);
  const full = brew('mint', 'lemon', 'honey');
  assert.equal(pickIngredient(full, 'milk').action, 'full');
});

test('profile adds tags and synergies', () => {
  const result = profile(brew('black_tea', 'cinnamon', 'honey'));
  assert.equal(result.warm, 5);
  assert.equal(result.sweet, 3);
});

test('colour and recipe key ignore the order of additions', () => {
  const a = brew('black_tea', 'milk', 'honey');
  const b = brew('honey', 'black_tea', 'milk');
  assert.equal(liquidColor(a), liquidColor(b));
  assert.equal(recipeKey(a), recipeKey(b));
});

test('a cup without a base has no liquid or recipe', () => {
  assert.equal(liquidColor(brew('mint')), null);
  assert.equal(recipeKey(brew('mint')), null);
});

test('emptying resets the cup and notifies once', () => {
  const state = new GameState();
  const actions = [];
  state.on('cup', ({ action }) => actions.push(action));
  state.pick('black_tea');
  state.emptyCup();
  state.emptyCup();
  assert.deepEqual(actions, ['base', 'emptied']);
});

test('every ingredient and tag has a name', () => {
  INGREDIENTS.forEach(({ id }) => assert.ok(en[`ingredient.${id}`], id));
  TAGS.forEach((tag) => assert.ok(en[`tag.${tag}`], tag));
});
