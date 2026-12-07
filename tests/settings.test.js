import test from 'node:test';
import assert from 'node:assert/strict';
import Settings, { sanitize, KEY } from '../src/core/Settings.js';

const memory = (initial) => {
  const map = new Map(initial ? [[KEY, initial]] : []);
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), map };
};

test('sanitize fills defaults and rejects bad values', () => {
  const s = sanitize({ lang: 'fr', music: 5, rain: 'x', time: 'noon', muted: true, lastGame: 3 });
  assert.equal(s.musicOn, false);
  assert.equal(s.sfxOn, false);
  assert.equal(s.lang, null);
  assert.equal(s.music, 1);
  assert.equal(s.rain, 0.5);
  assert.equal(s.time, 'auto');
  assert.equal(s.lastGame, null);
});

test('sanitize survives garbage input', () => {
  assert.equal(sanitize(null).sfx, 0.65);
  assert.equal(sanitize('nope').music, 0.6);
});

test('language follows the browser until the visitor chooses one', () => {
  assert.equal(new Settings(memory(), 'tr-TR').lang, 'tr');
  assert.equal(new Settings(memory(), 'en-US').lang, 'en');
  const s = new Settings(memory(), 'tr-TR');
  s.set('lang', 'en');
  assert.equal(s.lang, 'en');
});

test('set saves, notifies and ignores no-op changes', () => {
  const store = memory();
  const s = new Settings(store, 'en');
  const seen = [];
  s.onChange((k, v) => seen.push([k, v]));
  s.set('music', 0.3);
  s.set('music', 0.3);
  assert.deepEqual(seen, [['music', 0.3]]);
  assert.equal(JSON.parse(store.map.get(KEY)).music, 0.3);
});

test('settings load from storage and survive corrupt data', () => {
  assert.equal(new Settings(memory(JSON.stringify({ time: 'night' })), 'en').get('time'), 'night');
  assert.equal(new Settings(memory('{broken'), 'en').get('time'), 'auto');
});

test('music and effects switch independently, old muted flag migrates', () => {
  const fresh = sanitize({});
  assert.equal(fresh.musicOn, true);
  assert.equal(fresh.sfxOn, true);
  const split = sanitize({ musicOn: false, sfxOn: true });
  assert.equal(split.musicOn, false);
  assert.equal(split.sfxOn, true);
  assert.equal(sanitize({ muted: false }).musicOn, true);
});
