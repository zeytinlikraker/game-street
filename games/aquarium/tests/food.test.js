import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPinch, stepFlakes, nearestFlake, canEat, FOOD } from '../src/systems/food.js';
import { rng } from '../src/art/random.js';

test('a pinch creates flakes around the drop point at the top', () => {
  const flakes = createPinch(80, 27, rng(1));
  assert.equal(flakes.length, FOOD.pinch);
  for (const f of flakes) {
    assert.ok(Math.abs(f.x - 80) <= 6);
    assert.ok(f.y >= 27 && f.y <= 30);
  }
});

test('flakes sink, settle on the floor and dissolve', () => {
  let flakes = createPinch(80, 27, rng(2));
  for (let i = 0; i < 30 * 20; i++) flakes = stepFlakes(flakes, 1 / 30, 153);
  assert.ok(flakes.length < FOOD.pinch);
  let again = createPinch(80, 27, rng(2));
  for (let i = 0; i < 30 * 40; i++) {
    again = stepFlakes(again, 1 / 30, 153);
    assert.ok(again.every((f) => f.y <= 153));
  }
  assert.equal(again.length, 0);
});

test('nearestFlake respects range and canEat is distance based', () => {
  const flakes = [{ x: 10, y: 10 }, { x: 60, y: 10 }];
  assert.equal(nearestFlake(flakes, 55, 12), flakes[1]);
  assert.equal(nearestFlake(flakes, 150, 150), null);
  assert.ok(canEat({ x: 58, y: 10 }, flakes[1]));
  assert.ok(!canEat({ x: 40, y: 10 }, flakes[1]));
});
