import { makeTexture } from './pixel.js';
import { PALETTE } from './palette.js';
import { SWAY_FRAMES } from '../data/decor.js';

function drawLily(p, w, h, ph) {
  const cx = w / 2;
  const base = h - 1;
  const stems = [{ dx: -8, len: h - 14, flower: false }, { dx: 8, len: h - 8, flower: true }];
  stems.forEach((s, idx) => {
    const sway = 2.5 * Math.sin(ph + idx * 1.3);
    let tx = cx;
    let ty = base;
    for (let i = 0; i <= s.len; i++) {
      const t = i / s.len;
      tx = Math.round(cx + s.dx * t + sway * t * t);
      ty = base - i;
      p.rect(tx, ty, 1, 1, i % 7 === 0 ? '#3a7a4a' : '#4a8f5a');
    }
    p.rect(tx - 7, ty, 15, 2, '#4f9a5a');
    p.rect(tx - 6, ty - 1, 13, 1, '#6fb86f');
    p.rect(tx - 8, ty + 1, 1, 1, '#3a7a4a');
    p.rect(tx + 8, ty + 1, 1, 1, '#3a7a4a');
    p.clear(tx + 2, ty, 1, 2);
    if (s.flower) {
      p.rect(tx - 2, ty - 3, 5, 2, '#f4b4d0');
      p.rect(tx - 1, ty - 5, 3, 2, '#f8c8e0');
      p.rect(tx, ty - 2, 1, 1, '#f0d060');
    }
  });
  for (let k = -4; k <= 4; k += 2) p.rect(cx + k, base - 3 + (Math.abs(k) % 3), 1, 3, '#3a7a4a');
}

function bamboo(scene) {
  makeTexture(scene, 'decor_bamboo', 24, 84, (p) => {
    const cx = 12;
    const base = 83;
    for (const [dx, h] of [[-6, 60], [0, 82], [6, 70]]) {
      const x = cx + dx;
      for (let i = 0; i <= h; i++) {
        const y = base - i;
        p.rect(x - 1, y, 1, 1, '#3d6a30');
        p.rect(x, y, 1, 1, '#6a9a48');
        p.rect(x + 1, y, 1, 1, '#9cc874');
        if (i > 0 && i % 14 === 0) p.rect(x - 2, y, 5, 1, '#2d5226');
      }
      for (let i = 28; i <= h; i += 14) {
        for (const s of [-1, 1]) {
          for (let k = 1; k <= 6; k++) p.rect(x + s * (k + 1), base - i - Math.floor(k * 0.5) - 1, 1, 1, k % 2 ? '#5a8a42' : '#7fae5a');
        }
      }
      p.rect(x - 1, base - h - 1, 3, 1, '#9cc874');
    }
  });
}

function lantern(scene) {
  makeTexture(scene, 'decor_lantern', 28, 42, (p) => {
    const C = PALETTE.rock;
    const box = (x, y, w, h) => {
      p.rect(x - 1, y - 1, w + 2, h + 2, C.outline);
      p.rect(x, y, w, h, C.mid);
      p.rect(x, y, w, 1, C.light);
      p.rect(x, y + h - 1, w, 1, C.dark);
    };
    box(7, 36, 14, 5);
    box(11, 26, 6, 10);
    box(5, 23, 18, 3);
    box(8, 14, 12, 9);
    p.rect(11, 16, 6, 5, '#2a2430');
    p.rect(12, 17, 4, 3, '#f0c060');
    p.rect(12, 17, 4, 1, '#ffe49a');
    for (let i = 0; i < 5; i++) {
      const w = 20 - i * 3;
      const x0 = Math.round(14 - w / 2);
      const y = 13 - i;
      p.rect(x0 - 1, y, 1, 1, C.outline);
      p.rect(x0 + w, y, 1, 1, C.outline);
      p.rect(x0, y, w, 1, i === 4 ? C.light : C.mid);
    }
    box(12, 6, 4, 3);
    p.rect(13, 3, 2, 3, C.mid);
    p.rect(13, 2, 2, 1, C.outline);
    p.rect(6, 22, 3, 1, C.moss);
    p.rect(15, 22, 4, 1, C.moss);
    p.rect(10, 11, 2, 1, C.moss);
  });
}

export function buildColdDecorTextures(scene) {
  bamboo(scene);
  lantern(scene);
  for (let f = 0; f < SWAY_FRAMES; f++) {
    const ph = (f * Math.PI * 2) / SWAY_FRAMES;
    makeTexture(scene, `decor_lily_${f}`, 36, 130, (p) => drawLily(p, 36, 130, ph));
  }
}
