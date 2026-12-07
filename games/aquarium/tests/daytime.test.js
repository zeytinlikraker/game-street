import { test } from 'node:test';
import assert from 'node:assert/strict';
import { periodAt, currentPeriod } from '../src/systems/daytime.js';
import { LIGHTING } from '../src/data/lighting.js';

test('periodAt covers all 24 hours with the right boundaries', () => {
  const expected = { 0: 'night', 5: 'night', 6: 'morning', 9: 'morning', 10: 'day', 16: 'day', 17: 'evening', 19: 'evening', 20: 'night', 23: 'night' };
  for (const [hour, period] of Object.entries(expected)) assert.equal(periodAt(Number(hour)), period);
  for (let h = 0; h < 24; h++) assert.ok(LIGHTING[periodAt(h)]);
});

test('currentPeriod follows the given date', () => {
  assert.equal(currentPeriod(new Date(2026, 0, 1, 13, 0)), 'day');
  assert.equal(currentPeriod(new Date(2026, 0, 1, 22, 30)), 'night');
});
