import { PALETTE as C, toNumber } from '../art/palette.js';
import { PX } from '../art/pixel.js';
import { TEAPOT } from '../art/stove.js';

const STOVE = { x: 130, y: 175 };
const HOME = { x: 130 + TEAPOT.spout.x, y: STOVE.y - 27 + TEAPOT.spout.y };
const SPOUT_ORIGIN = { x: (TEAPOT.spout.x + 0.5) / TEAPOT.w, y: (TEAPOT.spout.y + 0.5) / TEAPOT.h };

export default class Stove {
  constructor(scene) {
    this.scene = scene;
    this.atHome = true;

    const glow = scene.add.ellipse(150 * PX, STOVE.y * PX, 90, 28, toNumber(C.flameOuter), 0.12).setDepth(29);
    scene.tweens.add({ targets: glow, alpha: 0.55, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    scene.add.image(STOVE.x * PX, STOVE.y * PX, 'stove').setOrigin(0).setDepth(30);
    const flame = scene.add.image(141 * PX, STOVE.y * PX, 'flame_0').setOrigin(0).setDepth(30);

    this.kettle = scene.add.image(HOME.x * PX, HOME.y * PX, 'teapot')
      .setOrigin(SPOUT_ORIGIN.x, SPOUT_ORIGIN.y)
      .setDepth(31);

    let frame = 0;
    scene.time.addEvent({
      delay: 280,
      loop: true,
      callback: () => flame.setTexture(`flame_${(frame = 1 - frame)}`),
    });
    scene.time.addEvent({ delay: 900, loop: true, callback: () => this.steam() });
  }

  flyTo(target, angle, onArrive) {
    this.atHome = false;
    this.move({ x: target.x * PX, y: target.y * PX, angle }, onArrive);
    this.kettle.setDepth(42);
  }

  goHome() {
    if (this.atHome) return;
    this.move({ x: HOME.x * PX, y: HOME.y * PX, angle: 0 }, () => {
      this.atHome = true;
      this.kettle.setDepth(31);
    });
  }

  move(to, onComplete) {
    this.tween?.stop();
    this.tween = this.scene.tweens.add({
      targets: this.kettle,
      ...to,
      duration: 380,
      ease: 'Sine.inOut',
      onComplete,
    });
  }

  steam() {
    if (!this.atHome) return;
    const puff = this.scene.add.image((HOME.x + 1) * PX, (HOME.y - 2) * PX, 'dot').setDepth(32).setAlpha(0.5);
    this.scene.tweens.add({
      targets: puff,
      x: puff.x + Phaser.Math.Between(-12, 2),
      y: puff.y - Phaser.Math.Between(24, 34),
      alpha: 0,
      duration: 2600,
      onComplete: () => puff.destroy(),
    });
  }
}
