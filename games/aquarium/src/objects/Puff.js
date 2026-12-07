import { PX } from '../art/pixel.js';
import { TANK } from '../art/layout.js';

function bubble(scene, x, y, key, dx, dy, duration, delay = 0) {
  const image = scene.add.image(Math.round(x) * PX, Math.round(y) * PX, key).setDepth(11).setAlpha(0);
  scene.tweens.add({
    targets: image,
    x: Math.round(x + dx) * PX,
    y: Math.max(TANK.surfaceY + 2, y + dy) * PX,
    alpha: { from: 0.9, to: 0 },
    delay,
    duration,
    ease: 'Sine.easeOut',
    onStart: () => image.setAlpha(0.9),
    onComplete: () => image.destroy(),
  });
}

export function puff(scene, x, y) {
  for (let i = 0; i < 4; i++) bubble(scene, x, y, i % 2 ? 'bubble_xs' : 'bubble_s', (Math.random() - 0.5) * 8, -8 - Math.random() * 8, 900 + Math.random() * 500, i * 70);
}

export function ring(scene, x, y) {
  const count = 10;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    bubble(scene, x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, 'bubble_xs', Math.cos(a) * 6, Math.sin(a) * 6 - 14, 2400);
  }
}
