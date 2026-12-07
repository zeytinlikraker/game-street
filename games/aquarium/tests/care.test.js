import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARE, newCare, decay, catchUp, eat, waste, isFull, fishLook, waterLook } from '../src/systems/care.js';

test('food runs out in about four hours and the water dirties in about six', () => {
  const half = decay(newCare(), 2 * 3600, 0.5, true);
  assert.ok(Math.abs(half.food - 0.5) < 1e-9);
  const dirt = decay(newCare(), 6 * 3600, 0.5, true);
  assert.ok(Math.abs(dirt.clean) < 1e-9 || dirt.clean === 0);
  assert.ok(decay(newCare(), 3600, 1, true).clean < decay(newCare(), 3600, 0, true).clean);
  assert.equal(decay(newCare(), 10 * 3600, 0.5, false).food, 1);
});

test('time away is capped and never drops a stat below the floor', () => {
  const a = catchUp(newCare(), 100 * 3600, 1, true);
  assert.equal(a.food, CARE.floor);
  assert.equal(a.clean, CARE.floor);
  const low = catchUp({ food: 0.05, clean: 0.1 }, 5 * 3600, 1, true);
  assert.deepEqual(low, { food: 0.05, clean: 0.1 });
  const brief = catchUp(newCare(), 600, 0.5, true);
  assert.ok(brief.food > 0.95 && brief.food < 1);
  assert.deepEqual(catchUp(newCare(), -50, 0.5, true), newCare());
});

test('eating fills food, wasted flakes dirty the water, both stay within 0-1', () => {
  assert.ok(eat({ food: 0.5, clean: 1 }).food > 0.5);
  assert.equal(eat({ food: 0.99, clean: 1 }).food, 1);
  assert.ok(waste({ food: 1, clean: 1 }, 5).clean < 1);
  assert.equal(waste({ food: 1, clean: 0.01 }, 5).clean, 0);
  assert.ok(isFull({ food: 1, clean: 1 }) && !isFull({ food: 0.6, clean: 1 }));
});

test('hungry fish are slower and paler, never gone', () => {
  const full = fishLook(1);
  const hungry = fishLook(0);
  assert.equal(full.speed, 1);
  assert.equal(full.alpha, 1);
  assert.ok(hungry.speed > 0.3 && hungry.speed < full.speed);
  assert.ok(hungry.alpha > 0.5 && hungry.alpha < full.alpha);
  let last = 0;
  for (let f = 0; f <= 1; f += 0.1) {
    const look = fishLook(f);
    assert.ok(look.speed >= last);
    last = look.speed;
  }
});

test('water stays clear when clean and grows murk and algae as it dirties', () => {
  const clear = waterLook(1);
  assert.equal(clear.murk, 0);
  assert.deepEqual(clear.algae, [0, 0, 0]);
  const dirty = waterLook(0.1);
  assert.ok(dirty.murk > 0.4 && dirty.murk <= 0.5);
  assert.deepEqual(dirty.algae, [1, 1, 1]);
  const mid = waterLook(0.4);
  assert.ok(mid.algae[0] === 1 && mid.algae[1] > 0 && mid.algae[1] < 1 && mid.algae[2] === 0);
});
