import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weatherFor } from '../src/systems/weather.js';

test('weather is the same all day and mostly clear with some rainy days', () => {
  assert.equal(weatherFor(new Date(2026, 5, 3, 1)), weatherFor(new Date(2026, 5, 3, 23)));
  let rain = 0;
  for (let d = 0; d < 365; d++) if (weatherFor(new Date(2026, 0, 1 + d)) === 'rain') rain += 1;
  assert.ok(rain > 36 && rain < 130, `rainy days: ${rain}`);
});
