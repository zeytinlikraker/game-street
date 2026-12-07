import test from 'node:test';
import assert from 'node:assert/strict';
import { stepSwim, bobOffset } from '../src/systems/swim.js';

test('stepSwim moves by velocity times dt', () => {
  assert.deepEqual(stepSwim({ x: 10, vx: 4 }, 0, 100, 0.5), { x: 12, vx: 4 });
});

test('stepSwim turns around at the right wall', () => {
  assert.deepEqual(stepSwim({ x: 99, vx: 8 }, 0, 100, 1), { x: 100, vx: -8 });
});

test('stepSwim turns around at the left wall', () => {
  assert.deepEqual(stepSwim({ x: 1, vx: -8 }, 0, 100, 1), { x: 0, vx: 8 });
});

test('a fish never leaves its bounds', () => {
  let s = { x: 5, vx: 9 };
  for (let i = 0; i < 2000; i++) {
    s = stepSwim(s, 0, 20, 0.033);
    assert.ok(s.x >= 0 && s.x <= 20);
  }
});

test('bobOffset stays inside the amplitude', () => {
  for (let t = 0; t < 20; t += 0.1) assert.ok(Math.abs(bobOffset(t, 2, 1.5, 0.3)) <= 2);
});
