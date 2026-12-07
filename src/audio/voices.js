import { midiToFreq } from '../systems/music.js';
import { tone, burst, noiseBuffer } from './synth.js';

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

export { noiseBuffer };
