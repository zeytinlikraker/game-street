import { PX } from '../art/pixel.js';
import { TEAHOUSE } from '../art/facades/teahouse.js';

const PUFFS = 3;
const PUFF_TIME = 2400;
const STEAM_TIME = 1400;

export default class TeaHouseLife {
  constructor(scene) {
    this.puffs = [];
    const { chimney, kettle } = TEAHOUSE;

    for (let i = 0; i < PUFFS; i++) {
      const puff = scene.add.image(chimney.x * PX, chimney.y * PX, 'puff').setDepth(6).setAlpha(0);
      scene.tweens.add({
        targets: puff,
        y: (chimney.y - 16) * PX,
        x: (chimney.x + 4) * PX,
        alpha: { from: 0.7, to: 0 },
        scale: { from: 1, to: 1.8 },
        duration: PUFF_TIME,
        delay: (i * PUFF_TIME) / PUFFS,
        repeat: -1,
      });
      this.puffs.push(puff);
    }

    this.steam = [0, 1].map((i) => {
      const wisp = scene.add.image((kettle.x + i * 3) * PX, kettle.y * PX, 'steam').setDepth(6).setAlpha(0);
      scene.tweens.add({
        targets: wisp,
        y: (kettle.y - 7) * PX,
        alpha: { from: 0.6, to: 0 },
        duration: STEAM_TIME,
        delay: i * (STEAM_TIME / 2),
        repeat: -1,
      });
      return wisp;
    });
  }

  setDark(dark) {
    const tint = dark > 0.5 ? 0xaab0c4 : 0xe2e5ee;
    this.puffs.forEach((puff) => puff.setTint(tint));
  }
}
