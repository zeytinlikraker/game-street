import { PX } from '../art/pixel.js';
import { CATHOUSE } from '../art/facades/cathouse.js';
import { LOT } from '../art/facades/lot.js';

const ZZ_COUNT = 2;
const ZZ_TIME = 3000;
const BLINK_TIME = 700;

export default class CatHouseLife {
  constructor(scene) {
    const { zzz } = CATHOUSE;
    this.zs = [];
    for (let i = 0; i < ZZ_COUNT; i++) {
      const z = scene.add.image(zzz.x * PX, zzz.y * PX, 'zee').setDepth(6).setAlpha(0);
      scene.tweens.add({
        targets: z,
        y: (zzz.y - 12) * PX,
        x: (zzz.x + 5) * PX,
        alpha: { from: 0.9, to: 0 },
        scale: { from: 1, to: 1.6 },
        duration: ZZ_TIME,
        delay: i * (ZZ_TIME / ZZ_COUNT),
        repeat: -1,
      });
      this.zs.push(z);
    }

    const { lamp } = LOT;
    this.lamp = scene.add.rectangle(lamp.x * PX, lamp.y * PX, 2 * PX, 2 * PX, 0xff5a3c).setOrigin(0).setDepth(6);
    scene.tweens.add({ targets: this.lamp, alpha: { from: 1, to: 0.15 }, duration: BLINK_TIME, yoyo: true, repeat: -1 });
  }

  setDark(dark) {
    this.zs.forEach((z) => z.setTint(dark > 0.5 ? 0xe0c8f0 : 0x7a5a8a));
  }
}
