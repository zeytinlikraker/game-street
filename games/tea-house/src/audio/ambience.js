import { noiseBuffer, filter, tone } from './synth.js';

export function createRain(ctx, out) {
  const layer = (type, frequency, level) => {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer(ctx, 4);
    source.loop = true;
    const shaped = filter(ctx, type, frequency, 0.4);
    const gain = ctx.createGain();
    gain.gain.value = level;
    source.connect(shaped);
    shaped.connect(gain);
    gain.connect(out);
    source.start(0, Math.random() * 3);
    return gain;
  };

  const patter = layer('bandpass', 2200, 0.09);
  layer('lowpass', 420, 0.14);

  const swell = ctx.createOscillator();
  swell.frequency.value = 0.07;
  const depth = ctx.createGain();
  depth.gain.value = 0.025;
  swell.connect(depth);
  depth.connect(patter.gain);
  swell.start();

  const drip = () => {
    if (ctx.state === 'running') {
      const frequency = 900 + Math.random() * 1600;
      tone(ctx, out, { at: ctx.currentTime, frequency, to: frequency * 0.6, duration: 0.05, peak: 0.01 + Math.random() * 0.02 });
    }
    setTimeout(drip, 120 + Math.random() * 450);
  };
  drip();
}
