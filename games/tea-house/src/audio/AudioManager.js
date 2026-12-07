import { SFX } from './sfx.js';
import { createRain } from './ambience.js';
import { createLofi } from './lofi.js';

const curve = (value) => value * value * 1.6;
const MASTER = 0.78;

export default class AudioManager {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    settings.onChange(() => this.applyVolumes());
  }

  listen(target = window, page = document) {
    const unlock = () => this.unlock();
    for (const event of ['pointerdown', 'pointerup', 'touchend', 'keydown']) {
      target.addEventListener(event, unlock, { capture: true });
    }
    page.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (page.hidden) this.ctx.suspend();
      else this.ctx.resume();
    });
  }

  unlock() {
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.ctx = new Context();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      this.ambience = this.ctx.createGain();
      this.effects = this.ctx.createGain();
      this.music = this.ctx.createGain();
      this.music.connect(this.master);
      this.ambience.connect(this.master);
      this.effects.connect(this.master);
      this.applyVolumes();
      createRain(this.ctx, this.ambience);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume();
  }

  applyVolumes() {
    if (!this.ctx) return;
    const set = (node, value) => node.gain.setTargetAtTime(value, this.ctx.currentTime, 0.08);
    const music = this.settings.get('musicOn');
    const effects = this.settings.get('sfxOn');
    set(this.master, MASTER);
    set(this.ambience, effects ? curve(this.settings.get('rain')) : 0);
    set(this.effects, effects ? curve(this.settings.get('sfx')) : 0);
    set(this.music, music ? curve(this.settings.get('music')) : 0);
  }

  toggleMusic() {
    this.unlock();
    if (!this.ctx) return false;
    this.lofi ??= createLofi(this.ctx, this.music);
    if (this.lofi.playing) this.lofi.stop();
    else this.lofi.start();
    return this.lofi.playing;
  }

  stopMusic() {
    this.lofi?.stop();
  }

  play(name, ...args) {
    if (this.ctx?.state !== 'running') return null;
    const channel = this.ctx.createGain();
    channel.connect(this.effects);
    SFX[name](this.ctx, channel, this.ctx.currentTime + 0.01, ...args);
    return () => {
      channel.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    };
  }
}
