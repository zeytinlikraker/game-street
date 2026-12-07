import { RAIN, newDrop, stepDrop } from '../systems/rain.js';

const SPLASHES = 16;
const FADE_RATE = 1.5;

export default class Rain {
  constructor(scene, rand = Math.random) {
    this.scene = scene;
    this.rand = rand;
    this.level = 0;
    this.target = 0;
    this.drops = Array.from({ length: RAIN.count }, () => {
      const drop = newDrop(rand, true);
      drop.sprite = scene.add.image(drop.x, drop.y, 'drop').setScrollFactor(0).setDepth(50).setVisible(false).setRotation(-RAIN.slant);
      return drop;
    });
    this.splashes = Array.from({ length: SPLASHES }, () => scene.add.image(0, 0, 'splash').setScrollFactor(0).setDepth(49).setAlpha(0));
    this.nextSplash = 0;
  }

  setRaining(on) {
    this.target = on ? 1 : 0;
  }

  splash({ x, y }) {
    const sprite = this.splashes[this.nextSplash];
    this.nextSplash = (this.nextSplash + 1) % SPLASHES;
    this.scene.tweens.killTweensOf(sprite);
    sprite.setPosition(x, y).setScale(1).setAlpha(0.8 * this.level);
    this.scene.tweens.add({ targets: sprite, alpha: 0, scaleX: 1.8, duration: 260 });
  }

  update(dtMs) {
    const dt = dtMs / 1000;
    this.level += (this.target - this.level) * Math.min(1, dt * FADE_RATE);
    const active = this.level > 0.02 || this.target === 1;
    this.drops.forEach((drop) => {
      drop.sprite.setVisible(active);
      if (!active) return;
      const splash = stepDrop(drop, dt, this.rand);
      if (splash && this.level > 0.3) this.splash(splash);
      drop.sprite.setPosition(drop.x, drop.y).setAlpha(0.55 * this.level);
    });
  }
}
