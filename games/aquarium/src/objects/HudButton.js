import { PX } from '../art/pixel.js';

export const BUTTON = { w: 29, h: 22 };

export default class HudButton {
  constructor(scene, { icon, label, x, y, onClick }) {
    this.image = scene.add
      .image(x * PX, y * PX, 'btn')
      .setOrigin(0)
      .setDepth(30)
      .setAlpha(0.85)
      .setInteractive({ useHandCursor: true });
    this.icon = scene.add.image((x + 8.5) * PX, (y + 3) * PX, icon).setOrigin(0).setDepth(31);
    this.label = scene.add
      .text((x + BUTTON.w / 2) * PX, (y + 14.5) * PX, label, { fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '9px', color: '#c9b8a0' })
      .setOrigin(0.5, 0)
      .setDepth(31);
    this.active = false;
    this.image.on('pointerover', () => this.image.setAlpha(1));
    this.image.on('pointerout', () => this.image.setAlpha(this.active ? 1 : 0.85));
    this.image.on('pointerdown', () => {
      scene.registry.get('audio')?.click();
      onClick();
    });
  }

  setActive(active) {
    this.active = active;
    this.image.setAlpha(active ? 1 : 0.85);
    if (active) this.image.setTint(0xffe9a0);
    else this.image.clearTint();
  }
}
