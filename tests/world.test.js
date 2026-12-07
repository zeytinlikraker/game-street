import test from 'node:test';
import assert from 'node:assert/strict';
import { canCenterOn, centerRange, WORLD_WIDTH } from '../src/systems/world.js';
import { FACADES } from '../src/art/facades/index.js';
import { nearestShop } from '../src/systems/focus.js';

test('the camera can center on every facade, so each shop can take focus', () => {
  FACADES.filter((f) => !f.decor).forEach((f) => assert.ok(canCenterOn(f.x + f.width / 2), f.id));
});

test('centering on a shop focuses that shop', () => {
  const shops = FACADES.filter((f) => !f.decor).map((f) => ({ cx: f.x + f.width / 2 }));
  shops.forEach((shop, i) => assert.equal(nearestShop(shop.cx, shops), i));
});

test('center range is wider than the first screen on the left', () => {
  assert.ok(centerRange().min < 90);
});

test('decor facades stay inside the camera range so they can be seen in full', () => {
  FACADES.filter((f) => f.decor).forEach((f) => assert.ok(f.x >= -70));
});

test('every facade sits inside the street, which ends right after the lot', () => {
  FACADES.forEach((f) => {
    assert.ok(f.x >= -70, f.id);
    assert.ok(f.x + f.width <= WORLD_WIDTH, f.id);
  });
});
