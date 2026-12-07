import { PX } from '../art/pixel.js';
import { TANK } from '../art/layout.js';
import { DECOR, SLOTS, ROW_Y, SWAY_FRAMES, decorKey } from '../data/decor.js';
import { flipbook } from './flipbook.js';

const BACK = { rooted: 5, loose: 7 };
const FRONT = 12;

export default class TankDecor {
  constructor(scene, state, tankId) {
    this.scene = scene;
    this.state = state;
    this.tankId = tankId;
    this.placed = SLOTS.map(() => null);
    this.refresh();
    const off = state.on('decor', (e) => e.tankId === tankId && this.refresh());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  }

  refresh() {
    this.state.decorOf(this.tankId).forEach((id, i) => {
      if (this.placed[i]?.id === id) return;
      this.clear(i);
      if (id) this.placed[i] = this.build(id, i);
    });
  }

  clear(i) {
    const entry = this.placed[i];
    if (!entry) return;
    entry.stop?.();
    if (entry.glow) {
      this.scene.tweens.killTweensOf(entry.glow);
      entry.glow.destroy();
    }
    entry.image.destroy();
    this.placed[i] = null;
  }

  build(id, i) {
    const item = DECOR[id];
    const slot = SLOTS[i];
    const image = this.scene.add.image(0, 0, decorKey(id, 0)).setOrigin(0.5, 1);
    const halfW = image.width / PX / 2;
    const x = Math.min(TANK.water.x + TANK.water.w - 1 - halfW, Math.max(TANK.water.x + 1 + halfW, slot.x));
    const y = ROW_Y[slot.row];
    const depth = slot.row === 'front' ? FRONT : item.rooted ? BACK.rooted : BACK.loose;
    image.setPosition(Math.round(x) * PX, y * PX).setDepth(depth);
    const entry = { id, image, x, top: y - image.height / PX };

    if (item.frames > 1) {
      if (i % 2 === 1) image.setFlipX(true);
      const ms = Phaser.Math.Between(850, 1150);
      const frames = Array.from({ length: SWAY_FRAMES }, (_, f) => [decorKey(id, f), ms]);
      entry.stop = flipbook(this.scene, image, frames, Phaser.Math.Between(0, 1500));
    }
    if (item.glow) {
      const glow = this.scene.add
        .image(Math.round(x) * PX, (y + item.glow.dy) * PX, item.glow.tex)
        .setDepth(depth - 0.1)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.55);
      this.scene.tweens.add({
        targets: glow,
        alpha: 1,
        duration: Phaser.Math.Between(2200, 3600),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: Phaser.Math.Between(0, 1500),
      });
      entry.glow = glow;
    }
    return entry;
  }

  airSource() {
    const entry = this.placed.find((e) => e && DECOR[e.id].air);
    return entry ? { x: entry.x, y: entry.top + 2 } : null;
  }
}
