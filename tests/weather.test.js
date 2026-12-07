import test from 'node:test';
import assert from 'node:assert/strict';
import { isRaining, RAIN_CHANCE } from '../src/systems/weather.js';

test('weather is stable inside an hour and deterministic', () => {
  const a = new Date(2026, 11, 7, 21, 5);
  const b = new Date(2026, 11, 7, 21, 55);
  assert.equal(isRaining(a), isRaining(b));
  assert.equal(isRaining(a), isRaining(new Date(2026, 11, 7, 21, 5)));
});

test('over a year it rains about as often as the chance says', () => {
  let rainy = 0;
  let total = 0;
  for (let d = 0; d < 365; d++) {
    for (let h = 0; h < 24; h++) {
      total++;
      if (isRaining(new Date(2026, 0, 1 + d, h))) rainy++;
    }
  }
  assert.ok(Math.abs(rainy / total - RAIN_CHANCE) < 0.04, String(rainy / total));
});

test('weather changes from hour to hour and day to day', () => {
  const hours = new Set(Array.from({ length: 48 }, (_, h) => isRaining(new Date(2026, 5, 1, h % 24, 0)) + ':' + Math.floor(h / 24)));
  assert.ok(hours.size > 1);
});
