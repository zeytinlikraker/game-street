import test from 'node:test';
import assert from 'node:assert/strict';
import * as sfx from '../src/audio/sfx.js';
import * as voice from '../src/audio/voices.js';
import Lofi from '../src/audio/lofi.js';
import { createRain } from '../src/audio/ambience.js';
import { brightnessFor, volumeCurve } from '../src/audio/mood.js';
import { rng } from '../src/systems/random.js';

function param() {
  return {
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    setTargetAtTime() {},
    cancelScheduledValues() {},
  };
}

function node(stats) {
  const target = { start() { stats.started++; }, stop() {}, disconnect() {} };
  const proxy = new Proxy(target, {
    get(t, key) {
      if (key in t) return t[key];
      if (key === 'connect') return (next) => next;
      if (['gain', 'frequency', 'Q', 'detune'].includes(key)) return (t[key] ??= param());
      return t[key];
    },
    set(t, key, value) {
      t[key] = value;
      return true;
    },
  });
  return proxy;
}

function fakeContext() {
  const stats = { started: 0 };
  const ctx = {
    stats,
    currentTime: 0,
    sampleRate: 8000,
    state: 'running',
    destination: node(stats),
    createGain: () => node(stats),
    createOscillator: () => node(stats),
    createBiquadFilter: () => node(stats),
    createBufferSource: () => node(stats),
    createDynamicsCompressor: () => node(stats),
    createBuffer: (_, length) => ({ getChannelData: () => new Float32Array(length) }),
  };
  return ctx;
}

test('every effect schedules sound without throwing', () => {
  const ctx = fakeContext();
  Object.values(sfx).forEach((fn) => fn(ctx, node(ctx.stats), 0));
  assert.ok(ctx.stats.started >= 8);
});

test('every lofi voice schedules sound without throwing', () => {
  const ctx = fakeContext();
  const dest = node(ctx.stats);
  voice.key(ctx, dest, 0, 60, 0.8, 2);
  voice.bass(ctx, dest, 0, 40, 0.8, 1);
  ['kick', 'snare', 'hat'].forEach((kind) => voice[kind](ctx, dest, 0, 0.7));
  const stop = voice.crackle(ctx, dest);
  stop();
  assert.ok(ctx.stats.started > 8);
});

test('lofi schedules bars ahead of the clock and stops cleanly', () => {
  const ctx = fakeContext();
  const lofi = new Lofi(ctx, node(ctx.stats), rng(1));
  lofi.start();
  assert.ok(lofi.bar >= 1);
  const before = lofi.bar;
  ctx.currentTime = 20;
  lofi.tick();
  assert.ok(lofi.bar > before);
  lofi.setBrightness(1500);
  lofi.stop();
  assert.equal(lofi.timer, null);
});

test('rain can be switched on and off and stopped', () => {
  const ctx = fakeContext();
  const rain = createRain(ctx, node(ctx.stats));
  rain.setActive(true);
  rain.setActive(false);
  rain.stop();
});

test('night and rain darken the music, and volume curves are monotonic', () => {
  assert.ok(brightnessFor({ dark: 1, raining: false }) < brightnessFor({ dark: 0, raining: false }));
  assert.ok(brightnessFor({ dark: 0, raining: true }) < brightnessFor({ dark: 0, raining: false }));
  assert.equal(volumeCurve(0), 0);
  assert.equal(volumeCurve(1), 1);
  assert.ok(volumeCurve(0.5) < 0.5);
});
