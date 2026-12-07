import { PX } from '../art/pixel.js';
import { SLOTS, ROW_Y } from '../data/decor.js';

export default class SlotMarkers {
  constructor(scene, onPick) {
    this.items = SLOTS.map((slot, i) => {
      const y = ROW_Y[slot.row];
      const marker = scene.add.image(slot.x * PX, (y - 1) * PX, 'slot_marker').setDepth(25).setVisible(false).setAlpha(0.6);
      scene.tweens.add({ targets: marker, alpha: 1, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 120 });
      const zone = scene.add.zone((slot.x - 12) * PX, (y - 34) * PX, 24 * PX, 40 * PX).setOrigin(0).setDepth(25);
      zone.on('pointerdown', () => onPick(i));
      zone.on('pointerover', () => marker.setScale(1.15));
      zone.on('pointerout', () => marker.setScale(1));
      return { marker, zone };
    });
  }

  setVisible(visible) {
    for (const { marker, zone } of this.items) {
      marker.setVisible(visible);
      if (visible) zone.setInteractive({ useHandCursor: true });
      else zone.disableInteractive();
    }
  }
}
