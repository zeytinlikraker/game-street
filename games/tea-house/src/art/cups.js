import { PALETTE as C } from './palette.js';
import { makeTexture, ellipsePixels, drawMap } from './pixel.js';
import { CUPS } from '../data/cups.js';
import { mixColors } from '../systems/brew.js';

export const CUP_SIZE = { w: 44, h: 40 };

const COLORS = {
  k: C.catLine, w: '#f4ecdb', g: '#7fb67a', G: '#527d55', y: '#e6cf6a', Y: '#bf9f43', b: '#a8623a', B: '#744029',
  p: '#a58fc0', P: '#76619a', r: '#d9808f', R: '#a9556a', a: '#c9594f', n: '#e6c27a', N: '#a97c3f', i: '#cfe4ee',
  I: '#7fa8bf', v: '#5a3a2e',
};

const GARNISH = {
  mint: { x: 10, y: 8, rows: ['.gg......', 'gggg..gg.', '.gGgggGgg', '..ggGGgg.', '....G....'] },
  lemon: { x: 27, y: 6, rows: ['..YYYYY..', '.YywywyY.', 'YyywwwyyY', 'YwwwYwwwY', 'YyywwwyyY', '.YywywyY.', '..YYYYY..'] },
  cinnamon: { x: 24, y: 1, rows: ['.......bb', '......bbB', '.....bbB.', '....bbB..', '...bbB...', '..bbB....', '.bbB.....', 'bbB......', 'bB.......'] },
  chamomile: { x: 14, y: 11, rows: ['..w.w..', '.wwYww.', 'wwYyYww', '.wwYww.', '..w.w..'] },
  lavender: { x: 8, y: 4, side: -1, rows: ['.p......', 'pPp.....', '.pPp....', '..pPG...', '....G...', '.....G..', '......G.'] },
  ginger: { x: 20, y: 11, rows: ['.NNN.', 'NnnnN', 'NnNnN', '.NNN.'] },
  apple: { x: 26, y: 7, side: 1, rows: ['..aaaa..', '.awwwwa.', 'awwvvwwa', 'awwwwwwa', '.aawwaa.', '...aa...'] },
  rose: { x: 12, y: 11, rows: ['.rr.....', 'rrrR..rr', '.RR..rrR', '......R.'] },
  jasmine: { x: 22, y: 10, rows: ['.w...', 'wwyw.', '.wwww', '..w..'] },
  ice: { x: 16, y: 9, rows: ['.IIII......', 'IiwiiI.IIII', 'IiiiiIIiwiI', '.IIII.IiiiI', '.......III.'] },
  vanilla: { x: 25, y: 2, side: 1, rows: ['.......vv', '......vv.', '.....vv..', '....vv...', '...vv....', '..vv.....', '.vv......', 'vv.......'] },
};

function classicBody({ rect, shape }, colors) {
  shape(ellipsePixels(22, 33, 20, 5), colors.body, C.catLine);
  shape(ellipsePixels(22, 32, 13, 2), colors.shade);

  const handle = ellipsePixels(36, 22, 6, 6);
  for (const key of ellipsePixels(36, 22, 2.5, 2.5).keys()) handle.delete(key);
  shape(handle, colors.body, C.catLine);

  const body = ellipsePixels(22, 25, 11, 8);
  for (let y = 14; y <= 25; y++) {
    const half = y < 21 ? 15 : 15 - Math.round((y - 20) * 0.7);
    for (let x = 22 - half; x <= 22 + half; x++) body.set(`${x},${y}`, [x, y]);
  }
  shape(body, colors.body, C.catLine);
  rect(31, 17, 4, 9, colors.shade);
  rect(30, 26, 3, 4, colors.shade);
  rect(10, 18, 2, 8, colors.light);
  rect(9, 22, 27, 2, colors.trim);

  shape(ellipsePixels(22, 14, 15, 4), colors.light, C.catLine);
  shape(ellipsePixels(22, 14, 13, 3), colors.inside);
}

function saucer({ rect, shape }, fill, shade) {
  shape(ellipsePixels(22, 33, 18, 4), fill, C.catLine);
  shape(ellipsePixels(22, 32, 11, 2), shade);
}

function sideHandle({ shape }, x, y, color) {
  const handle = ellipsePixels(x, y, 6, 7);
  for (const key of ellipsePixels(x, y, 2.5, 3.5).keys()) handle.delete(key);
  shape(handle, color, C.catLine);
}

function mugBody(painter, colors) {
  const { rect, shape } = painter;
  sideHandle(painter, 33, 23, colors.body);
  const body = ellipsePixels(21, 32, 12, 4);
  for (let y = 13; y <= 32; y++) for (let x = 9; x <= 33; x++) body.set(`${x},${y}`, [x, y]);
  shape(body, colors.body, C.catLine);
  rect(29, 15, 4, 18, colors.shade);
  rect(11, 18, 2, 13, colors.light);
  rect(9, 26, 25, 2, colors.trim);
  rect(9, 29, 25, 1, colors.trim);
  shape(ellipsePixels(21, 13, 12, 3.5), colors.light, C.catLine);
  shape(ellipsePixels(21, 13, 10, 2), colors.inside);
}

function catBody(painter, colors) {
  const { rect, shape } = painter;
  for (const x of [9, 28]) {
    for (let row = 0; row < 7; row++) {
      rect(x + 3 - Math.ceil(row / 2) - 1, 5 + row, row + 3, 1, C.catLine);
      if (row > 0) rect(x + 3 - Math.ceil(row / 2), 5 + row, row + 1, 1, colors.trim);
    }
  }
  mugBody(painter, { ...colors, trim: colors.body });
  rect(14, 22, 3, 1, C.catLine);
  rect(24, 22, 3, 1, C.catLine);
  rect(13, 23, 1, 1, C.catLine);
  rect(27, 23, 1, 1, C.catLine);
  rect(19, 24, 3, 1, C.catPink);
  rect(20, 25, 1, 1, C.catLine);
  rect(18, 26, 2, 1, C.catLine);
  rect(21, 26, 2, 1, C.catLine);
  for (const x of [9, 29]) {
    rect(x, 24, 4, 1, colors.trim);
    rect(x, 26, 4, 1, colors.trim);
  }
}

function tulipBody(painter, colors, { color, level }) {
  const { rect, shape } = painter;
  saucer(painter, '#e4d8c0', '#bfae98');
  for (const x of [8, 14, 21, 28, 34]) rect(x, 34, 2, 1, colors.shade);

  const widths = [10, 10, 9, 9, 8, 7, 7, 6, 6, 6, 7, 7, 8, 9, 9, 9, 8, 7];
  const glass = new Map();
  widths.forEach((half, i) => {
    for (let x = 22 - half; x <= 22 + half; x++) glass.set(`${x},${14 + i}`, [x, 14 + i]);
  });
  shape(glass, colors.body, C.catLine);
  if (color && level > 0.02) {
    const top = Math.round(31 - level * 17);
    widths.forEach((half, i) => {
      if (14 + i >= top) rect(22 - half + 1, 14 + i, half * 2 - 1, 1, color);
    });
  }
  rect(15, 16, 1, 5, colors.light);
  rect(16, 25, 1, 4, colors.light);
  shape(ellipsePixels(22, 14, 10, 2.5), colors.light, C.catLine);
  shape(ellipsePixels(22, 14, 8, 1.5), '#8fa8ac');
  rect(14, 15, 17, 1, colors.trim);
}

const SHAPES = {
  classic: { body: classicBody, liquid: { x: 22, y: 14, rx: 13, ry: 3 } },
  mug: { body: mugBody, liquid: { x: 21, y: 13, rx: 10, ry: 2 } },
  cat: { body: catBody, liquid: { x: 21, y: 13, rx: 10, ry: 2 } },
  tulip: { body: tulipBody, liquid: { x: 22, y: 14, rx: 8, ry: 1.5 } },
};

export function drawCup(painter, style, { color, level, additions }) {
  const shape = SHAPES[style.shape];
  const { x, y, rx, ry } = shape.liquid;
  shape.body(painter, style.colors, { color, level });

  const filled = color && level > 0.02;
  if (filled) {
    const surface = ellipsePixels(x, y + (1 - level) * 2, rx - (1 - level) * 6, ry * Math.max(level, 0.3), y + ry);
    painter.shape(surface, color);
    if (level > 0.7) painter.rect(x - 8, y - 1, 5, 1, mixColors(color, '#ffffff', 0.3));
  }

  if (additions.includes('milk')) {
    const swirl = filled ? mixColors(color, '#ffffff', 0.55) : '#f4ecdb';
    for (const [dx, dy, w] of [[-2, -2, 6], [3, -1, 3], [-4, 0, 3], [-2, 1, 7]]) painter.rect(x + dx, y + dy, w, 1, swirl);
  }
  if (additions.includes('cream')) {
    painter.shape(ellipsePixels(x, y - 1, rx - 4, 1.5), '#f6eedd');
    painter.shape(ellipsePixels(x - 1, y - 3, rx - 7, 1.5), '#f6eedd');
    painter.rect(x, y - 5, 2, 1, '#f6eedd');
    painter.rect(x - 2, y, 5, 1, '#d9c8a9');
  }
  if (additions.includes('honey')) {
    for (const [dx, dy, w] of [[3, -1, 5], [2, 0, 2], [4, 1, 5], [8, 0, 2]]) painter.rect(x + dx, y + dy, w, 1, '#f0b84a');
  }
  for (const id of additions) {
    const garnish = GARNISH[id];
    if (!garnish) continue;
    const shift = (garnish.side ?? 0) * (rx - 13);
    drawMap(painter, garnish.rows, COLORS, garnish.x + x - 22 + shift, garnish.y + y - 14);
  }
}

function heldOutline({ rect }, x, w, fill) {
  rect(x, 1, w, 9, C.catLine);
  rect(x + 1, 2, w - 2, 7, fill);
  rect(x + 2, 10, w - 4, 1, C.catLine);
}

function drawHeld(painter, { shape, colors }) {
  const { rect } = painter;
  if (shape === 'tulip') {
    for (const [y, half] of [[0, 4], [1, 4], [2, 3], [3, 3], [4, 2], [5, 2], [6, 3], [7, 3], [8, 2]]) {
      rect(7 - half - 1, y, half * 2 + 3, 1, C.catLine);
    }
    rect(1, 9, 13, 2, C.catLine);
    rect(2, 9, 11, 1, '#e4d8c0');
    return;
  }
  const tall = shape !== 'classic';
  rect(11, 3, 4, 5, C.catLine);
  rect(11, 4, 3, 3, colors.body);
  heldOutline(painter, 1, 11, colors.body);
  if (tall) rect(2, 0, 9, 2, C.catLine);
  if (shape === 'cat') {
    rect(2, 0, 2, 2, colors.trim);
    rect(9, 0, 2, 2, colors.trim);
    rect(4, 0, 5, 1, C.catLine);
    rect(4, 6, 1, 1, C.catLine);
    rect(8, 6, 1, 1, C.catLine);
    rect(6, 7, 1, 1, C.catPink);
  } else {
    rect(2, 6, 9, 1, colors.trim);
  }
}

function drawHeldTea({ rect }, { shape }) {
  if (shape !== 'tulip') {
    rect(2, 2, 9, 2, '#ffffff');
    return;
  }
  for (const [y, half] of [[2, 3], [3, 3], [4, 2], [5, 2], [6, 3], [7, 3], [8, 2]]) rect(7 - half, y, half * 2 + 1, 1, '#ffffff');
}

export function buildCupTextures(scene) {
  for (const style of CUPS) {
    makeTexture(scene, `cup_preview_${style.id}`, CUP_SIZE.w, CUP_SIZE.h,
      (painter) => drawCup(painter, style, { color: '#b8704a', level: 1, additions: [] }));
    makeTexture(scene, `held_cup_${style.id}`, 15, 11, (painter) => drawHeld(painter, style));
    makeTexture(scene, `held_tea_${style.id}`, 15, 11, (painter) => drawHeldTea(painter, style));
  }
}
