import test from 'node:test';
import assert from 'node:assert/strict';
import Settings, { DEFAULTS, SETTINGS_KEY } from '../src/core/Settings.js';
import en from '../src/i18n/en.js';
import { AUDIO_KEY } from '../../../shared/audioSettings.js';

const memory = (initial) => {
  const data = new Map(initial ? [[SETTINGS_KEY, initial]] : []);
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};

test('settings survive a reload', () => {
  const storage = memory();
  new Settings(storage).set('rain', 0.2);
  assert.equal(new Settings(storage).get('rain'), 0.2);
});

test('broken or out of range saves fall back safely', () => {
  assert.deepEqual(new Settings(memory('not json')).values, DEFAULTS);
  const settings = new Settings(memory('{"dim":7,"autoInvite":"yes"}'));
  assert.equal(settings.get('dim'), 1);
  assert.equal(settings.get('autoInvite'), true);
});

test('settings work without storage', () => {
  const settings = new Settings(null);
  settings.set('sfxOn', false);
  assert.equal(settings.get('sfxOn'), false);
});

test('every setting has a label', () => {
  ['title', 'music', 'rain', 'sfx', 'dim', 'autoInvite', 'scenery']
    .forEach((key) => assert.ok(en[`settings.${key}`], key));
});

test('audio settings live in the shared record and old Tea House values migrate', () => {
  const storage = memory();
  const data = new Map();
  const shared = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  new Settings(shared).set('music', 0.25);
  assert.equal(JSON.parse(data.get(AUDIO_KEY)).music, 0.25);
  assert.equal('music' in JSON.parse(data.get(SETTINGS_KEY)), false);
  assert.equal(new Settings(shared).get('music'), 0.25);

  const old = new Map([[SETTINGS_KEY, '{"music":0.3,"effects":0.4,"ambience":0.1,"muted":true}']]);
  const migrated = new Settings({ getItem: (k) => old.get(k) ?? null, setItem: (k, v) => old.set(k, v) });
  assert.equal(migrated.get('music'), 0.3);
  assert.equal(migrated.get('sfx'), 0.4);
  assert.equal(migrated.get('rain'), 0.1);
  assert.equal(migrated.get('musicOn'), false);
  assert.ok(storage);
});
