import { makeTexture, ellipsePixels, drawMap } from './pixel.js';
import { rng } from './random.js';
import { SPECIES_IDS } from '../data/species.js';
import { FISH_ART } from './fishArt.js';
import { jellyLayout, paintJelly } from './jelly.js';

export const FISH_FRAMES = 3;
export const FISH_STAGES = ['fry', 'juvenile', 'adult'];
const STAGE_SCALE = { fry: 0.4, juvenile: 0.7, adult: 1 };
const HUMP = { fry: 0, juvenile: 0.45, adult: 1 };
const MARGIN = 2;

export const fishKey = (species, stage, frame) => `fish_${species}_${stage}_${frame}`;

function finHeight(fin, scale) {
  return fin ? Math.max(1, Math.round(fin.h * scale)) : 0;
}

function layout(art, stage) {
  const scale = STAGE_SCALE[stage];
  const bl = Math.max(4, Math.round(art.body.l * scale));
  const bh = Math.max(2, Math.round(art.body.h * scale));
  const tl = Math.max(2, Math.round(art.tail.l * scale));
  const th = Math.max(2, Math.round(art.tail.h * scale));
  let hr = art.hump ? Math.round(art.hump * HUMP[stage]) : 0;
  if (hr < 2) hr = 0;
  const dTop = finHeight(art.dorsal, scale);
  const dBot = finHeight(art.anal, scale);
  const up = Math.max(Math.ceil(bh / 2) + dTop + hr, Math.ceil(th / 2) + 3);
  const down = Math.max(Math.ceil(bh / 2) + dBot + 7, Math.ceil(th / 2) + 3);
  const cy = MARGIN + up;
  const ax = MARGIN + tl;
  return { scale, bl, bh, tl, th, hr, cy, ax, cx: ax + bl / 2 - 0.5, w: ax + bl + MARGIN, h: cy + down + MARGIN };
}

function finShape(shape, u) {
  if (shape === 'back') return 0.35 + 0.65 * u;
  if (shape === 'round') return Math.sin(Math.PI * (0.15 + 0.7 * u));
  if (shape === 'flow') return 0.5 + 0.5 * Math.cos(u * Math.PI * 0.9);
  return Math.max(0.2, u < 0.75 ? u / 0.75 : (1 - u) / 0.25);
}

function paint(p, art, stage, frame, L, seed) {
  const { scale, bl, bh, tl, th, hr, cy, ax, cx, w, h } = L;
  const rand = rng(seed);
  const drawn = new Set();
  const put = (x, y, color) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    drawn.add(`${x},${y}`);
    p.rect(x, y, 1, 1, color);
  };
  const has = (x, y) => drawn.has(`${Math.round(x)},${Math.round(y)}`);

  const body = new Map();
  ellipsePixels(cx, cy, bl / 2, bh / 2, art.flatBelly ? Math.round(cy + bh * 0.18) : Infinity, body);
  if (hr > 0) ellipsePixels(cx + bl * 0.24, cy - bh * 0.5, hr + 1, hr, Infinity, body);
  const minY = {};
  const maxY = {};
  for (const [x, y] of body.values()) {
    minY[x] = Math.min(minY[x] ?? y, y);
    maxY[x] = Math.max(maxY[x] ?? y, y);
  }

  const swing = [-1, 0, 1][frame] * (scale >= 0.9 ? 2 : 1);
  const tail = art.tail;
  for (let k = 0; k < tl; k++) {
    const x = ax - 1 - k;
    const t = (k + 1) / tl;
    let half = (th / 2) * (tail.type === 'fork' ? 0.25 + 0.75 * t : tail.type === 'fan' ? 0.3 + 0.7 * Math.sqrt(t) : 0.35 + 0.65 * t);
    if (k === tl - 1 && tail.type !== 'fork') half *= 0.8;
    const shift = Math.round(swing * t);
    const top = Math.round(cy - half + shift);
    const bottom = Math.max(top, Math.round(cy + half + shift));
    for (let y = top; y <= bottom; y++) {
      if (tail.type === 'fork' && t > 0.6 && Math.abs(y - (cy + shift)) < ((t - 0.6) / 0.4) * half * 0.55) continue;
      if (tail.type === 'flow' && t > 0.55 && (x + y) % 5 === 0) continue;
      let color = tail.color;
      if ((y === top || y === bottom) && scale >= 0.6) color = tail.edge;
      else if (tail.accent && (x + y) % 3 === 0) color = tail.accent;
      put(x, y, color);
    }
  }

  const fin = (spec, kind) => {
    const height = finHeight(spec, scale);
    if (!height) return;
    const x0 = ax + spec.u0 * bl;
    const x1 = ax + spec.u1 * bl;
    for (let x = Math.round(x0); x <= Math.round(x1); x++) {
      const edgeY = kind === 'top' ? minY[x] : maxY[x];
      if (edgeY === undefined) continue;
      const u = (x - x0) / Math.max(1, x1 - x0);
      const hh = Math.max(1, Math.round(height * finShape(spec.shape, u)));
      for (let j = 1; j <= hh; j++) put(x, kind === 'top' ? edgeY - j : edgeY + j, j === hh && scale >= 0.6 ? spec.edge : spec.color);
    }
  };
  fin(art.dorsal, 'top');
  fin(art.anal, 'bottom');

  if (scale >= 0.6) {
    for (const [x, y] of body.values()) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!body.has(`${x + dx},${y + dy}`)) put(x + dx, y + dy, art.colors.outline);
      }
    }
  }
  const top = cy - bh / 2;
  for (const [x, y] of body.values()) {
    const ry = (y - top) / bh;
    const { back, base, belly } = art.colors;
    let color = belly;
    if (ry < 0.3) color = back;
    else if (ry < 0.45) color = (x + y) % 2 ? back : base;
    else if (ry < 0.62) color = base;
    else if (ry < 0.75) color = (x + y) % 2 ? base : belly;
    put(x, y, color);
  }

  art.pattern?.({ put, has, body, cx, cy, bl, bh, ax, h, scale, rand, hr, minY, maxY });

  const ex = Math.round(cx + bl * (art.eye.x ?? 0.3));
  const ey = Math.round(cy - bh * 0.12);
  if (art.eye.size === 2 && scale >= 0.6) {
    put(ex - 1, ey - 1, '#f4f1e6');
    put(ex, ey - 1, '#f4f1e6');
    put(ex - 1, ey, '#f4f1e6');
    put(ex, ey, '#16121a');
  } else {
    put(ex, ey, scale >= 0.6 && art.eye.color ? art.eye.color : '#16121a');
  }
}

export function buildFishTextures(scene) {
  SPECIES_IDS.forEach((id, index) => {
    const art = FISH_ART[id];
    for (const stage of FISH_STAGES) {
      if (art.jelly) {
        const J = jellyLayout(stage);
        for (let f = 0; f < FISH_FRAMES; f++) makeTexture(scene, fishKey(id, stage, f), J.w, J.h, (p) => paintJelly(p, stage, f, J));
        continue;
      }
      const L = layout(art, stage);
      for (let f = 0; f < FISH_FRAMES; f++) {
        makeTexture(scene, fishKey(id, stage, f), L.w, L.h, (p) => paint(p, art, stage, f, L, 100 + index));
      }
    }
  });
  const c = { o: 'rgba(245, 226, 200, 0.95)', s: 'rgba(205, 170, 140, 0.9)' };
  makeTexture(scene, 'egg', 6, 4, (p) => drawMap(p, ['.oo.o.', 'oos.os', '.so.s.', '..s...'], c));
}
