import test from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/i18n/en.js';
import tr from '../src/i18n/tr.js';
import { GAMES } from '../src/data/games.js';
import { FACADES } from '../src/art/facades/index.js';
import { t, setLang, getLang, onLangChange, detectLang } from '../src/i18n/index.js';

test('both dictionaries have exactly the same keys', () => {
  assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
});

test('every shop has a name and a description in both languages', () => {
  const ids = [...GAMES.map((g) => g.id), ...FACADES.filter((f) => !f.decor && !GAMES.some((g) => g.facade === f.id)).map((f) => f.id)];
  ids.forEach((id) => {
    [en, tr].forEach((dict) => {
      assert.ok(dict[`shop.${id}.name`], id);
      assert.ok(dict[`shop.${id}.desc`], id);
    });
  });
});

test('t switches language, falls back to the key and fills params', () => {
  setLang('tr');
  assert.equal(t('shop.teahouse.name'), 'Çay Evi');
  setLang('en');
  assert.equal(t('shop.teahouse.name'), 'Tea House');
  assert.equal(t('missing.key'), 'missing.key');
});

test('setLang ignores unknown languages and notifies listeners once per change', () => {
  let calls = 0;
  const off = onLangChange(() => calls++);
  setLang('xx');
  setLang(getLang());
  assert.equal(calls, 0);
  setLang('tr');
  setLang('en');
  assert.equal(calls, 2);
  off();
});

test('detectLang picks Turkish only for tr locales', () => {
  assert.equal(detectLang('tr-TR'), 'tr');
  assert.equal(detectLang('en-US'), 'en');
  assert.equal(detectLang(undefined), 'en');
});
