import { makeTexture, ellipsePixels } from './pixel.js';
import { PALETTE } from './palette.js';
import { rng } from './random.js';

export function paintBlob(p, pixels, colors, rand, moss) {
  const pts = [...pixels.values()];
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  for (const [x, y] of pts) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!pixels.has(`${x + dx},${y + dy}`)) p.rect(x + dx, y + dy, 1, 1, colors.outline);
    }
  }
  for (const [x, y] of pts) {
    const u = (x - minX) / Math.max(1, maxX - minX);
    const v = (y - minY) / Math.max(1, maxY - minY);
    const val = v * 0.75 + u * 0.35;
    let c = colors.dark;
    if (val < 0.3) c = colors.light;
    else if (val < 0.55) c = colors.mid;
    else if (val < 0.7) c = (x + y) % 2 ? colors.mid : colors.dark;
    if (rand() < 0.07 && c !== colors.light) c = colors.dark;
    if (moss && !pixels.has(`${x},${y - 1}`) && rand() > 0.55) c = moss;
    p.rect(x, y, 1, 1, c);
  }
}

function buildRocks(scene) {
  const rand = rng(23);
  makeTexture(scene, 'rock_big', 42, 26, (p) => {
    const px = new Map();
    ellipsePixels(18, 17, 14, 8, 23, px);
    ellipsePixels(27, 14, 9, 8, 23, px);
    ellipsePixels(10, 19, 7, 5, 23, px);
    paintBlob(p, px, PALETTE.rock, rand, PALETTE.rock.moss);
  });
  makeTexture(scene, 'rock_small', 24, 16, (p) => {
    const px = new Map();
    ellipsePixels(11, 10, 8, 4.5, 13, px);
    ellipsePixels(15, 9, 5, 4, 13, px);
    paintBlob(p, px, PALETTE.rock, rand, null);
  });
}

function buildDriftwood(scene) {
  const rand = rng(31);
  makeTexture(scene, 'driftwood', 56, 32, (p) => {
    const px = new Map();
    const at = (t) => [6 + 44 * t, 22 - 9 * Math.sin(Math.PI * t) + 2 * t];
    for (let t = 0; t <= 1; t += 0.02) {
      const [x, y] = at(t);
      ellipsePixels(x, y, 3.6 - 1.3 * t, 3.1 - 1.1 * t, 27, px);
    }
    for (const [t0, len, dir] of [[0.3, 9, -1], [0.7, 8, 1]]) {
      const [sx, sy] = at(t0);
      for (let k = 0; k <= len; k++) ellipsePixels(sx + dir * k * 0.5, sy - 2 - k, 1.5, 1.5, 27, px);
    }
    paintBlob(p, px, PALETTE.wood2, rand, null);
  });
}

function buildAirstone(scene) {
  const rand = rng(41);
  makeTexture(scene, 'airstone', 12, 7, (p) => {
    const px = ellipsePixels(6, 4, 4, 2.2, 5);
    paintBlob(p, px, { light: '#a9bfc9', mid: '#7d96a3', dark: '#5f7886', outline: '#2f3d46' }, rand, null);
  });
}

export function buildRockTextures(scene) {
  buildRocks(scene);
  buildDriftwood(scene);
  buildAirstone(scene);
}
