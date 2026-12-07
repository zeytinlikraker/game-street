import { PALETTE as C } from '../art/palette.js';
import { PX } from '../art/pixel.js';

export default class CoinCounter {
  constructor(scene, state) {
    scene.add.image(8 * PX, 10 * PX, 'coin').setDepth(30);
    const text = scene.add.text(14 * PX, 10 * PX, String(state.coins), {
      fontFamily: 'ui-monospace, Consolas, monospace',
      fontSize: '14px',
      color: C.cream,
    }).setOrigin(0, 0.5).setDepth(30);

    state.on('shop', () => text.setText(String(state.coins)));
    state.on('coins', (coins) => {
      text.setText(String(coins));
      const coin = scene.add.image(125 * PX, 100 * PX, 'coin').setDepth(52);
      scene.tweens.add({
        targets: coin,
        x: 8 * PX,
        y: 10 * PX,
        duration: 900,
        ease: 'Sine.inOut',
        onComplete: () => coin.destroy(),
      });
    });
  }
}
