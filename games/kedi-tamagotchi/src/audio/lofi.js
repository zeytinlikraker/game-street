import { noiseBuffer, filter } from './synth.js';

const BPM = 72;
const STEP = 60 / BPM / 2;
const SWING = 0.18;
const LOOKAHEAD = 0.4;

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const CHORDS = {
  Fmaj7: [53, 57, 60, 64],
  Em7: [52, 55, 59, 62],
  Dm7: [50, 53, 57, 60],
  Cmaj7: [48, 55, 59, 64],
  G7: [43, 53, 59, 62],
  Am7: [45, 55, 60, 64],
};

const PROGRESSIONS = [
  ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'],
  ['Dm7', 'G7', 'Cmaj7', 'Am7'],
  ['Cmaj7', 'Am7', 'Dm7', 'G7'],
  ['Fmaj7', 'G7', 'Em7', 'Am7'],
];

const PENTATONIC = [72, 74, 76, 79, 81, 84];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createLofi(ctx, out) {
  let timer = null;
  let chain = null;

  const noise = noiseBuffer(ctx, 2);

  function buildChain() {
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.gain.setTargetAtTime(2.2, ctx.currentTime, 0.4);

    const warmth = filter(ctx, 'lowpass', 3000, 0.5);
    const bus = ctx.createGain();
    bus.connect(warmth);
    warmth.connect(master);

    const delay = ctx.createDelay(1);
    delay.delayTime.value = STEP * 3;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.38;
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
    const dark = filter(ctx, 'lowpass', 1600, 0.5);
    bus.connect(delay);
    delay.connect(dark);
    dark.connect(feedback);
    feedback.connect(delay);
    dark.connect(wet);
    wet.connect(master);

    const wow = ctx.createOscillator();
    wow.frequency.value = 0.27;
    const wowDepth = ctx.createGain();
    wowDepth.gain.value = 9;
    wow.connect(wowDepth);
    wow.start();

    const crackle = ctx.createBufferSource();
    crackle.buffer = noise;
    crackle.loop = true;
    const crackleFilter = filter(ctx, 'highpass', 4200, 0.4);
    const crackleGain = ctx.createGain();
    crackleGain.gain.value = 0.012;
    crackle.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(master);
    crackle.start();

    master.connect(out);
    return { master, bus, wowDepth, sources: [wow, crackle] };
  }

  function voice(at, frequency, duration, peak) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(peak * 0.35, at + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    gain.connect(chain.bus);
    [[1, 1], [2, 0.22], [4, 0.05]].forEach(([multiple, level]) => {
      const osc = ctx.createOscillator();
      osc.frequency.value = frequency * multiple;
      chain.wowDepth.connect(osc.detune);
      const part = ctx.createGain();
      part.gain.value = level;
      osc.connect(part);
      part.connect(gain);
      osc.start(at);
      osc.stop(at + duration + 0.05);
    });
  }

  function bass(at, midi, duration) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = hz(midi);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.2, at + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain);
    gain.connect(chain.bus);
    osc.start(at);
    osc.stop(at + duration + 0.05);
  }

  function kick(at, peak = 0.34) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(120, at);
    osc.frequency.exponentialRampToValueAtTime(42, at + 0.14);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    osc.connect(gain);
    gain.connect(chain.bus);
    osc.start(at);
    osc.stop(at + 0.3);
  }

  function noiseHit(at, { type, frequency, duration, peak }) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const shaped = filter(ctx, type, frequency, 0.8);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    source.connect(shaped);
    shaped.connect(gain);
    gain.connect(chain.bus);
    source.start(at, Math.random() * 1.5);
    source.stop(at + duration + 0.02);
  }

  const song = { bar: 0, step: 0, chords: PROGRESSIONS[0], next: 0 };

  function playStep(at, bar, step) {
    const name = song.chords[bar % 4];
    const chord = CHORDS[name];

    if (step === 0) {
      chord.forEach((midi, i) => voice(at + i * 0.028, hz(midi + 12), STEP * 7, 0.07));
      bass(at, chord[0] - 12, STEP * 3.5);
      kick(at);
    }
    if (step === 5 && Math.random() < 0.6) {
      chord.slice(1).forEach((midi, i) => voice(at + i * 0.02, hz(midi + 12), STEP * 2.5, 0.045));
    }
    if (step === 4 && Math.random() < 0.55) kick(at, 0.24);
    if (step === 6 && Math.random() < 0.5) bass(at, chord[0] - 12 + pick([0, 7]), STEP * 1.6);
    if (step === 2 || step === 6) noiseHit(at, { type: 'bandpass', frequency: 1700, duration: 0.14, peak: 0.17 });
    noiseHit(at, { type: 'highpass', frequency: 7500, duration: 0.04, peak: 0.02 + Math.random() * 0.03 });

    if (step % 2 === 1 && Math.random() < 0.3) {
      voice(at, hz(pick(PENTATONIC)), STEP * 3, 0.05);
    }
  }

  function schedule() {
    while (song.next < ctx.currentTime + LOOKAHEAD) {
      const swing = song.step % 2 ? STEP * SWING : 0;
      playStep(song.next + swing, song.bar, song.step);
      song.next += STEP;
      song.step += 1;
      if (song.step === 8) {
        song.step = 0;
        song.bar += 1;
        if (song.bar % 4 === 0) song.chords = pick(PROGRESSIONS);
      }
    }
  }

  return {
    get playing() {
      return Boolean(chain);
    },

    start() {
      if (chain) return;
      chain = buildChain();
      Object.assign(song, { bar: 0, step: 0, chords: pick(PROGRESSIONS), next: ctx.currentTime + 0.15 });
      schedule();
      timer = setInterval(schedule, 120);
    },

    stop() {
      if (!chain) return;
      clearInterval(timer);
      const old = chain;
      chain = null;
      old.master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      setTimeout(() => {
        old.sources.forEach((source) => source.stop());
        old.master.disconnect();
      }, 2500);
    },
  };
}
