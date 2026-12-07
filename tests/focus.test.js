import test from 'node:test';
import assert from 'node:assert/strict';
import { nearestShop } from '../src/systems/focus.js';

const shops = [{ cx: 34 }, { cx: 97 }, { cx: 158 }, { cx: 232 }];

test('nearestShop picks the shop closest to the screen center', () => {
  assert.equal(nearestShop(0, shops), 0);
  assert.equal(nearestShop(90, shops), 1);
  assert.equal(nearestShop(170, shops), 2);
  assert.equal(nearestShop(400, shops), 3);
});

test('nearestShop takes the first on an exact tie', () => {
  assert.equal(nearestShop(65.5, shops), 0);
});
