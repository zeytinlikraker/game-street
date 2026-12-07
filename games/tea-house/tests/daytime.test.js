import test from 'node:test';
import assert from 'node:assert/strict';
import { PERIODS, periodAt, resolvePeriod } from '../src/systems/daytime.js';
import { SCENERY } from '../src/data/scenery.js';
import Settings from '../src/core/Settings.js';
import en from '../src/i18n/en.js';

test('hours map to the four periods', () => {
  const cases = { 5: 'night', 6: 'morning', 9: 'morning', 10: 'day', 16: 'day', 17: 'evening', 19: 'evening', 20: 'night', 0: 'night' };
  for (const [hour, period] of Object.entries(cases)) assert.equal(periodAt(Number(hour)), period, hour);
});

test('auto follows the clock and a fixed choice wins', () => {
  assert.equal(resolvePeriod('auto', new Date(2026, 0, 1, 12)), 'day');
  assert.equal(resolvePeriod('night', new Date(2026, 0, 1, 12)), 'night');
});

test('every period has a look and a label', () => {
  PERIODS.forEach((period) => {
    assert.ok(SCENERY[period], period);
    assert.ok(en[`scenery.${period}`], period);
  });
  assert.ok(en['scenery.auto']);
});

test('unknown scenery values fall back to auto', () => {
  const storage = { getItem: () => '{"scenery":"noon"}', setItem() {} };
  assert.equal(new Settings(storage).get('scenery'), 'auto');
  const settings = new Settings(null);
  settings.set('scenery', 'night');
  assert.equal(settings.get('scenery'), 'night');
});
