import test from 'node:test';
import assert from 'node:assert/strict';
import { skyAt, mixColor, hourOf, isDark } from '../src/core/clock.js';

test('midday is the day palette and not dark', () => {
  const { sky, dark } = skyAt(12);
  assert.equal(sky[0], '#6db7e6');
  assert.equal(dark, 0);
});

test('small hours are the night palette and fully dark', () => {
  const { sky, dark } = skyAt(2);
  assert.equal(sky[0], '#14122a');
  assert.equal(dark, 1);
});

test('dawn key hour gives the dawn palette', () => {
  assert.equal(skyAt(6.5).sky[0], '#3b3a6b');
});

test('hours between keys blend between palettes', () => {
  const mid = skyAt(7.25);
  assert.equal(mid.sky[0], mixColor('#3b3a6b', '#6db7e6', 0.5));
  assert.ok(mid.dark > 0 && mid.dark < 0.5);
});

test('every hour of the day returns five valid colors', () => {
  for (let h = 0; h < 24; h += 0.25) {
    const { sky, dark } = skyAt(h);
    assert.equal(sky.length, 5);
    sky.forEach((c) => assert.match(c, /^#[0-9a-f]{6}$/));
    assert.ok(dark >= 0 && dark <= 1);
  }
});

test('hourOf reads hours and minutes', () => {
  assert.equal(hourOf(new Date(2026, 0, 1, 14, 30)), 14.5);
});

test('isDark splits day from evening', () => {
  assert.equal(isDark(12), false);
  assert.equal(isDark(22), true);
});

import { effectiveHour, formatClock, TIME_HOURS } from '../src/core/clock.js';

test('effectiveHour follows the real time in auto mode and fixed hours otherwise', () => {
  const date = new Date(2026, 0, 1, 9, 15);
  assert.equal(effectiveHour(date, 'auto'), 9.25);
  assert.equal(effectiveHour(date, 'night'), TIME_HOURS.night);
  assert.equal(effectiveHour(date, 'day'), TIME_HOURS.day);
});

test('formatClock pads hours and minutes', () => {
  assert.equal(formatClock(9.25), '09:15');
  assert.equal(formatClock(18.75), '18:45');
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(23.999), '00:00');
});

test('the fixed time modes land in the intended phases', () => {
  assert.equal(skyAt(TIME_HOURS.day).dark, 0);
  assert.equal(skyAt(TIME_HOURS.night).dark, 1);
  const dusk = skyAt(TIME_HOURS.dusk).dark;
  assert.ok(dusk > 0.4 && dusk < 1);
});
