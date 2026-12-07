export function noiseBuffer(ctx, seconds) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let smooth = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    smooth = smooth * 0.85 + white * 0.15;
    data[i] = white * 0.35 + smooth * 1.6;
  }
  return buffer;
}

export function envelope(ctx, out, start, duration, peak, attack = 0.01) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  gain.connect(out);
  return gain;
}

export function filter(ctx, type, frequency, q = 0.7) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

export function tone(ctx, out, { at, frequency, to, duration, peak, type = 'sine', attack }) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, at + duration);
  osc.connect(envelope(ctx, out, at, duration, peak, attack));
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

export function hiss(ctx, out, { at, duration, peak, type = 'bandpass', frequency, to, q, attack }) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, duration + 0.1);
  const shaped = filter(ctx, type, frequency, q);
  if (to) shaped.frequency.exponentialRampToValueAtTime(to, at + duration);
  source.connect(shaped);
  shaped.connect(envelope(ctx, out, at, duration, peak, attack));
  source.start(at);
  source.stop(at + duration + 0.05);
}
