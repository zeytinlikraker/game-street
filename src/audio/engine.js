import Lofi from './lofi.js';
import { createRain } from './ambience.js';
import * as sfx from './sfx.js';
import { brightnessFor, volumeCurve } from './mood.js';

const SFX_LEVEL = 2.5;
const RAIN_LEVEL = 1.6;

export default class AudioEngine {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.mood = { dark: 0, raining: false };
    this.last = {};
    settings.onChange(() => this.apply());
  }

  listen() {
    const unlock = () => this.unlock();
    for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, unlock, { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend();
      else this.ctx.resume();
    });
  }

  unlock() {
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try {
        this.ctx = new Context();
      } catch {
        return;
      }
      const ctx = this.ctx;
      this.master = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      this.master.connect(limiter).connect(ctx.destination);
      this.musicGain = ctx.createGain();
      this.rainGain = ctx.createGain();
      this.sfxGain = ctx.createGain();
      [this.musicGain, this.rainGain, this.sfxGain].forEach((node) => node.connect(this.master));
      this.lofi = new Lofi(ctx, this.musicGain);
      this.rain = createRain(ctx, this.rainGain);
      this.apply();
      this.setMood(this.mood);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume();
  }

  apply() {
    if (!this.ctx) return;
    const { settings, ctx } = this;
    const set = (node, value) => node.gain.setTargetAtTime(value, ctx.currentTime, 0.08);
    const musicOn = settings.get('musicOn');
    const sfxOn = settings.get('sfxOn');
    set(this.master, 1);
    set(this.musicGain, musicOn ? volumeCurve(settings.get('music')) : 0);
    set(this.rainGain, sfxOn ? volumeCurve(settings.get('rain')) * RAIN_LEVEL : 0);
    set(this.sfxGain, sfxOn ? volumeCurve(settings.get('sfx')) * SFX_LEVEL : 0);
    if (musicOn && settings.get('music') > 0) this.lofi.start();
    else this.lofi.stop();
  }

  setMood(mood) {
    this.mood = mood;
    if (!this.ctx) return;
    this.lofi.setBrightness(brightnessFor(mood));
    this.rain.setActive(mood.raining);
  }

  play(name, gap) {
    if (this.ctx?.state !== 'running') return;
    const now = performance.now();
    if (now - (this.last[name] ?? -Infinity) < gap) return;
    this.last[name] = now;
    sfx[name](this.ctx, this.sfxGain);
  }

  step() {
    this.play('step', 80);
  }

  click() {
    this.play('click', 60);
  }

  focus() {
    this.play('focus', 120);
  }

  bell() {
    this.play('bell', 400);
  }
}
