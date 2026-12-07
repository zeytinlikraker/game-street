import { PX } from '../art/pixel.js';

const MAX = 24;

export default class Bubbles {
  constructor(scene, { source, top }) {
    this.scene = scene;
    this.source = source;
    this.top = top;
    this.active = [];
    this.wait = 600;
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
  }

  spawn() {
    const origin = this.source();
    if (!origin || this.active.length >= MAX) return;
    const roll = Math.random();
    const key = roll < 0.45 ? 'bubble_xs' : roll < 0.85 ? 'bubble_s' : 'bubble_m';
    const image = this.scene.add.image(0, 0, key).setDepth(11);
    this.scene.registry.get('audio')?.bubble();
    this.active.push({
      image,
      x0: origin.x + Phaser.Math.Between(-1, 1),
      y: origin.y,
      vy: Phaser.Math.FloatBetween(14, 22),
      phase: Math.random() * Math.PI * 2,
      amp: Phaser.Math.FloatBetween(0.8, 2),
    });
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.wait -= delta;
    if (this.wait <= 0) {
      this.spawn();
      this.wait = Math.random() < 0.25 ? Phaser.Math.Between(120, 260) : Phaser.Math.Between(400, 1200);
    }
    this.active = this.active.filter((b) => {
      b.y -= b.vy * dt;
      b.vy += 3 * dt;
      if (b.y <= this.top + 1) {
        b.image.destroy();
        return false;
      }
      b.image.setPosition(Math.round(b.x0 + Math.sin(b.phase + b.y * 0.15) * b.amp) * PX, Math.round(b.y) * PX);
      return true;
    });
  }
}
