import Settings from '../core/Settings.js';
import { createLofi } from './lofi.js';

const curve = (value) => value * value * 1.6;

/**
 * SoundManager — Web Audio API ile ses motoru.
 * Efektler programatik üretilir; müzik Tea House ve Aquarium ile aynı generatif lofi.
 */
export default class SoundManager {
  constructor(settings = new Settings()) {
    this.settings = settings;
    this._ctx = null;
    this._masterGain = null;
    this._bgmGain = null;
    this._sfxGain = null;
    this._lofi = null;
    this._wantMusic = false;
    settings.onChange(() => this._applyVolumes());
  }

  /** AudioContext'i kullanıcı etkileşimi sonrası başlat */
  init() {
    if (this._ctx) return;
    this._ctx = new (window.AudioContext || window.webkitAudioContext)();

    this._masterGain = this._ctx.createGain();
    this._masterGain.connect(this._ctx.destination);
    this._bgmGain = this._ctx.createGain();
    this._bgmGain.connect(this._masterGain);
    this._sfxGain = this._ctx.createGain();
    this._sfxGain.connect(this._masterGain);
    this._applyVolumes();

    const resumeOnTouch = () => {
      this.resume();
      document.removeEventListener('touchstart', resumeOnTouch);
      document.removeEventListener('touchend', resumeOnTouch);
      document.removeEventListener('click', resumeOnTouch);
    };
    document.addEventListener('touchstart', resumeOnTouch);
    document.addEventListener('touchend', resumeOnTouch);
    document.addEventListener('click', resumeOnTouch);
    document.addEventListener('visibilitychange', () => {
      if (!this._ctx) return;
      if (document.hidden) this._ctx.suspend();
      else this._ctx.resume();
    });

    if (this._wantMusic) this.startBGM();
  }

  resume() {
    if (this._ctx && this._ctx.state === 'suspended' && !document.hidden) {
      this._ctx.resume();
    }
  }

  _applyVolumes() {
    if (!this._ctx) return;
    const set = (node, value) => node.gain.setTargetAtTime(value, this._ctx.currentTime, 0.08);
    set(this._bgmGain, this.settings.get('musicMuted') ? 0 : curve(this.settings.get('music')));
    set(this._sfxGain, this.settings.get('sfxMuted') ? 0 : curve(this.settings.get('effects')));
  }

  get bgmMuted() { return this.settings.get('musicMuted'); }
  get sfxMuted() { return this.settings.get('sfxMuted'); }

  toggleBGM() {
    this.settings.set('musicMuted', !this.settings.get('musicMuted'));
    return this.settings.get('musicMuted');
  }

  toggleSFX() {
    this.settings.set('sfxMuted', !this.settings.get('sfxMuted'));
    return this.settings.get('sfxMuted');
  }

  // ── MÜZİK: tüm oyunlarda aynı lofi, mini oyunlarda da kesilmez ──
  startBGM() {
    this._wantMusic = true;
    if (!this._ctx) return;
    this._lofi ??= createLofi(this._ctx, this._bgmGain);
    if (!this._lofi.playing) this._lofi.start();
  }

  stopBGM() {
    this._wantMusic = false;
    this._lofi?.stop();
  }

  // ── YARDIMCI: OSCİLATÖR ÇAL ────────────────────────────────────
  _playTone(freq, duration, type = 'square', volume = 0.15, detune = 0) {
    if (!this._ctx) return;
    this.resume();
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    gain.gain.setValueAtTime(volume, this._ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this._sfxGain);
    osc.start();
    osc.stop(this._ctx.currentTime + duration);
  }

  _playNoise(duration, volume = 0.08) {
    if (!this._ctx) return;
    this.resume();
    const bufferSize = this._ctx.sampleRate * duration;
    const buffer = this._ctx.createBuffer(1, bufferSize, this._ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this._ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this._ctx.createGain();
    gain.gain.setValueAtTime(volume, this._ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + duration);
    // Bandpass filter — su efekti için
    const filter = this._ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3000;
    filter.Q.value = 0.8;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this._sfxGain);
    source.start();
    source.stop(this._ctx.currentTime + duration);
  }

  // ── BESLEME SESİ ────────────────────────────────────────────────
  // Çıtır çıtır yükselen notalar
  playFeed() {
    if (!this._ctx) return;
    const freqs = [400, 500, 600, 700, 800];
    freqs.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.08, 'square', 0.12), i * 70);
    });
  }

  // ── SEVME / MIRILDANMA SESİ ─────────────────────────────────────
  // Düşük frekanslı yumuşak titreşim (purr)
  playPurr() {
    if (!this._ctx) return;
    const now = this._ctx.currentTime;

    // Başlangıç chirp — "M" sesi (kısa, yüksekten düşen)
    const chirp = this._ctx.createOscillator();
    const chirpGain = this._ctx.createGain();
    chirp.type = 'sine';
    chirp.frequency.setValueAtTime(700, now);
    chirp.frequency.exponentialRampToValueAtTime(350, now + 0.06);
    chirpGain.gain.setValueAtTime(0.08, now);
    chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    chirp.connect(chirpGain);
    chirpGain.connect(this._sfxGain);
    chirp.start(now);
    chirp.stop(now + 0.07);

    // Tatlı yükselen 3 nota: "mrrr~"
    const notes = [350, 450, 550];
    const noteDur = 0.15;

    notes.forEach((freq, i) => {
      const time = now + i * noteDur;
      const dur = (i === notes.length - 1) ? 0.25 : noteDur;

      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();

      // Yumuşak triangle dalga
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq - 20, time);
      osc.frequency.linearRampToValueAtTime(freq, time + 0.03);

      // Hafif vibrato (mırlama hissi)
      const lfo = this._ctx.createOscillator();
      const lfoGain = this._ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 8;
      lfoGain.gain.value = 5;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      // Yumuşak envelope
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.12, time + 0.02);
      gain.gain.setValueAtTime(0.12, time + dur * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(gain);
      gain.connect(this._sfxGain);
      osc.start(time);
      lfo.start(time);
      osc.stop(time + dur + 0.02);
      lfo.stop(time + dur + 0.02);
    });
  }

  // ── UYKU SESİ ──────────────────────────────────────────────────
  // Yavaş sinüs — hafif nefes hissi
  playSleep() {
    if (!this._ctx) return;
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 120;
    osc.frequency.linearRampToValueAtTime(80, this._ctx.currentTime + 1.0);
    gain.gain.setValueAtTime(0.05, this._ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, this._ctx.currentTime + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + 1.2);
    osc.connect(gain);
    gain.connect(this._sfxGain);
    osc.start();
    osc.stop(this._ctx.currentTime + 1.2);
  }

  // ── BANYO SESİ ─────────────────────────────────────────────────
  // Su şıpırtısı — filtered noise bursts
  playBath() {
    if (!this._ctx) return;
    for (let i = 0; i < 5; i++) {
      setTimeout(() => this._playNoise(0.12, 0.1), i * 100);
    }
  }

  // ── MİNİ OYUN: PUAN KAZANMA ────────────────────────────────────
  // Yükselen arpej — neşeli bip
  playScore() {
    if (!this._ctx) return;
    const freqs = [523, 659, 784, 1047];
    freqs.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.1, 'square', 0.1), i * 60);
    });
  }

  // ── MİNİ OYUN: TOP SEKME ───────────────────────────────────────
  // Kısa bouncy boing
  playBounce() {
    if (!this._ctx) return;
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this._ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, this._ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.15, this._ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this._sfxGain);
    osc.start();
    osc.stop(this._ctx.currentTime + 0.15);
  }

  // ── UYARI SESİ ─────────────────────────────────────────────────
  // Hızlı tekrarlı alarm bip
  playWarning() {
    if (!this._ctx) return;
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this._playTone(880, 0.1, 'square', 0.12), i * 150);
    }
  }

  // ── BUTON TIKLAMA SESİ ─────────────────────────────────────────
  playClick() {
    if (!this._ctx) return;
    this._playTone(660, 0.05, 'square', 0.08);
  }

  // ── OYUN BİTTİ SESİ ────────────────────────────────────────────
  playGameOver() {
    if (!this._ctx) return;
    const freqs = [523, 440, 349, 262];
    freqs.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.25, 'triangle', 0.1), i * 200);
    });
  }

  // ── UYANMA SESİ ────────────────────────────────────────────────
  playWake() {
    if (!this._ctx) return;
    const freqs = [262, 330, 392, 523];
    freqs.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.12, 'triangle', 0.1), i * 80);
    });
  }

  // ── BÜYÜME SESİ ────────────────────────────────────────────────
  // Uzun yükselen arpej — kutlama hissi
  playGrowth() {
    if (!this._ctx) return;
    const freqs = [262, 330, 392, 523, 659, 784, 1047];
    freqs.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.2, 'triangle', 0.1), i * 100);
    });
    // Ek parlama sesi
    setTimeout(() => this._playTone(1047, 0.5, 'sine', 0.06), 700);
  }
}

// Singleton — tüm sahneler aynı instance'ı kullanır
export const soundManager = new SoundManager();
