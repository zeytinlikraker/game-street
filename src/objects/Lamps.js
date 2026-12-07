import { PX } from '../art/pixel.js';
import { LAMP_XS, glowAmount } from '../systems/lamps.js';

const TOP = 126;

export default class Lamps {
  constructor(scene) {
    this.items = LAMP_XS.map((x) => ({
      pole: scene.add.image((x - 4) * PX, TOP * PX, 'lamp-off').setOrigin(0).setDepth(7),
      glow: scene.add.image((x + 1) * PX, (TOP + 4) * PX, 'glow').setDepth(8).setAlpha(0),
      pool: scene.add.image((x + 1) * PX, 174 * PX, 'pool').setDepth(6).setAlpha(0),
    }));
  }

  setLight(dark, raining) {
    const amount = glowAmount(dark, raining);
    this.items.forEach(({ pole, glow, pool }) => {
      pole.setTexture(amount > 0.5 ? 'lamp-on' : 'lamp-off');
      glow.setAlpha(amount);
      pool.setAlpha(amount * 0.9);
    });
  }
}
