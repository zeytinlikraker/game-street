import { tone, hiss, filter, envelope } from './synth.js';

const notes = (ctx, out, at, list, options) =>
  list.forEach(([frequency, offset]) => tone(ctx, out, { ...options, at: at + offset, frequency }));

export const SFX = {
  bell(ctx, out, at) {
    for (const [base, offset] of [[1318, 0], [1046, 0.22]]) {
      tone(ctx, out, { at: at + offset, frequency: base, duration: 1.4, peak: 0.12 });
      tone(ctx, out, { at: at + offset, frequency: base * 2.76, duration: 0.5, peak: 0.03 });
    }
  },

  pour(ctx, out, at, duration = 1.3) {
    hiss(ctx, out, { at, duration, peak: 0.28, frequency: 600, to: 1900, q: 2.5, attack: 0.12 });
    for (let t = 0.1; t < duration - 0.15; t += 0.07 + Math.random() * 0.05) {
      const frequency = 380 + (t / duration) * 600 + Math.random() * 160;
      tone(ctx, out, { at: at + t, frequency, to: frequency * 1.5, duration: 0.07, peak: 0.06 });
    }
  },

  plop(ctx, out, at) {
    tone(ctx, out, { at, frequency: 520, to: 190, duration: 0.14, peak: 0.16 });
    hiss(ctx, out, { at: at + 0.02, duration: 0.12, peak: 0.05, frequency: 1400, q: 1.5 });
  },

  clink(ctx, out, at) {
    for (const [frequency, peak] of [[2093, 0.08], [3151, 0.04], [4720, 0.015]]) {
      tone(ctx, out, { at, frequency, duration: 0.35, peak, attack: 0.003 });
    }
  },

  drain(ctx, out, at) {
    hiss(ctx, out, { at, duration: 0.45, peak: 0.24, frequency: 1500, to: 350, q: 1.8, attack: 0.05 });
  },

  sip(ctx, out, at) {
    hiss(ctx, out, { at, duration: 0.35, peak: 0.15, frequency: 900, to: 1900, q: 4, attack: 0.15 });
  },

  coin(ctx, out, at) {
    notes(ctx, out, at, [[987, 0], [1318, 0.09]], { duration: 0.4, peak: 0.09, type: 'triangle' });
  },

  delight(ctx, out, at) {
    notes(ctx, out, at, [[523, 0], [659, 0.11], [784, 0.22], [1046, 0.33]], { duration: 0.6, peak: 0.07, type: 'triangle' });
  },

  tick(ctx, out, at) {
    tone(ctx, out, { at, frequency: 660, to: 440, duration: 0.06, peak: 0.07, type: 'triangle' });
  },

  buy(ctx, out, at) {
    notes(ctx, out, at, [[987, 0], [1318, 0.08], [1568, 0.16], [2093, 0.26]], { duration: 0.45, peak: 0.07, type: 'triangle' });
  },

  meow(ctx, out, at) {
    const pitch = 0.92 + Math.random() * 0.18;
    const duration = 0.55;
    const mouth = filter(ctx, 'bandpass', 900, 2.2);
    mouth.frequency.setValueAtTime(900, at);
    mouth.frequency.exponentialRampToValueAtTime(1900, at + 0.2);
    mouth.frequency.exponentialRampToValueAtTime(800, at + duration);
    const volume = envelope(ctx, out, at, duration, 0.4, 0.09);
    mouth.connect(volume);

    const voice = ctx.createOscillator();
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(520 * pitch, at);
    voice.frequency.exponentialRampToValueAtTime(760 * pitch, at + 0.18);
    voice.frequency.exponentialRampToValueAtTime(470 * pitch, at + duration);
    voice.connect(mouth);
    voice.start(at);
    voice.stop(at + duration + 0.05);
  },

  purr(ctx, out, at, duration = 2) {
    const body = ctx.createGain();
    body.gain.setValueAtTime(0.0001, at);
    body.gain.exponentialRampToValueAtTime(0.28, at + 0.3);
    body.gain.setValueAtTime(0.28, at + duration - 0.6);
    body.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    body.connect(out);

    const flutter = ctx.createGain();
    flutter.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 24;
    const depth = ctx.createGain();
    depth.gain.value = 0.5;
    lfo.connect(depth);
    depth.connect(flutter.gain);

    const low = filter(ctx, 'lowpass', 420, 1);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 52;
    osc.connect(low);
    low.connect(flutter);
    flutter.connect(body);

    for (const node of [lfo, osc]) {
      node.start(at);
      node.stop(at + duration);
    }
    for (let t = 0; t < duration - 0.2; t += 0.042) {
      hiss(ctx, body, { at: at + t, duration: 0.03, peak: 0.12, type: 'lowpass', frequency: 600, q: 0.5 });
    }
  },
};
