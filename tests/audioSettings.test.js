import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIO_KEY, AUDIO_DEFAULTS, cleanAudio, loadAudio, saveAudio } from '../shared/audioSettings.js';

const memory = (initial) => {
  const map = new Map(initial ? [[AUDIO_KEY, initial]] : []);
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), map };
};

test('cleanAudio fills defaults and clamps values', () => {
  assert.deepEqual(cleanAudio(null), AUDIO_DEFAULTS);
  const s = cleanAudio({ music: 5, sfx: 'x', rain: -1, musicOn: 'yes', sfxOn: false });
  assert.equal(s.music, 1);
  assert.equal(s.sfx, AUDIO_DEFAULTS.sfx);
  assert.equal(s.rain, 0);
  assert.equal(s.musicOn, true);
  assert.equal(s.sfxOn, false);
});

test('loadAudio prefers the shared record over a game\'s old settings', () => {
  const storage = memory(JSON.stringify({ music: 0.2, sfxOn: false }));
  const s = loadAudio(storage, { music: 0.9 });
  assert.equal(s.music, 0.2);
  assert.equal(s.sfxOn, false);
});

test('loadAudio migrates the old settings when there is no shared record', () => {
  assert.equal(loadAudio(memory(), { music: 0.9, musicOn: false }).music, 0.9);
  assert.equal(loadAudio(memory('{broken'), { sfx: 0.1 }).sfx, 0.1);
  assert.equal(loadAudio(null, null).music, AUDIO_DEFAULTS.music);
});

test('saveAudio writes the shared key and tolerates broken storage', () => {
  const storage = memory();
  saveAudio(storage, { music: 0.3 });
  assert.equal(JSON.parse(storage.map.get(AUDIO_KEY)).music, 0.3);
  assert.doesNotThrow(() => saveAudio({ setItem() { throw new Error('full'); } }, {}));
});
