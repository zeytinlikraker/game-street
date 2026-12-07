const noises = new WeakMap();

export function noiseBuffer(ctx) {
  let buffer = noises.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 4), ctx.sampleRate);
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

export function tone(ctx, dest, { type = 'sine', from, to = from, when, attack = 0.005, release, peak }) {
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

export function burst(ctx, dest, { when, duration, type, freq, sweepTo, q = 1, peak, attack = 0.01 }) {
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
  source.start(when, Math.random() * 3);
  source.stop(when + duration + 0.05);
}
