import test from 'node:test';
import assert from 'node:assert/strict';
import Settings, { SETTINGS_KEY, LEGACY_MUSIC_KEY, LEGACY_SFX_KEY } from '../src/core/Settings.js';
import { AUDIO_KEY } from '../../../shared/audioSettings.js';

const memory = (data = {}) => ({
  data,
  getItem(key) { return key in this.data ? this.data[key] : null; },
  setItem(key, value) { this.data[key] = String(value); },
});

test('defaults when storage is empty', () => {
  const s = new Settings(memory());
  assert.equal(s.get('musicOn'), true);
  assert.equal(s.get('sfxOn'), true);
  assert.equal(s.get('music'), 0.6);
});

test('old mute keys are migrated', () => {
  const s = new Settings(memory({ [LEGACY_MUSIC_KEY]: 'true', [LEGACY_SFX_KEY]: 'false' }));
  assert.equal(s.get('musicOn'), false);
  assert.equal(s.get('sfxOn'), true);
});

test('the previous kedi_settings record is migrated', () => {
  const s = new Settings(memory({ [SETTINGS_KEY]: '{"music":0.2,"effects":0.3,"musicMuted":true,"sfxMuted":false}' }));
  assert.equal(s.get('music'), 0.2);
  assert.equal(s.get('sfx'), 0.3);
  assert.equal(s.get('musicOn'), false);
});

test('changes go to the shared record and mirror the legacy keys', () => {
  const storage = memory();
  const s = new Settings(storage);
  s.set('sfxOn', false);
  s.set('music', 5);
  assert.equal(s.get('music'), 1);
  assert.equal(storage.data[LEGACY_SFX_KEY], 'true');
  assert.equal(storage.data[LEGACY_MUSIC_KEY], 'false');
  assert.equal(JSON.parse(storage.data[AUDIO_KEY]).sfxOn, false);
  assert.equal(new Settings(storage).get('sfxOn'), false);
});

test('unknown keys are ignored and listeners fire', () => {
  const s = new Settings(memory());
  let seen = null;
  s.onChange((key, value) => { seen = [key, value]; });
  s.set('nothing', 1);
  assert.equal(seen, null);
  s.set('musicOn', false);
  assert.deepEqual(seen, ['musicOn', false]);
});

test('storage that throws does not break', () => {
  const s = new Settings({ getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } });
  s.set('musicOn', false);
  assert.equal(s.get('musicOn'), false);
});
