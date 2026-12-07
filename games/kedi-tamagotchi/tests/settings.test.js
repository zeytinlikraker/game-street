import test from 'node:test';
import assert from 'node:assert/strict';
import Settings, { SETTINGS_KEY, LEGACY_MUSIC_KEY, LEGACY_SFX_KEY } from '../src/core/Settings.js';

const memory = (data = {}) => ({
  data,
  getItem(key) { return key in this.data ? this.data[key] : null; },
  setItem(key, value) { this.data[key] = String(value); },
});

test('defaults when storage is empty', () => {
  const s = new Settings(memory());
  assert.equal(s.get('musicMuted'), false);
  assert.equal(s.get('sfxMuted'), false);
  assert.equal(s.get('music'), 0.5);
});

test('old mute keys are migrated', () => {
  const s = new Settings(memory({ [LEGACY_MUSIC_KEY]: 'true', [LEGACY_SFX_KEY]: 'false' }));
  assert.equal(s.get('musicMuted'), true);
  assert.equal(s.get('sfxMuted'), false);
});

test('changes persist and mirror the legacy keys', () => {
  const storage = memory();
  const s = new Settings(storage);
  s.set('sfxMuted', true);
  s.set('music', 5);
  assert.equal(s.get('music'), 1);
  assert.equal(storage.data[LEGACY_SFX_KEY], 'true');
  assert.equal(new Settings(storage).get('sfxMuted'), true);
  assert.ok(JSON.parse(storage.data[SETTINGS_KEY]));
});

test('broken saved data falls back to defaults and listeners fire', () => {
  const s = new Settings(memory({ [SETTINGS_KEY]: '{oops' }));
  assert.equal(s.get('effects'), 0.65);
  let seen = null;
  s.onChange((key, value) => { seen = [key, value]; });
  s.set('musicMuted', true);
  assert.deepEqual(seen, ['musicMuted', true]);
});

test('storage that throws does not break', () => {
  const s = new Settings({ getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } });
  s.set('musicMuted', true);
  assert.equal(s.get('musicMuted'), true);
});
