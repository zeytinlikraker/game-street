import { PALETTE as C, toNumber } from '../art/palette.js';
import { PX } from '../art/pixel.js';

export default class Button {
  constructor(scene, { x, y, width, height, label, onClick }) {
    const shadow = scene.add.rectangle(0, PX * 2, width * PX, height * PX, toNumber(C.woodDeep));
    this.face = scene.add.rectangle(0, 0, width * PX, height * PX, toNumber(C.frame))
      .setStrokeStyle(PX, toNumber(C.catLine));
    this.label = scene.add.text(0, 0, label, {
      fontFamily: 'ui-monospace, Consolas, monospace',
      fontSize: '12px',
      color: C.cream,
    }).setOrigin(0.5);
    this.container = scene.add.container(x * PX, y * PX, [shadow, this.face, this.label]).setDepth(30);

    this.face.setInteractive({ useHandCursor: true })
      .on('pointerover', () => this.face.setFillStyle(toNumber(C.frameLight)))
      .on('pointerout', () => this.face.setFillStyle(toNumber(C.frame)))
      .on('pointerdown', () => {
        if (!this.enabled) return;
        scene.tweens.add({ targets: this.container, y: (y + 1) * PX, duration: 70, yoyo: true });
        onClick();
      });
    this.setEnabled(true);
  }

  setLabel(label) {
    this.label.setText(label);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    this.container.setAlpha(enabled ? 1 : 0.45);
  }
}
