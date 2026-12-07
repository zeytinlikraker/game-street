import test from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/i18n/en.js';
import tr from '../src/i18n/tr.js';
import { detectLanguage, setLanguage, t } from '../src/i18n/index.js';

test('en and tr define the same keys', () => {
  assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
});

test('placeholders match between languages', () => {
  const holes = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const key of Object.keys(en)) assert.equal(holes(tr[key]), holes(en[key]), key);
});

test('detectLanguage prefers the lang parameter, then the browser', () => {
  assert.equal(detectLanguage('?lang=en', 'tr-TR'), 'en');
  assert.equal(detectLanguage('?lang=tr', 'en-US'), 'tr');
  assert.equal(detectLanguage('', 'tr-TR'), 'tr');
  assert.equal(detectLanguage('?lang=xx', 'de-DE'), 'en');
});

test('t falls back to English, then to the key', () => {
  setLanguage('tr');
  assert.equal(t('msg.playDone', { n: 5 }), 'Harika! +5 mutluluk!');
  assert.equal(t('no.such.key'), 'no.such.key');
  setLanguage('en');
  assert.equal(t('msg.playDone', { n: 5 }), 'Great! +5 joy!');
});
