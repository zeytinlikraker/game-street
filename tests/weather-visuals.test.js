import test from 'node:test';
import assert from 'node:assert/strict';
import { RAIN, newDrop, stepDrop } from '../src/systems/rain.js';
import { glowAmount, LAMP_XS } from '../src/systems/lamps.js';
import { planCar, stepCar, laneClear, LANES, MAX_CARS } from '../src/systems/cars.js';
import { CAT_COLORS, MAX_WALKERS, nextSpawnDelay, planWalker, stepWalker, walkerFrame } from '../src/systems/passersby.js';
import { rng } from '../src/systems/random.js';
import { gloom } from '../src/core/clock.js';
import { FACADES } from '../src/art/facades/index.js';
import { WORLD_WIDTH, LEFT_PAD } from '../src/systems/world.js';

test('a raindrop lands inside the street band and is recycled above the screen', () => {
  const rand = rng(4);
  const drop = newDrop(rand);
  let splashes = 0;
  for (let i = 0; i < 4000; i++) {
    const before = drop.y;
    const splash = stepDrop(drop, 1 / 30, rand);
    if (splash) {
      splashes++;
      assert.ok(splash.y >= RAIN.landMin && splash.y <= RAIN.landMax);
      assert.ok(drop.y <= 0, 'recycled above the screen');
    } else {
      assert.ok(drop.y > before || drop.y <= 0);
    }
  }
  assert.ok(splashes > 20);
});

test('rain falls with a slant and never needs more than the fixed drop count', () => {
  const rand = rng(9);
  const drop = newDrop(rand, true);
  const x = drop.x;
  stepDrop(drop, 0.01, rand);
  assert.ok(drop.x >= x || drop.y <= 0);
  assert.ok(RAIN.count >= 20 && RAIN.count <= 200);
});

test('lamps are off by day, on at night, and rain brings them on earlier', () => {
  assert.equal(glowAmount(0, false), 0);
  assert.equal(glowAmount(1, false), 1);
  assert.ok(glowAmount(0.5, true) > glowAmount(0.5, false));
  let last = -1;
  for (let d = 0; d <= 1; d += 0.05) {
    const g = glowAmount(d, false);
    assert.ok(g >= last);
    last = g;
  }
});

test('lamps stand in the gaps between buildings, not in front of a facade', () => {
  LAMP_XS.forEach((x) => {
    FACADES.forEach((f) => {
      const left = f.x + (f.hit ? f.hit.x : 0);
      const right = left + (f.hit ? f.hit.w : f.width);
      assert.ok(x + 2 <= left || x >= right, `${x} overlaps ${f.id}`);
    });
    assert.ok(x >= -LEFT_PAD && x <= WORLD_WIDTH);
  });
});

test('walkers cross the whole street and leave it', () => {
  const rand = rng(2);
  const bounds = [-80, 340];
  for (let i = 0; i < 30; i++) {
    const w = planWalker(rand, bounds);
    assert.ok(w.x < bounds[0] || w.x > bounds[1]);
    assert.equal(w.kind, 'cat');
    assert.ok(w.feetY >= 170 && w.feetY <= 180, 'cats stay on the sidewalk');
    let steps = 0;
    while (!stepWalker(w, 0.1)) assert.ok(++steps < 5000);
    assert.ok(w.dir > 0 ? w.x >= w.endX : w.x <= w.endX);
  }
  assert.ok(MAX_WALKERS >= 1);
  assert.ok(nextSpawnDelay(rng(1)) >= 8);
});

test('walker frames alternate', () => {
  assert.equal(walkerFrame(0), 'a');
  assert.equal(walkerFrame(0.25), 'b');
  assert.equal(walkerFrame(0.5), 'a');
});

test('gloom only changes colors when it rains', () => {
  assert.equal(gloom('#6db7e6', false), '#6db7e6');
  assert.notEqual(gloom('#6db7e6', true), '#6db7e6');
});

test('cars drive on the road, one lane per direction, and leave', () => {
  const rand = rng(5);
  for (let i = 0; i < 40; i++) {
    const car = planCar(rand, [-70, 330]);
    assert.equal(car.feetY, LANES[car.dir]);
    assert.ok(car.feetY > 180 && car.feetY <= 214, 'on the road');
    let n = 0;
    while (!stepCar(car, 0.1)) assert.ok(++n < 5000);
  }
  assert.ok(MAX_CARS >= 1);
});

test('a lane is not entered while a car is still near the entrance', () => {
  const plan = { dir: 1, x: -92 };
  assert.equal(laneClear([{ dir: 1, x: -80 }], plan), false);
  assert.equal(laneClear([{ dir: -1, x: -92 }], plan), true);
  assert.equal(laneClear([{ dir: 1, x: 40 }], plan), true);
});

test('cats come in several coats', () => {
  assert.ok(CAT_COLORS.length >= 4);
  const seen = new Set();
  const rand = rng(8);
  for (let i = 0; i < 60; i++) seen.add(planWalker(rand, [0, 100]).variant);
  assert.equal(seen.size, CAT_COLORS.length);
});
