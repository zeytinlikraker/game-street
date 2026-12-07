import { noiseBuffer, tone } from './synth.js';

export function createRain(ctx, out) {
  const bus = ctx.createGain();
  bus.gain.value = 0.0001;
  bus.connect(out);

  const layer = (type, frequency, level) => {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer(ctx);
    source.loop = true;
    const shaped = ctx.createBiquadFilter();
    shaped.type = type;
    shaped.frequency.value = frequency;
    shaped.Q.value = 0.4;
    const gain = ctx.createGain();
    gain.gain.value = level;
    source.connect(shaped).connect(gain).connect(bus);
    source.start(0, Math.random() * 3);
    return gain;
  };

  const patter = layer('bandpass', 2200, 0.09);
  layer('lowpass', 420, 0.14);

  const swell = ctx.createOscillator();
  swell.frequency.value = 0.07;
  const depth = ctx.createGain();
  depth.gain.value = 0.025;
  swell.connect(depth).connect(patter.gain);
  swell.start();

  let active = false;
  let timer = null;
  const drip = () => {
    if (active && ctx.state === 'running') {
      const from = 900 + Math.random() * 1600;
      tone(ctx, bus, { from, to: from * 0.6, when: ctx.currentTime, attack: 0.003, release: 0.05, peak: 0.01 + Math.random() * 0.02 });
    }
    timer = setTimeout(drip, 120 + Math.random() * 450);
  };
  timer = setTimeout(drip, 500);

  return {
    setActive(on) {
      active = on;
      bus.gain.setTargetAtTime(on ? 1 : 0.0001, ctx.currentTime, 1.5);
    },
    stop() {
      clearTimeout(timer);
      swell.stop();
    },
  };
}
