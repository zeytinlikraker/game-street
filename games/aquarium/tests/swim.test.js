import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSwimmer, stepSwimmer, zoneRange } from '../src/systems/swim.js';
import { rng } from '../src/art/random.js';
import { SPECIES } from '../src/data/species.js';

const bounds = { xMin: 14, xMax: 166, yMin: 34, yMax: 150 };

function run(spec, seed, seconds, extra = () => ({})) {
  const rand = rng(seed);
  const s = createSwimmer(bounds, spec.zone, rand);
  for (let i = 0; i < seconds * 30; i++) {
    stepSwimmer(s, 1 / 30, { bounds, speed: spec.speed, zone: spec.zone, rand, ...extra(s) });
    assert.ok(s.x >= bounds.xMin && s.x <= bounds.xMax, 'x in bounds');
    assert.ok(s.y >= bounds.yMin && s.y <= bounds.yMax, 'y in bounds');
  }
  return s;
}

test('every species stays inside the tank and keeps moving', () => {
  for (const spec of Object.values(SPECIES)) {
    const rand = rng(3);
    const s = createSwimmer(bounds, spec.zone, rand);
    let moved = 0;
    for (let i = 0; i < 30 * 120; i++) {
      const before = s.x;
      stepSwimmer(s, 1 / 30, { bounds, speed: spec.speed, zone: spec.zone, rand });
      moved += Math.abs(s.x - before);
      assert.ok(s.x >= bounds.xMin && s.x <= bounds.xMax);
      assert.ok(s.y >= bounds.yMin && s.y <= bounds.yMax);
    }
    assert.ok(moved > 100, `${spec.id} moved`);
  }
});

test('bottom dwellers stay in their zone once settled', () => {
  const spec = SPECIES.corydoras;
  const [lo] = zoneRange(bounds, spec.zone);
  const s = run(spec, 9, 60);
  assert.ok(s.y >= lo - 0.001);
});

test('a hungry fish swims toward food and faces it', () => {
  const spec = SPECIES.guppy;
  const rand = rng(5);
  const s = createSwimmer(bounds, spec.zone, rand);
  s.x = 20;
  s.y = 60;
  const food = { x: 120, y: 90 };
  const start = Math.hypot(food.x - s.x, food.y - s.y);
  for (let i = 0; i < 90; i++) stepSwimmer(s, 1 / 30, { bounds, speed: spec.speed, zone: spec.zone, rand, food });
  assert.ok(Math.hypot(food.x - s.x, food.y - s.y) < start - 20);
  assert.equal(s.facing, 1);
});

test('swimming is deterministic for a seed', () => {
  const a = run(SPECIES.betta, 12, 20);
  const b = run(SPECIES.betta, 12, 20);
  assert.equal(a.x, b.x);
  assert.equal(a.y, b.y);
});

test('schooling fish gather near their leader', () => {
  const spec = SPECIES.neon_tetra;
  const leader = { x: 100, y: 80 };
  const s = run(spec, 21, 90, () => ({ leader }));
  assert.ok(Math.abs(s.x - leader.x) < 60);
});

test('calm swimmers rest longer between swims', () => {
  const make = () => ({ x: 50, y: 50, vx: 0, vy: 0, tx: 50, ty: 50, wait: 0, facing: 1, bob: 0 });
  const bounds = { xMin: 0, xMax: 100, yMin: 0, yMax: 100 };
  const rested = (calm) => {
    const s = make();
    stepSwimmer(s, 0.03, { bounds, speed: 10, zone: [0, 1], rand: () => 0.5, calm });
    return s.wait;
  };
  assert.ok(rested(1.8) > rested(1) * 1.7);
});
