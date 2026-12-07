import { makeTexture, ellipsePixels } from './pixel.js';
import { PALETTE } from './palette.js';
import { rng } from './random.js';
import { paintBlob } from './rocks.js';
import { thickLine } from './shapes.js';
import { SWAY_FRAMES } from '../data/decor.js';

function branchCoral(scene) {
  makeTexture(scene, 'decor_coral_branch', 34, 38, (p) => {
    const px = new Map();
    const seg = (x0, y0, x1, y1, r) => thickLine(px, x0, y0, x1, y1, r);
    seg(17, 36, 17, 24, 2.3);
    seg(17, 24, 10, 14, 1.9);
    seg(17, 24, 17, 10, 1.9);
    seg(17, 24, 25, 14, 1.9);
    seg(10, 14, 6, 6, 1.2);
    seg(10, 14, 12, 5, 1.2);
    seg(25, 14, 28, 6, 1.2);
    seg(25, 14, 21, 6, 1.2);
    seg(17, 10, 15, 3, 1.1);
    seg(17, 10, 20, 4, 1.1);
    paintBlob(p, px, { light: '#f6b09a', mid: '#e0755a', dark: '#a8483c', outline: '#6a2a2a' }, rng(51), '#ffd0b8');
  });
}

function brainCoral(scene) {
  makeTexture(scene, 'decor_coral_brain', 32, 20, (p) => {
    const px = new Map();
    ellipsePixels(16, 17, 14, 9, 19, px);
    ellipsePixels(24, 15, 7, 6, 19, px);
    paintBlob(p, px, { light: '#e8b0b8', mid: '#c9808f', dark: '#9a5468', outline: '#5a2f3c' }, rng(52), null);
    for (let y = 8; y <= 17; y += 3) {
      for (let x = 3; x < 30; x++) {
        const yy = y + Math.round(Math.sin(x * 0.7 + y));
        if (px.has(`${x},${yy}`) && x % 7 !== 0) p.rect(x, yy, 1, 1, '#8a4a5e');
      }
    }
  });
}

function drawFan(p, w, h, ph) {
  const cx = w / 2;
  const pivot = h - 7;
  const R = h - 9;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - cx;
      const dy = pivot - y;
      if (dy <= 0) continue;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dx, dy);
      const limit = R * (1 - 0.1 * Math.abs(ang));
      if (Math.abs(ang) > 1.05 || r > limit || r < 4) continue;
      const m = (((ang * 180) / Math.PI + 90) % 10 + 10) % 10;
      const spoke = Math.min(m, 10 - m) < 0.9;
      const ring = Math.round(r) % 6 === 0;
      const edge = r > limit - 1.5;
      if (!spoke && !ring && !edge) continue;
      const t = r / R;
      p.rect(x + Math.round(2.5 * Math.sin(ph) * t * t), y, 1, 1, edge ? '#e0b0f0' : spoke ? '#9a5bb0' : '#c88ae0');
    }
  }
  for (let y = h - 8; y < h; y++) p.rect(cx - 1, y, 2, 1, '#6a3a80');
}

function drawAnemone(p, w, h, ph) {
  const cx = w / 2;
  const base = h - 1;
  for (let i = 0; i < 15; i++) {
    const lean = (i - 7) * 1.4;
    const len = 12 + ((i * 5) % 8);
    const sway = 2 * Math.sin(ph + i * 0.8);
    for (let k = 0; k <= len; k++) {
      const t = k / len;
      const x = Math.round(cx + lean * t * 1.2 + sway * t * t);
      const y = base - 5 - k;
      const tip = k > len - 3;
      p.rect(x, y, 1, 1, tip ? '#ffd0e8' : '#e05a9a');
      if (!tip) p.rect(x + 1, y, 1, 1, k % 4 < 2 ? '#c0407e' : '#e87ab4');
    }
  }
  const foot = new Map();
  ellipsePixels(cx, base - 3, 7, 3.6, base, foot);
  paintBlob(p, foot, { light: '#d880a8', mid: '#b0507a', dark: '#6a2a4a', outline: '#4a1a34' }, rng(54), null);
  for (let x = cx - 4; x <= cx + 4; x += 2) p.rect(x, base - 2, 1, 2, '#e8913c');
}

function starfish(scene) {
  makeTexture(scene, 'decor_starfish', 15, 15, (p) => {
    const px = new Map();
    for (let y = 0; y < 15; y++) {
      for (let x = 0; x < 15; x++) {
        const dx = x - 7;
        const dy = y - 7.5;
        const theta = Math.atan2(dy, dx);
        const R = 2.2 + 4.3 * Math.pow((Math.cos(5 * (theta + Math.PI / 2)) + 1) / 2, 1.4);
        if (Math.hypot(dx, dy) <= R) px.set(`${x},${y}`, [x, y]);
      }
    }
    paintBlob(p, px, { light: '#f6a85a', mid: '#ee8a3c', dark: '#c4642c', outline: '#7a3a1c' }, rng(53), null);
    for (let j = 0; j < 5; j++) {
      const theta = -Math.PI / 2 + (j * 2 * Math.PI) / 5;
      for (const k of [2.5, 4.5]) {
        const x = Math.round(7 + Math.cos(theta) * k);
        const y = Math.round(7.5 + Math.sin(theta) * k);
        if (px.has(`${x},${y}`)) p.rect(x, y, 1, 1, '#ffd2a0');
      }
    }
  });
}

function shipwreck(scene) {
  makeTexture(scene, 'decor_shipwreck', 68, 48, (p) => {
    const rand = rng(61);
    const hull = new Map();
    const topAt = (x) => Math.round(16 + 9 * ((x - 4) / 60));
    for (let x = 4; x <= 64; x++) {
      const u = (x - 4) / 60;
      const top = topAt(x);
      const bot = Math.round(46 - 13 * Math.pow(1 - Math.sin(Math.PI * u), 1.5));
      for (let y = top; y <= bot; y++) {
        const hole = x >= 30 && x <= 42 && y < top + 9;
        const chip = y < top + 2 && x > 20 && x < 50 && rand() < 0.3;
        if (!hole && !chip) hull.set(`${x},${y}`, [x, y]);
      }
    }
    paintBlob(p, hull, PALETTE.wood2, rand, null);
    for (const [x, y] of hull.values()) if (y % 5 === 0 && x % 7 !== 3) p.rect(x, y, 1, 1, PALETTE.wood2.dark);
    for (const x of [31, 34, 37, 40]) for (let y = topAt(x); y < topAt(x) + 9; y++) p.rect(x, y, 1, 1, '#3a281e');
    const rig = new Map();
    thickLine(rig, 17, 20, 14, 3, 1.2);
    thickLine(rig, 6, 8, 23, 10, 0.7);
    paintBlob(p, rig, PALETTE.wood2, rand, null);
    p.rect(47, 27, 4, 4, '#6fa8b0');
    p.rect(48, 28, 2, 2, '#16303a');
    for (const [x, y] of hull.values()) if (!hull.has(`${x},${y - 1}`) && rand() < 0.18) p.rect(x, y, 1, 1, PALETTE.rock.moss);
  });
}

export function buildReefDecorTextures(scene) {
  branchCoral(scene);
  brainCoral(scene);
  starfish(scene);
  shipwreck(scene);
  for (let f = 0; f < SWAY_FRAMES; f++) {
    const ph = (f * Math.PI * 2) / SWAY_FRAMES;
    makeTexture(scene, `decor_coral_fan_${f}`, 56, 40, (p) => drawFan(p, 56, 40, ph));
    makeTexture(scene, `decor_anemone_${f}`, 34, 34, (p) => drawAnemone(p, 34, 34, ph));
  }
}
