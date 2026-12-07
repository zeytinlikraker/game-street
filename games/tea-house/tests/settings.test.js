import test from 'node:test';
import assert from 'node:assert/strict';
import Settings, { DEFAULTS, SETTINGS_KEY } from '../src/core/Settings.js';
import en from '../src/i18n/en.js';

const memory = (initial) => {
  const data = new Map(initial ? [[SETTINGS_KEY, initial]] : []);
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};

test('settings survive a reload', () => {
  const storage = memory();
  new Settings(storage).set('ambience', 0.2);
  assert.equal(new Settings(storage).get('ambience'), 0.2);
});

test('broken or out of range saves fall back safely', () => {
  assert.deepEqual(new Settings(memory('not json')).values, DEFAULTS);
  const settings = new Settings(memory('{"master":7,"muted":"yes"}'));
  assert.equal(settings.get('master'), 1);
  assert.equal(settings.get('muted'), false);
});

test('settings work without storage', () => {
  const settings = new Settings(null);
  settings.set('muted', true);
  assert.equal(settings.get('muted'), true);
});

test('every setting has a label', () => {
  ['title', 'master', 'ambience', 'effects', 'music', 'dim', 'muted', 'autoInvite', 'scenery']
    .forEach((key) => assert.ok(en[`settings.${key}`], key));
});
