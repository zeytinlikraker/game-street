import { PX } from '../art/pixel.js';

export default class CornerButton {
  constructor(scene, icon, x, y, onClick) {
    this.image = scene.add.image(x * PX, y * PX, icon).setOrigin(0).setDepth(30).setAlpha(0.6).setInteractive({ useHandCursor: true });
    this.image.on('pointerover', () => this.image.setAlpha(1));
    this.image.on('pointerout', () => this.image.setAlpha(0.6));
    this.image.on('pointerdown', () => {
      scene.registry.get('audio')?.click();
      onClick();
    });
  }
}
