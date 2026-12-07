import { tone, burst } from './synth.js';

export function step(ctx, dest, when = ctx.currentTime) {
  const base = 120 + Math.random() * 40;
  tone(ctx, dest, { type: 'triangle', from: base, to: base * 0.6, when, attack: 0.002, release: 0.05, peak: 0.07 });
  burst(ctx, dest, { when, duration: 0.03, type: 'lowpass', freq: 900, peak: 0.03, attack: 0.002 });
}

export function click(ctx, dest, when = ctx.currentTime) {
  tone(ctx, dest, { type: 'triangle', from: 560, to: 420, when, attack: 0.002, release: 0.04, peak: 0.05 });
}

export function focus(ctx, dest, when = ctx.currentTime) {
  tone(ctx, dest, { type: 'triangle', from: 740, to: 880, when, attack: 0.004, release: 0.09, peak: 0.03 });
}

export function bell(ctx, dest, when = ctx.currentTime) {
  for (const [base, offset] of [[1318, 0], [1046, 0.14]]) {
    tone(ctx, dest, { from: base, when: when + offset, attack: 0.004, release: 0.7, peak: 0.07 });
    tone(ctx, dest, { from: base * 2.76, when: when + offset, attack: 0.003, release: 0.25, peak: 0.018 });
  }
}
