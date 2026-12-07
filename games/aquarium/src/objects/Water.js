import { PX } from '../art/pixel.js';
import { TANK } from '../art/layout.js';
import { flipbook } from './flipbook.js';

export default class Water {
  constructor(scene, tank) {
    const w = TANK.water;
    scene.add.image(w.x * PX, w.y * PX, `water_${tank.id}`).setOrigin(0).setDepth(2);
    scene.add.image(w.x * PX, TANK.sandTop * PX, `sand_${tank.id}`).setOrigin(0).setDepth(6);

    const a = scene.add.image(w.x * PX, w.y * PX, `rays_${tank.id}_a`).setOrigin(0).setDepth(13).setAlpha(0.2);
    const b = scene.add.image(w.x * PX, w.y * PX, `rays_${tank.id}_b`).setOrigin(0).setDepth(13).setAlpha(1);
    scene.tweens.add({ targets: a, alpha: 1, duration: 6500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: b, alpha: 0.2, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const surface = scene.add
      .image(w.x * PX, (TANK.surfaceY - 2) * PX, `surface_${tank.id}_0`)
      .setOrigin(0)
      .setDepth(13);
    flipbook(scene, surface, [0, 1, 2].map((i) => [`surface_${tank.id}_${i}`, 600]));
  }
}
