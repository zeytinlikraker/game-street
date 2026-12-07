import { test } from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/i18n/en.js';
import tr from '../src/i18n/tr.js';
import { t, setLanguage, getLanguage, detectLanguage } from '../src/i18n/index.js';
import { WIDTH, HEIGHT, PX, ART_WIDTH, ART_HEIGHT } from '../src/art/pixel.js';

test('t returns the text and falls back to the key', () => {
  setLanguage('en');
  assert.equal(t('game.title'), 'Aquarium');
  assert.equal(t('missing.key'), 'missing.key');
});

test('art grid divides the screen evenly', () => {
  assert.equal(ART_WIDTH * PX, WIDTH);
  assert.equal(ART_HEIGHT * PX, HEIGHT);
});

const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join(',');

test('tr and en have the same keys and placeholders', () => {
  assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
  for (const key of Object.keys(en)) assert.equal(placeholders(tr[key]), placeholders(en[key]), key);
});

test('t switches language', () => {
  setLanguage('tr');
  assert.equal(getLanguage(), 'tr');
  assert.equal(t('game.title'), 'Akvaryum');
  setLanguage('en');
  assert.equal(t('game.title'), 'Aquarium');
});

test('detectLanguage prefers ?lang= then the browser language', () => {
  assert.equal(detectLanguage('?lang=tr', 'en-US'), 'tr');
  assert.equal(detectLanguage('', 'tr-TR'), 'tr');
  assert.equal(detectLanguage('?lang=xx', 'de'), 'en');
});
