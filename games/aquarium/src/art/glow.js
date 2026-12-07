import { makeTexture } from './pixel.js';

const SIZE = 44;

export function buildGlowTextures(scene) {
  for (const [key, rgb] of [['glow_cyan', '90, 220, 255'], ['glow_violet', '170, 120, 255'], ['glow_warm', '255, 214, 120']]) {
    makeTexture(scene, key, SIZE, SIZE, (p) => {
      const c = (SIZE - 1) / 2;
      for (let y = 0; y < SIZE; y++) {
        for (let x = 0; x < SIZE; x++) {
          const d = Math.hypot(x - c, y - c) / c;
          const a = Math.pow(Math.max(0, 1 - d), 2) * 0.5;
          if (a > 0.02) p.rect(x, y, 1, 1, `rgba(${rgb}, ${a.toFixed(3)})`);
        }
      }
    });
  }
}
