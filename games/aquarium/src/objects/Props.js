import { PX } from '../art/pixel.js';
import { flipbook } from './flipbook.js';

const PLANT = { x: 124, y: 5 };
const CANDLE = { x: 144, y: 6 };
const GLOW = { day: 0.12, morning: 0.2, evening: 0.38, night: 0.5 };

export default class Props {
  constructor(scene, lighting) {
    this.lighting = lighting;
    const plant = scene.add.image(PLANT.x * PX, PLANT.y * PX, 'plant_pot_0').setOrigin(0).setDepth(3);
    flipbook(scene, plant, [['plant_pot_1', 2300], ['plant_pot_0', 2600]]);

    const candle = scene.add.image(CANDLE.x * PX, CANDLE.y * PX, 'candle_0').setOrigin(0).setDepth(3);
    flipbook(scene, candle, [['candle_1', 160], ['candle_0', 120], ['candle_1', 210], ['candle_0', 140], ['candle_0', 90]]);

    this.glow = scene.add
      .image((CANDLE.x + 2.5) * PX, (CANDLE.y + 2) * PX, 'glow_warm')
      .setScale(0.55)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(4);
    scene.tweens.add({ targets: this.glow, scale: 0.62, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.time.addEvent({ delay: 1000, loop: true, callback: () => this.glow.setAlpha(GLOW[this.lighting.period]) });
    this.glow.setAlpha(GLOW[lighting.period]);
  }
}
