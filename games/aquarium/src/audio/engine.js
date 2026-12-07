import Lofi from './lofi.js';
import * as voice from './voices.js';

const SFX_LEVEL = 2.5;
const MUSIC_LEVEL = 0.3;

export default class AudioEngine {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.lofi = null;
    this.last = {};
    this.unlockOnGesture = () => this.unlock();
    for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, this.unlockOnGesture, { capture: true });
    settings.on(({ key }) => {
      if (!this.ctx) return;
      if (key === 'sfx' || key === 'sfxOn') this.applyVolume();
      if (key === 'music' || key === 'musicOn') this.syncMusic();
    });
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    try {
      this.ctx = new Context();
    } catch {
      return;
    }
    for (const type of ['pointerdown', 'keydown']) document.removeEventListener(type, this.unlockOnGesture, { capture: true });
    const ctx = this.ctx;
    this.master = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    this.master.connect(limiter).connect(ctx.destination);
    this.sfx = ctx.createGain();
    this.sfx.connect(this.master);
    this.musicGain = ctx.createGain();
    this.musicGain.connect(this.master);
    this.lofi = new Lofi(ctx, this.musicGain);
    this.applyVolume();
    this.stopHum = voice.hum(ctx, this.sfx);
    this.syncMusic();
  }

  applyVolume() {
    const volume = this.settings.get('sfxOn') ? this.settings.get('sfx') : 0;
    this.sfx.gain.setTargetAtTime(volume * volume * SFX_LEVEL, this.ctx.currentTime, 0.05);
  }

  syncMusic() {
    const level = this.settings.get('musicOn') ? this.settings.get('music') : 0;
    this.musicGain.gain.setTargetAtTime(level * level * MUSIC_LEVEL, this.ctx.currentTime, 0.05);
    if (level > 0) this.lofi.start();
    else this.lofi.stop();
  }

  play(name, gap, ...args) {
    if (!this.ctx || !this.settings.get('sfxOn') || this.settings.get('sfx') === 0) return;
    const now = performance.now();
    if (now - (this.last[name] ?? -Infinity) < gap) return;
    this.last[name] = now;
    voice[name](this.ctx, this.sfx, ...args);
  }

  bubble(always = false) {
    if (always || Math.random() < 0.45) this.play('bubble', 150);
  }

  plip() {
    this.play('plip', 200);
  }

  eat() {
    this.play('eat', 140);
  }

  click() {
    this.play('click', 60);
  }

  chime() {
    this.play('chime', 500);
  }

  wipe(seconds, passes) {
    if (this.ctx) this.play('wipe', 500, this.ctx.currentTime, seconds, passes);
  }
}
