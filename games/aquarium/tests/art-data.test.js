import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TANKS, TANK_IDS } from '../src/data/tanks.js';
import { SPECIES, SPECIES_IDS, TANK_CAPACITY } from '../src/data/species.js';
import { DECOR, DECOR_IDS, SLOTS, SLOT_COUNT, ROW_Y, SWAY_FRAMES, decorKey, decorFor } from '../src/data/decor.js';
import { FISH_ART } from '../src/art/fishArt.js';
import { PLANT_FRAMES } from '../src/art/plants.js';
import { TANK } from '../src/art/layout.js';
import { rng } from '../src/art/random.js';

test('rng is deterministic per seed', () => {
  const a = rng(5);
  const b = rng(5);
  for (let i = 0; i < 10; i++) assert.equal(a(), b());
});

test('every species has art with the required parts', () => {
  for (const id of SPECIES_IDS) {
    const art = FISH_ART[id];
    assert.ok(art, id);
    if (art.jelly) continue;
    assert.ok(art.body.l > 0 && art.body.h > 0 && art.tail.l > 0 && art.tail.h > 0, id);
    assert.ok(art.colors.back && art.colors.base && art.colors.belly && art.colors.outline, id);
    assert.ok(art.eye.size === 1 || art.eye.size === 2, id);
  }
});

test('every tank type is fully described', () => {
  assert.deepEqual(TANK_IDS, ['freshwater', 'reef', 'cold', 'night']);
  const hex = /^#[0-9a-f]{6}$/i;
  for (const id of TANK_IDS) {
    const tank = TANKS[id];
    assert.equal(tank.id, id);
    for (const c of [tank.water.top, tank.water.bottom, tank.sand.light, tank.sand.mid, tank.sand.dark]) assert.match(c, hex);
    assert.ok(tank.rays.alpha > 0 && tank.rays.alpha < 0.3);
    assert.match(tank.rays.color, /^\d+, \d+, \d+$/);
    for (const f of tank.previewFish) assert.ok(SPECIES[f.species].tanks.includes(id), `${f.species} fits ${id}`);
    for (const d of tank.preview) assert.ok(d.x >= 0 && d.x < 164);
  }
});

test('species only reference real tank types', () => {
  for (const spec of Object.values(SPECIES)) for (const id of spec.tanks) assert.ok(TANKS[id], id);
});

test('slots fit inside the glass and decor definitions are consistent', () => {
  assert.equal(SLOTS.length, SLOT_COUNT);
  for (const slot of SLOTS) {
    assert.ok(slot.x > TANK.water.x && slot.x < TANK.water.x + TANK.water.w);
    assert.ok(ROW_Y[slot.row] >= TANK.sandTop && ROW_Y[slot.row] <= TANK.water.y + TANK.water.h);
  }
  assert.equal(SWAY_FRAMES, PLANT_FRAMES);
  for (const id of DECOR_IDS) {
    const item = DECOR[id];
    assert.ok(item.frames >= 1 && item.tanks.length > 0, id);
    for (const tank of item.tanks) assert.ok(TANKS[tank], `${id} -> ${tank}`);
    assert.equal(decorKey(id, 0), item.frames > 1 ? `${item.key}_0` : item.key);
    if (item.glow) assert.ok(item.glow.tex.startsWith('glow_'));
  }
});

test('every tank has a valid default layout and its own catalog', () => {
  for (const id of TANK_IDS) {
    const layout = TANKS[id].defaultDecor;
    assert.equal(layout.length, SLOT_COUNT);
    for (const item of layout) assert.ok(item === null || DECOR[item].tanks.includes(id), `${item} in ${id}`);
    assert.equal(layout.filter((item) => DECOR[item]?.unique).length, new Set(layout.filter((item) => DECOR[item]?.unique)).size);
    assert.ok(decorFor(id).length >= 6, `${id} has a catalog`);
  }
  assert.ok(decorFor('reef').includes('shipwreck') && !decorFor('reef').includes('grass'));
});

test('every tank has species to choose from and a species fits at least one tank', () => {
  for (const id of TANK_IDS) assert.ok(SPECIES_IDS.filter((s) => SPECIES[s].tanks.includes(id)).length >= 5, id);
  for (const spec of Object.values(SPECIES)) {
    assert.ok(spec.tanks.length > 0 && spec.capacity >= 1 && spec.capacity <= TANK_CAPACITY, spec.id);
    assert.ok(spec.zone[0] >= 0 && spec.zone[1] <= 1 && spec.zone[0] < spec.zone[1], spec.id);
  }
});
