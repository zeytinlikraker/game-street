import { PALETTE as C } from './palette.js';
import { makeTexture, ellipsePixels, ART_WIDTH, ART_HEIGHT } from './pixel.js';
import { SCENERY } from '../data/scenery.js';

export const GLASS = { x: 18, y: 24, w: 144, h: 100 };
export const STREET_Y = 104;
export const LAMP = { x: 132, y: 62 };
export const SHELVES = [215, 237];
export const INFO_BAR = { x: 7, y: 134, w: 166, h: 12 };
export const CITY_WINDOWS = [
  [26, 80], [33, 80], [26, 88], [52, 72], [59, 80], [74, 86],
  [100, 76], [107, 76], [100, 85], [146, 78], [153, 86], [118, 90],
];

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function drawSky({ rect, shape }, look) {
  const { x, y, w, h } = GLASS;
  rect(x, y, w, 28, look.skyTop);
  rect(x, y + 28, w, 22, look.skyMid);
  rect(x, y + 50, w, 18, look.skyLow);
  rect(x, y + 68, w, h - 68, look.skyGlow);

  if (look.stars) {
    const random = seeded(11);
    for (let i = 0; i < 26; i++) {
      const sx = x + 2 + Math.floor(random() * (w - 4));
      const sy = y + 2 + Math.floor(random() * 38);
      rect(sx, sy, 1, 1, i % 4 === 0 ? '#f1eed8' : '#8f93b8');
    }
  }
  if (look.body === 'moon') {
    shape(ellipsePixels(56, 60, 5, 5), '#ece6c8');
    shape(ellipsePixels(59, 58, 4, 4), look.skyLow);
  }
  if (look.body === 'sun') {
    shape(ellipsePixels(56, 64, 7, 7), '#f6dca2');
    shape(ellipsePixels(56, 64, 4, 4), '#fbf0c8');
  }
}

function drawOutside(painter, look) {
  const { rect, dither } = painter;
  const { x, y, w, h } = GLASS;

  drawSky(painter, look);
  dither(x, y + 24, w, 4, look.skyMid);
  dither(x, y + 46, w, 4, look.skyLow);
  dither(x, y + 64, w, 4, look.skyGlow);

  const far = [[18, 74, 18], [36, 80, 12], [64, 70, 16], [80, 78, 18], [122, 72, 20]];
  for (const [bx, by, bw] of far) {
    rect(bx, by, bw, STREET_Y - by, look.farRoof);
    rect(bx + 2, by - 2, bw - 4, 2, look.farRoof);
  }

  const near = [[22, 76, 20], [48, 68, 22], [70, 82, 14], [96, 72, 20], [116, 86, 12], [142, 74, 20]];
  for (const [bx, by, bw] of near) {
    rect(bx, by, bw, STREET_Y - by, look.nearRoof);
    rect(bx - 1, by, bw + 2, 2, look.edge);
  }
  rect(63, 63, 4, 5, look.nearRoof);

  for (const [wx, wy] of CITY_WINDOWS) rect(wx, wy, 3, 4, look.cityWindowOff);

  rect(x, STREET_Y, w, y + h - STREET_Y, look.street);
  rect(x, STREET_Y, w, 1, look.edge);
  const random = seeded(7);
  for (let i = 0; i < 34; i++) {
    const sx = x + Math.floor(random() * (w - 8));
    const sy = STREET_Y + 3 + Math.floor(random() * (y + h - STREET_Y - 4));
    rect(sx, sy, 3 + Math.floor(random() * 6), 1, look.streetShine);
  }

  rect(LAMP.x, LAMP.y, 2, STREET_Y - LAMP.y + 6, C.lampPost);
  rect(LAMP.x - 2, STREET_Y + 6, 6, 2, C.lampPost);
  rect(LAMP.x - 3, LAMP.y - 2, 8, 2, C.lampPost);
  rect(LAMP.x - 2, LAMP.y, 6, 5, look.lampLight);
  rect(LAMP.x - 2, LAMP.y + 5, 6, 1, C.lampPost);
  for (let i = 0; i < 6; i++) rect(LAMP.x - 3 + (i % 2), STREET_Y + 10 + i * 2, 7 - (i % 3) * 2, 1, look.lampReflection);
}

function drawWall({ rect, clear }) {
  rect(0, 0, ART_WIDTH, 150, C.wall);
  for (let x = 5; x < ART_WIDTH; x += 12) {
    rect(x, 0, 3, 136, C.wallShade);
    for (let y = 8; y < 132; y += 14) rect(x + 7, y, 1, 2, C.wallShade);
  }
  rect(0, 138, ART_WIDTH, 2, C.wallTrim);
  rect(0, 140, ART_WIDTH, 10, C.wallShade);
  for (let x = 3; x < ART_WIDTH; x += 22) rect(x, 142, 16, 5, C.wall);

  const { x, y, w, h } = GLASS;
  rect(x - 5, y - 5, w + 10, h + 10, C.frameDark);
  rect(x - 4, y - 4, w + 8, h + 8, C.frame);
  rect(x - 4, y - 4, w + 8, 1, C.frameLight);
  rect(x - 1, y - 1, w + 2, h + 2, C.frameDark);
  clear(x, y, w, h);

  rect(x, y + 22, w, 2, C.frame);
  rect(x, y + 24, w, 1, C.frameDark);
  rect(x + w / 2 - 1, y, 3, h, C.frame);
  rect(x + w / 2 + 2, y, 1, h, C.frameDark);

  rect(8, 124, 164, 4, C.woodHi);
  rect(8, 128, 164, 3, C.woodLight);
  rect(8, 131, 164, 2, C.woodDeep);
  rect(14, 133, 4, 4, C.woodDark);
  rect(162, 133, 4, 4, C.woodDark);
}

function drawCurtain({ rect }, left) {
  const at = (offset, width) => (left ? 6 + offset : ART_WIDTH - 6 - offset - width);
  for (let y = 20; y < 112; y++) {
    const tied = 78;
    const width = y < tied ? Math.round(22 - ((y - 20) / (tied - 20)) ** 2 * 13) : Math.round(9 + (y - tied) / 5);
    rect(at(0, width), y, width, 1, C.curtain);
    rect(at(2, 2), y, 2, 1, C.curtainShade);
    if (width > 11) rect(at(8, 2), y, 2, 1, C.curtainShade);
    rect(at(width - 1, 1), y, 1, 1, C.curtainLight);
  }
  rect(at(0, 11), 76, 11, 3, C.cream);
}

function drawSign({ rect }) {
  rect(75, 0, 1, 4, C.wallTrim);
  rect(104, 0, 1, 4, C.wallTrim);
  rect(65, 3, 50, 14, C.frameDark);
  rect(66, 4, 48, 12, C.frame);
  rect(66, 4, 48, 1, C.frameLight);
}

function drawCurtainRod({ rect }) {
  rect(4, 18, ART_WIDTH - 8, 2, C.woodDeep);
  rect(2, 17, 3, 4, C.woodHi);
  rect(ART_WIDTH - 5, 17, 3, 4, C.woodHi);
}

function drawCounter({ rect }) {
  const top = 150;
  rect(0, top - 2, ART_WIDTH, 2, C.woodDeep);
  rect(0, top, ART_WIDTH, 42, C.woodLight);
  rect(0, top, ART_WIDTH, 2, C.woodHi);
  for (const y of [163, 178]) rect(0, y, ART_WIDTH, 1, C.wood);
  const random = seeded(23);
  for (let i = 0; i < 50; i++) {
    const y = top + 3 + Math.floor(random() * 37);
    rect(Math.floor(random() * 170), y, 3 + Math.floor(random() * 10), 1, C.wood);
  }

  rect(0, 192, ART_WIDTH, 2, C.woodHi);
  rect(0, 194, ART_WIDTH, 2, C.woodDeep);
  rect(0, 196, ART_WIDTH, ART_HEIGHT - 196, C.woodDark);
  for (const y of SHELVES) {
    rect(4, y - 18, ART_WIDTH - 8, 18, C.woodDeep);
    rect(2, y, ART_WIDTH - 4, 1, C.woodHi);
    rect(2, y + 1, ART_WIDTH - 4, 2, C.wood);
  }

  rect(59, 163, 62, 28, C.matShade);
  rect(60, 163, 60, 26, C.mat);
  for (let x = 62; x < 118; x += 4) {
    rect(x, 165, 2, 1, C.cream);
    rect(x, 186, 2, 1, C.cream);
  }
}

function drawInfoPlaque({ rect }) {
  rect(0, 0, INFO_BAR.w, INFO_BAR.h, C.woodDeep);
  rect(1, 1, INFO_BAR.w - 2, INFO_BAR.h - 2, C.ink);
}

export function buildRoomTextures(scene) {
  for (const [period, look] of Object.entries(SCENERY)) {
    makeTexture(scene, `outside_${period}`, ART_WIDTH, ART_HEIGHT, (painter) => drawOutside(painter, look));
  }
  makeTexture(scene, 'room', ART_WIDTH, ART_HEIGHT, (p) => {
    drawWall(p);
    drawCurtainRod(p);
    drawCurtain(p, true);
    drawCurtain(p, false);
    drawSign(p);
    drawCounter(p);
  });
  makeTexture(scene, 'info_bar', INFO_BAR.w, INFO_BAR.h, drawInfoPlaque);
  makeTexture(scene, 'city_light', 3, 4, ({ rect }) => rect(0, 0, 3, 4, C.cityWindow));
  makeTexture(scene, 'dot', 1, 1, ({ rect }) => rect(0, 0, 1, 1, C.cream));

  makeTexture(scene, 'walker', 22, 30, ({ rect, shape }) => {
    const canopy = ellipsePixels(10, 8, 10, 7, 8);
    shape(canopy, C.curtainShade, C.lampPost);
    rect(10, 9, 1, 9, C.lampPost);
    rect(10, 0, 1, 1, C.lampPost);
    rect(9, 11, 6, 6, C.lampPost);
    rect(8, 17, 8, 9, C.lampPost);
    rect(9, 26, 2, 4, C.lampPost);
    rect(13, 26, 2, 4, C.lampPost);
  });
}
