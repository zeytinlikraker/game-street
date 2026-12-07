import { PX, ART_WIDTH, ART_HEIGHT } from '../art/pixel.js';
import { TANK } from '../art/layout.js';
import { waterLook } from '../systems/care.js';

const SWEEP_MS = 2800;
const PASSES = 4;
const EASE_RATE = 0.35;

export default class Grime {
  constructor(scene, state, tankId) {
    this.scene = scene;
    this.state = state;
    this.tankId = tankId;
    this.cleaning = false;
    this.shown = state.careOf(tankId).clean;

    const w = TANK.water;
    this.murk = scene.add.rectangle(w.x * PX, w.y * PX, w.w * PX, w.h * PX, 0x5f7f2a, 0).setOrigin(0).setDepth(14);
    this.algae = [0, 1, 2].map((i) => scene.add.image(0, 0, `algae_${i}`).setOrigin(0).setDepth(21).setAlpha(0));
    this.apply();

    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
  }

  update(time, delta) {
    if (this.cleaning) return;
    const target = this.state.careOf(this.tankId).clean;
    const step = EASE_RATE * (delta / 1000);
    this.shown = Math.abs(target - this.shown) <= step ? target : this.shown + Math.sign(target - this.shown) * step;
    this.apply();
  }

  apply() {
    const look = waterLook(this.shown);
    this.murk.setAlpha(look.murk);
    this.algae.forEach((image, i) => image.setAlpha(look.algae[i]));
  }

  clean() {
    if (this.cleaning) return;
    this.cleaning = true;
    const scene = this.scene;
    const g = TANK.glass;
    const start = this.shown;
    const sponge = scene.add.image(0, 0, 'sponge').setDepth(22);
    const audio = scene.registry.get('audio');
    audio?.wipe(SWEEP_MS / 1000, PASSES);
    const progress = { p: 0 };
    const trail = scene.time.addEvent({
      delay: 140,
      loop: true,
      callback: () => {
        const bubble = scene.add.image(sponge.x + Phaser.Math.Between(-8, 8) * PX, sponge.y + Phaser.Math.Between(-3, 5) * PX, 'bubble_s').setDepth(22);
        scene.tweens.add({ targets: bubble, y: bubble.y - 10 * PX, alpha: 0, duration: 700, onComplete: () => bubble.destroy() });
      },
    });
    scene.tweens.add({
      targets: progress,
      p: 1,
      duration: SWEEP_MS,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const p = progress.p;
        const lane = (p * PASSES) % 1;
        const across = PASSES % 2 === 0 ? (Math.floor(p * PASSES) % 2 ? 1 - lane : lane) : lane;
        const x = g.x + 8 + across * (g.w - 16);
        const y = g.y + 10 + p * (g.h - 22);
        sponge.setPosition(Math.round(x) * PX, Math.round(y) * PX);
        this.shown = start + (1 - start) * p;
        this.apply();
      },
      onComplete: () => {
        trail.remove();
        scene.tweens.add({ targets: sponge, alpha: 0, duration: 300, onComplete: () => sponge.destroy() });
        this.state.cleanTank(this.tankId);
        audio?.chime();
        this.cleaning = false;
      },
    });
  }
}
