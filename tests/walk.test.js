import test from 'node:test';
import assert from 'node:assert/strict';
import { clampTarget, stepToward, walkFrameIndex } from '../src/systems/walk.js';

test('clampTarget keeps the target inside the walkable range', () => {
  assert.equal(clampTarget(-5, 10, 100), 10);
  assert.equal(clampTarget(500, 10, 100), 100);
  assert.equal(clampTarget(50, 10, 100), 50);
});

test('stepToward without a target stays put', () => {
  assert.deepEqual(stepToward(20, null, 40, 0.1), { x: 20, moving: false, dir: 0, arrived: false });
});

test('stepToward moves by speed times dt toward the target', () => {
  const r = stepToward(20, 100, 40, 0.5);
  assert.equal(r.x, 40);
  assert.equal(r.moving, true);
  assert.equal(r.dir, 1);
});

test('stepToward walks left when the target is behind', () => {
  const r = stepToward(100, 20, 40, 0.5);
  assert.equal(r.x, 80);
  assert.equal(r.dir, -1);
});

test('stepToward arrives exactly and never overshoots', () => {
  const r = stepToward(95, 100, 40, 0.5);
  assert.equal(r.x, 100);
  assert.equal(r.arrived, true);
  assert.equal(r.moving, false);
});

test('walkFrameIndex cycles through the frames', () => {
  assert.equal(walkFrameIndex(0, 0.1, 4), 0);
  assert.equal(walkFrameIndex(0.15, 0.1, 4), 1);
  assert.equal(walkFrameIndex(0.45, 0.1, 4), 0);
});
