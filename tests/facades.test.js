import test from 'node:test';
import assert from 'node:assert/strict';
import { FACADES } from '../src/art/facades/index.js';

test('every facade has a unique id, integer size and a draw function', () => {
  const ids = new Set();
  FACADES.forEach((f) => {
    assert.ok(!ids.has(f.id));
    ids.add(f.id);
    assert.ok(Number.isInteger(f.width) && f.width > 0);
    assert.ok(Number.isInteger(f.height) && f.height > 0);
    assert.equal(typeof f.draw, 'function');
  });
});

test('facades fit above the road', () => {
  FACADES.forEach((f) => assert.ok(f.top + f.height <= 180));
});

test('draw paints through the painter for day and night', () => {
  FACADES.forEach((f) => {
    [0, 1].forEach((dark) => {
      let calls = 0;
      const painter = { rect: () => { calls++; } };
      const ctx = { fillText: () => {}, set fillStyle(_) {}, set font(_) {}, set textAlign(_) {}, set textBaseline(_) {} };
      f.draw(painter, ctx, dark);
      assert.ok(calls > 20);
    });
  });
});
