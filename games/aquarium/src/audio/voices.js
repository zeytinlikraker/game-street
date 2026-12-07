import { midiToFreq } from '../systems/music.js';

const noises = new WeakMap();

export function noiseBuffer(ctx) {
  let buffer = noises.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noises.set(ctx, buffer);
  }
  return buffer;
}

function envelope(gain, when, peak, attack, release) {
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + attack + release);
}

function tone(ctx, dest, { type = 'sine', from, to = from, when, attack = 0.005, release, peak }) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, when);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, when + attack + release);
  const gain = ctx.createGain();
  envelope(gain, when, peak, attack, release);
  osc.connect(gain).connect(dest);
  osc.start(when);
  osc.stop(when + attack + release + 0.05);
}

function burst(ctx, dest, { when, duration, type, freq, sweepTo, q = 1, peak, attack = 0.01 }) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, when);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, when + duration);
  filter.Q.value = q;
  const gain = ctx.createGain();
  envelope(gain, when, peak, Math.min(attack, duration / 3), duration);
  source.connect(filter).connect(gain).connect(dest);
  source.start(when, Math.random() * 1.2);
  source.stop(when + duration + 0.05);
}

export function bubble(ctx, dest, when = ctx.currentTime) {
  const base = 420 + Math.random() * 520;
  tone(ctx, dest, { from: base, to: base * 1.9, when, attack: 0.004, release: 0.07, peak: 0.05 });
}

export function plip(ctx, dest, when = ctx.currentTime) {
  for (let i = 0; i < 3; i++) {
    const t = when + i * (0.045 + Math.random() * 0.04);
    tone(ctx, dest, { from: 1000 + Math.random() * 300, to: 420, when: t, attack: 0.003, release: 0.05, peak: 0.05 });
  }
}

export function eat(ctx, dest, when = ctx.currentTime) {
  tone(ctx, dest, { from: 620 + Math.random() * 120, to: 300, when, attack: 0.003, release: 0.04, peak: 0.03 });
}

export function click(ctx, dest, when = ctx.currentTime) {
  tone(ctx, dest, { type: 'triangle', from: 560, to: 420, when, attack: 0.002, release: 0.04, peak: 0.05 });
}

export function wipe(ctx, dest, when, duration, passes) {
  const each = duration / passes;
  for (let i = 0; i < passes; i++) {
    const rising = i % 2 === 0;
    burst(ctx, dest, {
      when: when + i * each,
      duration: each * 0.9,
      type: 'bandpass',
      freq: rising ? 700 : 2300,
      sweepTo: rising ? 2300 : 700,
      q: 1.2,
      peak: 0.07,
      attack: each * 0.3,
    });
  }
}

export function chime(ctx, dest, when = ctx.currentTime) {
  tone(ctx, dest, { from: 880, when, attack: 0.005, release: 0.5, peak: 0.04 });
  tone(ctx, dest, { from: 1318.5, when: when + 0.09, attack: 0.005, release: 0.6, peak: 0.035 });
}

export function hum(ctx, dest) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 300;
  const gain = ctx.createGain();
  gain.gain.value = 0.045;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const depth = ctx.createGain();
  depth.gain.value = 90;
  lfo.connect(depth).connect(filter.frequency);
  source.connect(filter).connect(gain).connect(dest);
  source.start();
  lfo.start();
  return () => {
    source.stop();
    lfo.stop();
  };
}

export function crackle(ctx, dest) {
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    if (Math.random() < 0.0012) data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.15 ? 1 : 0.35);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1200;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  source.connect(filter).connect(gain).connect(dest);
  source.start();
  return () => source.stop();
}

export function key(ctx, dest, when, midi, vel, seconds) {
  const freq = midiToFreq(midi);
  tone(ctx, dest, { from: freq, when, attack: 0.008, release: seconds, peak: 0.075 * vel });
  tone(ctx, dest, { from: freq * 2, when, attack: 0.004, release: 0.35, peak: 0.022 * vel });
  tone(ctx, dest, { type: 'triangle', from: freq * 0.5, when, attack: 0.01, release: seconds * 0.6, peak: 0.02 * vel });
}

export function bass(ctx, dest, when, midi, vel, seconds) {
  tone(ctx, dest, { from: midiToFreq(midi), when, attack: 0.02, release: seconds, peak: 0.17 * vel });
}

export function kick(ctx, dest, when, vel) {
  tone(ctx, dest, { from: 130, to: 42, when, attack: 0.002, release: 0.3, peak: 0.3 * vel });
}

export function snare(ctx, dest, when, vel) {
  burst(ctx, dest, { when, duration: 0.14, type: 'bandpass', freq: 1900, q: 0.8, peak: 0.1 * vel });
  tone(ctx, dest, { type: 'triangle', from: 200, to: 150, when, attack: 0.002, release: 0.08, peak: 0.05 * vel });
}

export function hat(ctx, dest, when, vel) {
  burst(ctx, dest, { when, duration: 0.05, type: 'highpass', freq: 7500, peak: 0.032 * vel, attack: 0.003 });
}
