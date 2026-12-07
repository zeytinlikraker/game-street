import { PX } from '../art/pixel.js';
import { PETSHOP } from '../art/facades/petshop.js';
import { FISH_KINDS } from '../art/effects.js';
import { stepSwim, bobOffset } from '../systems/swim.js';

const FISH_WIDTH = 8;
const FISH_HEIGHT = 5;
const SCHOOL = [
  { kind: 0, x: 80, y: 120, vx: 7, amp: 2, freq: 1.6 },
  { kind: 1, x: 92, y: 129, vx: -5, amp: 1.5, freq: 1.2 },
  { kind: 2, x: 86, y: 114, vx: 9, amp: 1, freq: 2.1 },
  { kind: 3, x: 76, y: 133, vx: -4, amp: 1.5, freq: 1.4 },
];
const BUBBLE_TIME = 3200;

export default class PetShopLife {
  constructor(scene) {
    const { tank, bubbles } = PETSHOP;
    this.bounds = [tank.x + 1, tank.x + tank.w - FISH_WIDTH - 1];
    this.time = 0;
    this.fish = SCHOOL.map((f, i) => ({
      ...f,
      phase: i * 1.7,
      sprite: scene.add.image(f.x * PX, f.y * PX, FISH_KINDS[f.kind].key).setOrigin(0).setDepth(6),
    }));

    this.bubbles = bubbles.map((bx, i) => {
      const bubble = scene.add.image(bx * PX, (tank.y + tank.h - 2) * PX, 'bubble').setDepth(6).setAlpha(0);
      scene.tweens.add({
        targets: bubble,
        y: (tank.y + 3) * PX,
        x: (bx + (i % 2 ? 3 : -3)) * PX,
        alpha: { from: 0.7, to: 0 },
        duration: BUBBLE_TIME,
        delay: i * (BUBBLE_TIME / bubbles.length),
        repeat: -1,
      });
      return bubble;
    });
  }

  setDark(dark) {
    const tint = dark > 0.5 ? 0xc0d4e0 : 0xffffff;
    this.fish.forEach((f) => f.sprite.setTint(tint));
  }

  update(dtMs) {
    const dt = dtMs / 1000;
    this.time += dt;
    const { tank } = PETSHOP;
    this.fish.forEach((f) => {
      const next = stepSwim(f, this.bounds[0], this.bounds[1], dt);
      f.x = next.x;
      f.vx = next.vx;
      const y = Math.round(f.y + bobOffset(this.time, f.amp, f.freq, f.phase));
      const clamped = Math.min(tank.y + tank.h - FISH_HEIGHT - 1, Math.max(tank.y + 1, y));
      f.sprite.setPosition(Math.round(f.x) * PX, clamped * PX);
      f.sprite.setFlipX(f.vx < 0);
    });
  }
}
