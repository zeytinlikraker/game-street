import { test } from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/i18n/en.js';
import tr from '../src/i18n/tr.js';
import { t, setLanguage, getLanguage, detectLanguage } from '../src/i18n/index.js';

const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join(',');

test('tr and en have the same keys', () => {
  assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
});

test('placeholders match between languages', () => {
  for (const key of Object.keys(en)) assert.equal(placeholders(tr[key]), placeholders(en[key]), key);
});

test('no empty translations', () => {
  for (const [key, value] of Object.entries(tr)) assert.ok(value.trim(), key);
});

test('t switches language and falls back to the key', () => {
  setLanguage('tr');
  assert.equal(getLanguage(), 'tr');
  assert.equal(t('ui.close'), 'Kapat');
  assert.equal(t('missing.key'), 'missing.key');
  setLanguage('en');
  assert.equal(t('ui.close'), 'Close');
});

test('detectLanguage prefers ?lang= then the browser language', () => {
  assert.equal(detectLanguage('?lang=tr', 'en-US'), 'tr');
  assert.equal(detectLanguage('?lang=en', 'tr-TR'), 'en');
  assert.equal(detectLanguage('', 'tr-TR'), 'tr');
  assert.equal(detectLanguage('?lang=xx', 'de'), 'en');
});
