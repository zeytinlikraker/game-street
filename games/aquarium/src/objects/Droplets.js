import { PX, makeTexture } from '../art/pixel.js';
import { TANK } from '../art/layout.js';

const MIN_WAIT = 14000;
const MAX_WAIT = 38000;

export default class Droplets {
  constructor(scene) {
    this.scene = scene;
    if (!scene.textures.exists('droplet')) {
      makeTexture(scene, 'droplet', 2, 3, (p) => {
        p.rect(0, 0, 2, 3, 'rgba(210, 238, 248, 0.55)');
        p.rect(0, 0, 1, 1, 'rgba(255, 255, 255, 0.8)');
      });
    }
    this.timer = scene.time.addEvent({ delay: this.nextDelay(), callback: () => this.spawn() });
  }

  nextDelay() {
    return MIN_WAIT + Math.random() * (MAX_WAIT - MIN_WAIT);
  }

  spawn() {
    const g = TANK.glass;
    const x = g.x + 8 + Math.random() * (g.w - 16);
    const startY = g.y + 4 + Math.random() * 20;
    const drop = this.scene.add.image(Math.round(x) * PX, startY * PX, 'droplet').setDepth(21).setAlpha(0);
    const travel = 30 + Math.random() * 60;
    this.scene.tweens.add({ targets: drop, alpha: 1, duration: 600 });
    this.scene.tweens.add({
      targets: drop,
      y: (startY + travel) * PX,
      duration: 9000 + Math.random() * 7000,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.scene.tweens.add({ targets: drop, alpha: 0, duration: 700, onComplete: () => drop.destroy() });
      },
    });
    this.timer = this.scene.time.addEvent({ delay: this.nextDelay(), callback: () => this.spawn() });
  }
}
