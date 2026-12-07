import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES } from '../src/data/games.js';
import { FACADES } from '../src/art/facades/index.js';
import { gameForFacade, gameLink, isTap } from '../src/systems/shops.js';

test('every game points at an existing facade and an https url', () => {
  const ids = new Set();
  GAMES.forEach((g) => {
    assert.ok(!ids.has(g.id));
    ids.add(g.id);
    assert.ok(FACADES.some((f) => f.id === g.facade));
    assert.match(g.url, /^https:\/\//);
  });
});

test('every game facade has a hit area inside its texture', () => {
  GAMES.forEach((g) => {
    const f = FACADES.find((x) => x.id === g.facade);
    assert.ok(f.hit.x >= 0 && f.hit.y >= 0);
    assert.ok(f.hit.x + f.hit.w <= f.width && f.hit.y + f.hit.h <= f.height);
  });
});

test('gameForFacade finds the game or returns null', () => {
  assert.equal(gameForFacade(GAMES, 'petshop').id, 'aquarium');
  assert.equal(gameForFacade(GAMES, 'lot'), null);
});

test('gameLink keeps the url and adds the language when given', () => {
  const game = GAMES[0];
  assert.equal(gameLink(game), game.url);
  assert.equal(gameLink(game, 'tr'), `${game.url}?lang=tr`);
});

test('isTap tells a tap from a drag', () => {
  assert.equal(isTap({ downX: 10, downY: 10, upX: 12, upY: 11 }, 4), true);
  assert.equal(isTap({ downX: 10, downY: 10, upX: 30, upY: 10 }, 4), false);
});
