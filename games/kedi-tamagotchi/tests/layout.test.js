import test from 'node:test';
import assert from 'node:assert/strict';
import { WIDTH, HEIGHT, ROOM, CAT_BOUNDS, CAT_START, BED, BOWL, LITTER, FLOOR_Y } from '../src/art/layout.js';
import { CAT_NAMES, NAME_LIMIT, namesFor, stepIndex } from '../src/systems/names.js';

test('canvas is portrait 360x480', () => {
  assert.equal(WIDTH, 360);
  assert.equal(HEIGHT, 480);
});

test('room fits between the HUD panels', () => {
  assert.ok(ROOM.y >= 100);
  assert.ok(ROOM.y + ROOM.h <= HEIGHT - 80);
  assert.equal(ROOM.w, WIDTH);
});

test('cat spots lie on the floor and inside the walk bounds', () => {
  const inside = ({ x, y }) => x >= CAT_BOUNDS.minX && x <= CAT_BOUNDS.maxX && y >= CAT_BOUNDS.minY && y <= CAT_BOUNDS.maxY;
  assert.ok(CAT_BOUNDS.minY > FLOOR_Y);
  assert.ok(CAT_BOUNDS.maxY <= ROOM.y + ROOM.h);
  for (const spot of [CAT_START, BED, LITTER]) assert.ok(inside(spot), JSON.stringify(spot));
  assert.ok(BOWL.y > FLOOR_Y);
});

test('every name list has 20 unique names within the limit', () => {
  for (const lang of Object.keys(CAT_NAMES)) {
    const names = namesFor(lang);
    assert.equal(names.length, 20);
    assert.equal(new Set(names).size, names.length);
    names.forEach((name) => assert.ok(name.length <= NAME_LIMIT, name));
  }
  assert.deepEqual(namesFor('xx'), namesFor('en'));
});

test('stepIndex wraps both ways', () => {
  assert.equal(stepIndex(0, -1, 20), 19);
  assert.equal(stepIndex(19, 1, 20), 0);
});
