import { PX } from '../art/pixel.js';
import { TANK } from '../art/layout.js';

const COUNT = 14;

export default class Motes {
  constructor(scene) {
    const w = TANK.water;
    this.motes = Array.from({ length: COUNT }, () => {
      const image = scene.add.image(0, 0, 'bubble_xs').setDepth(9).setTint(0xdff6ff);
      return {
        image,
        x: w.x + 4 + Math.random() * (w.w - 8),
        y: w.y + 8 + Math.random() * (TANK.sandTop - w.y - 14),
        vx: (Math.random() - 0.5) * 1.6,
        vy: 0.6 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        top: w.y + 6,
        bottom: TANK.sandTop - 4,
      };
    });
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this));
  }

  update(time, delta) {
    const dt = delta / 1000;
    for (const m of this.motes) {
      m.phase += dt * 0.8;
      m.x += (m.vx + Math.sin(m.phase) * 0.9) * dt;
      m.y += m.vy * dt;
      if (m.y > m.bottom) m.y = m.top;
      if (m.x < TANK.water.x + 3) m.x = TANK.water.x + TANK.water.w - 4;
      if (m.x > TANK.water.x + TANK.water.w - 3) m.x = TANK.water.x + 4;
      m.image.setPosition(Math.round(m.x) * PX, Math.round(m.y) * PX);
      m.image.setAlpha(0.12 + 0.2 * (0.5 + 0.5 * Math.sin(m.phase * 1.7)));
    }
  }
}
