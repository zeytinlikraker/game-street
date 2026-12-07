import { test } from 'node:test';
import assert from 'node:assert/strict';
import { t, setLanguage } from '../src/i18n/index.js';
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
