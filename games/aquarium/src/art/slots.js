import { makeTexture } from './pixel.js';

export function buildSlotTextures(scene) {
  makeTexture(scene, 'slot_marker', 22, 8, (p) => {
    let n = 0;
    for (let a = 0; a < Math.PI * 2; a += 0.1) {
      if (n++ % 2 === 0) p.rect(Math.round(10.5 + 10 * Math.cos(a)), Math.round(3.5 + 3 * Math.sin(a)), 1, 1, 'rgba(255, 244, 200, 0.95)');
    }
    p.rect(10, 3, 2, 2, 'rgba(255, 244, 200, 0.95)');
  });
}
