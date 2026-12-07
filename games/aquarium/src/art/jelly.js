import { ellipsePixels } from './pixel.js';

const SCALE = { fry: 0.4, juvenile: 0.7, adult: 1 };
const BELL = [
  { rx: 7, ry: 6 },
  { rx: 8, ry: 5 },
  { rx: 9, ry: 4 },
];
const MARGIN = 2;

export function jellyLayout(stage) {
  const scale = SCALE[stage];
  const rx = Math.max(2, Math.round(9 * scale));
  const ry = Math.max(2, Math.round(6 * scale));
  const tentacle = Math.max(3, Math.round(10 * scale));
  return { scale, rx, ry, tentacle, w: rx * 2 + MARGIN * 2 + 1, h: ry + tentacle + MARGIN * 2 };
}

export function paintJelly(p, stage, frame, L = jellyLayout(stage)) {
  const { scale, rx: maxRx, ry: maxRy, tentacle } = L;
  const pulse = BELL[frame];
  const rx = Math.max(2, Math.round(pulse.rx * (maxRx / 9)));
  const ry = Math.max(2, Math.round(pulse.ry * (maxRy / 6)));
  const cx = MARGIN + maxRx;
  const cy = MARGIN + maxRy;

  const bell = new Map();
  ellipsePixels(cx, cy, rx, ry, cy, bell);
  const fill = 'rgba(200, 184, 240, 0.8)';
  const rim = 'rgba(236, 226, 255, 0.95)';
  for (const [x, y] of bell.values()) {
    const edge = y === cy || !bell.has(`${x},${y - 1}`) || !bell.has(`${x - 1},${y}`) || !bell.has(`${x + 1},${y}`);
    p.rect(x, y, 1, 1, edge ? rim : fill);
  }

  if (scale >= 0.6) {
    const outer = ellipsePixels(cx, cy - ry * 0.45, 3, 1.7);
    const inner = ellipsePixels(cx, cy - ry * 0.45, 1.6, 0.7);
    for (const [key, [x, y]] of outer) if (!inner.has(key) && bell.has(key)) p.rect(x, y, 1, 1, 'rgba(240, 150, 220, 0.9)');
  }

  const arms = scale >= 0.6 ? [-2, 0, 2] : [0];
  arms.forEach((col, i) => {
    for (let j = 1; j <= tentacle; j++) {
      const wave = Math.round(Math.sin(j * 0.7 + frame * 2.1 + i * 1.7) * (j > 2 ? 1 : 0));
      p.rect(cx + col + wave, cy + j, 1, 1, j > tentacle - 3 ? 'rgba(222, 206, 250, 0.45)' : 'rgba(222, 206, 250, 0.75)');
    }
  });
  if (scale >= 0.6) {
    for (let x = cx - rx + 1; x <= cx + rx - 1; x += 2) {
      if (arms.includes(x - cx)) continue;
      p.rect(x, cy + 1, 1, 1, 'rgba(236, 226, 255, 0.6)');
      p.rect(x + ((x + frame) % 2), cy + 2, 1, 1, 'rgba(236, 226, 255, 0.4)');
    }
  }
}
