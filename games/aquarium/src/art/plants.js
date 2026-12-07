import { makeTexture } from './pixel.js';
import { PALETTE } from './palette.js';

export const PLANT_FRAMES = 4;
const G = PALETTE.green;

export function blade(p, { x, base, h, lean, sway, widthAt, mid, dark, light }) {
  for (let i = 0; i <= h; i++) {
    const t = i / h;
    const cx = Math.round(x + lean * t + sway * t * t);
    const w = Math.max(1, Math.round(widthAt(t)));
    const left = cx - Math.floor(w / 2);
    p.rect(left, base - i, w, 1, mid);
    if (w >= 2) {
      p.rect(left, base - i, 1, 1, dark);
      p.rect(left + w - 1, base - i, 1, 1, light);
    }
  }
}

function drawGrass(p, w, h, ph) {
  const blades = [
    [-13, 34, -4], [-9, 46, -2], [-5, 56, -1], [-1, 40, 2],
    [3, 52, 3], [7, 38, 5], [11, 48, 4], [14, 30, 6],
  ];
  blades.forEach(([dx, bh, lean], i) => {
    blade(p, {
      x: w / 2 + dx,
      base: h - 1,
      h: bh,
      lean,
      sway: 3 * Math.sin(ph + i * 0.7),
      widthAt: (t) => (t < 0.25 ? 2 : 1),
      mid: i % 2 ? G.mid : G.dark,
      dark: G.dark,
      light: G.light,
    });
  });
}

function drawBush(p, w, h, ph) {
  const stems = [[-9, 36, -3], [0, 52, 1], [9, 40, 4]];
  stems.forEach(([dx, sh, lean], si) => {
    const sway = 2.5 * Math.sin(ph + si * 1.1);
    const at = (i) => Math.round(w / 2 + dx + lean * (i / sh) + sway * (i / sh) ** 2);
    for (let i = 0; i <= sh; i++) p.rect(at(i), h - 1 - i, 1, 1, G.dark);
    for (let i = 6; i <= sh; i += 3) {
      const t = i / sh;
      const len = Math.round(7 - 3 * t);
      for (const s of [-1, 1]) {
        for (let k = 1; k <= len; k++) {
          p.rect(at(i) + s * k, h - 1 - i - Math.floor(k / 2.5), 1, 1, (i / 3 + k) % 3 === 0 ? G.light : G.mid);
        }
      }
    }
  });
}

function drawSword(p, w, h, ph) {
  const leaves = [[-4, 36, -16], [-2, 40, -8], [0, 41, 0], [2, 38, 9], [4, 34, 17], [-1, 26, -22], [1, 24, 22]];
  leaves.forEach(([dx, lh, lean], i) => {
    blade(p, {
      x: w / 2 + dx,
      base: h - 1,
      h: lh,
      lean,
      sway: 2.5 * Math.sin(ph + i * 0.9),
      widthAt: (t) => 1 + 3 * Math.sin(Math.PI * Math.pow(t, 0.6)),
      mid: G.mid,
      dark: G.dark,
      light: G.light,
    });
  });
}

const PLANTS = {
  grass: { w: 36, h: 60, draw: drawGrass },
  bush: { w: 44, h: 54, draw: drawBush },
  sword: { w: 52, h: 44, draw: drawSword },
};

export function buildPlantTextures(scene) {
  for (const [name, def] of Object.entries(PLANTS)) {
    for (let f = 0; f < PLANT_FRAMES; f++) {
      makeTexture(scene, `plant_${name}_${f}`, def.w, def.h, (p) => def.draw(p, def.w, def.h, (f * Math.PI * 2) / PLANT_FRAMES));
    }
  }
}

export const PLANT_TYPES = Object.keys(PLANTS);
