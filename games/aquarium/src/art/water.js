import { makeTexture } from './pixel.js';
import { TANK } from './layout.js';
import { TANKS } from '../data/tanks.js';
import { mix } from './color.js';
import { rng } from './random.js';

function buildWater(scene, tank) {
  const { w, h } = TANK.water;
  const bands = 12;
  const bandH = Math.ceil(h / bands);
  makeTexture(scene, `water_${tank.id}`, w, h, (p) => {
    for (let b = 0; b < bands; b++) {
      const color = mix(tank.water.top, tank.water.bottom, b / (bands - 1));
      p.rect(0, b * bandH, w, bandH, color);
      if (b < bands - 1) {
        p.dither(0, (b + 1) * bandH - 2, w, 2, mix(tank.water.top, tank.water.bottom, (b + 1) / (bands - 1)));
      }
    }
    p.dither(0, 0, 4, h, 'rgba(0, 0, 0, 0.16)');
    p.dither(w - 4, 0, 4, h, 'rgba(0, 0, 0, 0.16)');
    const r = rng(7);
    for (let i = 0; i < 46; i++) p.rect(Math.floor(r() * w), Math.floor(r() * (h - 20)), 1, 1, 'rgba(255, 255, 255, 0.12)');
  });
}

function buildSand(scene, tank) {
  const w = TANK.water.w;
  const h = TANK.sandHeight;
  const { light, mid, dark } = tank.sand;
  const topAt = (x) => Math.max(0, Math.min(4, Math.round(2 + Math.sin(x / 9) * 1.2 + Math.sin(x / 3.7) * 0.6)));
  makeTexture(scene, `sand_${tank.id}`, w, h, (p) => {
    for (let x = 0; x < w; x++) {
      const top = topAt(x);
      for (let y = top; y < h; y++) {
        const d = y - top;
        let c = dark;
        if (d === 0) c = light;
        else if (d < 8) c = mid;
        else if (d < 10) c = (x + y) % 2 ? mid : dark;
        p.rect(x, y, 1, 1, c);
      }
    }
    const r = rng(11);
    for (let i = 0; i < 130; i++) {
      const x = Math.floor(r() * w);
      const y = topAt(x) + Math.floor(r() * (h - topAt(x)));
      p.rect(x, y, 1, 1, r() > 0.5 ? 'rgba(255, 245, 210, 0.35)' : 'rgba(60, 45, 25, 0.3)');
    }
    const pebbles = ['#8a8a8e', '#a49a8a', '#6f6a68', '#b8a98c'];
    for (let i = 0; i < 16; i++) {
      const x = 2 + Math.floor(r() * (w - 6));
      const y = topAt(x) + 3 + Math.floor(r() * 9);
      const c = pebbles[Math.floor(r() * pebbles.length)];
      const pw = 2 + Math.floor(r() * 2);
      p.rect(x, y, pw, 2, c);
      p.rect(x, y + 1, pw, 1, 'rgba(0, 0, 0, 0.25)');
    }
  });
}

function buildRays(scene, tank) {
  const { w, h } = TANK.water;
  const sets = { a: [[18, 9], [62, 5], [116, 10]], b: [[40, 6], [88, 9], [140, 5]] };
  const { color, alpha } = tank.rays;
  for (const [name, rays] of Object.entries(sets)) {
    makeTexture(scene, `rays_${tank.id}_${name}`, w, h, (p) => {
      for (const [x0, rw] of rays) {
        for (let y = 0; y < h - 6; y++) {
          const width = Math.max(1, rw - Math.floor(y / 28));
          const a = alpha * (1 - y / h);
          p.rect(x0 + Math.floor(y * 0.4), y, width, 1, `rgba(${color}, ${a.toFixed(3)})`);
        }
      }
    });
  }
}

function buildSurface(scene, tank) {
  const w = TANK.water.w;
  [0, 7, 14].forEach((phase, i) => {
    makeTexture(scene, `surface_${tank.id}_${i}`, w, 4, (p) => {
      for (let x = 0; x < w; x++) {
        const y = Math.round(1 + Math.sin((x + phase) / 5) * 0.9);
        p.rect(x, y, 1, 1, 'rgba(225, 248, 252, 0.6)');
        p.rect(x, y + 1, 1, 1, 'rgba(255, 255, 255, 0.16)');
      }
    });
  });
}

export function buildWaterTextures(scene) {
  for (const tank of Object.values(TANKS)) {
    buildWater(scene, tank);
    buildSand(scene, tank);
    buildRays(scene, tank);
    buildSurface(scene, tank);
  }
}
