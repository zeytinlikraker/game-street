import { makeTexture, ellipsePixels } from './pixel.js';
import { PALETTE } from './palette.js';
import { rng } from './random.js';
import { blade } from './plants.js';
import { paintBlob } from './rocks.js';
import { SWAY_FRAMES } from '../data/decor.js';

function drawGlowPlant(p, w, h, ph) {
  const blades = [[-8, 34, -3], [-4, 50, -1], [0, 40, 1], [4, 54, 3], [8, 36, 4]];
  blades.forEach(([dx, bh, lean], i) => {
    const sway = 3 * Math.sin(ph + i * 0.8);
    blade(p, {
      x: w / 2 + dx,
      base: h - 1,
      h: bh,
      lean,
      sway,
      widthAt: (t) => (t < 0.55 ? 2 : 1),
      mid: '#3a8fd0',
      dark: '#2a5a9a',
      light: '#7fdcff',
    });
    const tx = Math.round(w / 2 + dx + lean + sway);
    p.rect(tx, h - 1 - bh, 1, 2, '#e6ffff');
    p.rect(tx, h - 2 - bh, 1, 1, '#bff4ff');
  });
}

function crystal(scene) {
  makeTexture(scene, 'decor_crystal', 30, 34, (p) => {
    const base = 33;
    for (const [cx, w, h] of [[7, 6, 14], [24, 7, 22], [15, 9, 32]]) {
      for (let i = 0; i < h; i++) {
        const y = base - i;
        const fromTop = h - 1 - i;
        const wi = fromTop < 4 ? Math.max(1, Math.round(1 + (fromTop * (w - 1)) / 4)) : w;
        const x0 = cx - Math.floor(wi / 2);
        const half = Math.ceil(wi / 2);
        p.rect(x0 - 1, y, 1, 1, '#2d2370');
        p.rect(x0 + wi, y, 1, 1, '#2d2370');
        p.rect(x0, y, half, 1, '#5a46c0');
        p.rect(x0 + half, y, wi - half, 1, '#a58cff');
        if (fromTop > 2 && wi >= 3) p.rect(x0 + half, y, 1, 1, '#d9ccff');
      }
      p.rect(cx, base - h, 1, 1, '#2d2370');
    }
  });
}

function lighthouse(scene) {
  makeTexture(scene, 'decor_lighthouse', 24, 54, (p) => {
    const cx = 12;
    const rock = new Map();
    ellipsePixels(12, 49, 10, 4.5, 53, rock);
    paintBlob(p, rock, PALETTE.rock, rng(71), PALETTE.rock.moss);
    for (let y = 20; y <= 46; y++) {
      const w = Math.round(8 + (4 * (y - 20)) / 26);
      const x0 = cx - Math.floor(w / 2);
      const red = Math.floor((y - 20) / 6) % 2 === 0;
      p.rect(x0 - 1, y, 1, 1, '#3a3030');
      p.rect(x0 + w, y, 1, 1, '#3a3030');
      p.rect(x0, y, w, 1, red ? '#c24a4a' : '#e8e4dc');
      p.rect(x0, y, 2, 1, red ? '#8f3030' : '#b8b2a6');
      p.rect(x0 + w - 2, y, 1, 1, red ? '#e07a70' : '#fffaf0');
    }
    p.rect(cx - 8, 18, 16, 2, '#3a3a44');
    p.rect(cx - 8, 17, 16, 1, '#5a5a66');
    p.rect(cx - 4, 10, 8, 7, '#3a3a44');
    p.rect(cx - 3, 11, 6, 5, '#ffe08a');
    p.rect(cx - 1, 11, 2, 5, '#fff6c8');
    for (let i = 0; i < 5; i++) {
      const w = 10 - i * 2;
      p.rect(cx - w / 2, 9 - i, w, 1, i === 0 ? '#8f3030' : '#c24a4a');
    }
    p.rect(cx, 3, 1, 2, '#3a3a44');
  });
}

export function buildNightDecorTextures(scene) {
  crystal(scene);
  lighthouse(scene);
  for (let f = 0; f < SWAY_FRAMES; f++) {
    const ph = (f * Math.PI * 2) / SWAY_FRAMES;
    makeTexture(scene, `decor_glow_plant_${f}`, 30, 58, (p) => drawGlowPlant(p, 30, 58, ph));
  }
}
