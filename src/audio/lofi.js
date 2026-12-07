import { BPM, BEATS_PER_BAR, PROGRESSIONS, barEvents, nextProgression } from '../systems/music.js';
import * as voice from './voices.js';

const LOOKAHEAD = 1.5;
const TICK_MS = 300;
const FADE = 2;
const LEVEL = 1.5;
const DEFAULT_BRIGHTNESS = 2200;

export default class Lofi {
  constructor(ctx, dest, rand = Math.random) {
    this.ctx = ctx;
    this.dest = dest;
    this.rand = rand;
    this.beat = 60 / BPM;
    this.barLength = this.beat * BEATS_PER_BAR;
    this.brightness = DEFAULT_BRIGHTNESS;
    this.timer = null;
  }

  begin(startAt = this.ctx.currentTime + 0.2) {
    const ctx = this.ctx;
    this.bus = ctx.createGain();
    this.bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.bus.gain.linearRampToValueAtTime(LEVEL, ctx.currentTime + FADE);
    this.keys = ctx.createBiquadFilter();
    this.keys.type = 'lowpass';
    this.keys.frequency.value = this.brightness;
    this.keys.connect(this.bus);
    this.bus.connect(this.dest);
    this.stopCrackle = voice.crackle(ctx, this.bus);
    this.nextTime = startAt;
    this.bar = 0;
    this.progression = null;
  }

  setBrightness(frequency) {
    this.brightness = frequency;
    if (this.timer) this.keys.frequency.setTargetAtTime(frequency, this.ctx.currentTime, 2);
  }

  start() {
    if (this.timer) return;
    this.begin();
    this.tick();
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  tick() {
    while (this.nextTime < this.ctx.currentTime + LOOKAHEAD) this.scheduleBar();
  }

  scheduleBar() {
    if (this.bar % 4 === 0) this.progression = nextProgression(this.progression, this.rand);
    const chord = PROGRESSIONS[this.progression][this.bar % 4];
    const { ctx, bus, keys } = this;
    for (const e of barEvents(chord, this.rand)) {
      const when = this.nextTime + e.beat * this.beat;
      if (e.kind === 'key') voice.key(ctx, keys, when, e.midi, e.vel, e.len * this.beat);
      else if (e.kind === 'bass') voice.bass(ctx, bus, when, e.midi, e.vel, e.len * this.beat);
      else voice[e.kind](ctx, bus, when, e.vel);
    }
    this.nextTime += this.barLength;
    this.bar += 1;
  }

  stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    const { ctx, bus, stopCrackle } = this;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 1);
    setTimeout(() => {
      stopCrackle();
      bus.disconnect();
    }, 1500);
  }
}
