import { PALETTE as C } from './palette.js';
import { makeTexture, ellipsePixels } from './pixel.js';
import { CUSTOMERS } from '../data/customers.js';
import { mixColors } from '../systems/brew.js';

export const FACES = ['idle', 'blink', 'sip', 'good', 'perfect', 'different'];
export const CUSTOMER_SIZE = { w: 46, h: 54 };

const darker = (color) => mixColors(color, C.ink, 0.28);

function merge(...maps) {
  return new Map(maps.flatMap((map) => [...map]));
}

function drawHairBack({ shape }, { hair, hairStyle }) {
  const shade = darker(hair);
  if (hairStyle === 'long') shape(ellipsePixels(23, 25, 15, 18, 42), shade, C.catLine);
  if (hairStyle === 'bob') shape(ellipsePixels(23, 21, 15, 15, 31), shade, C.catLine);
  if (hairStyle === 'bun') shape(ellipsePixels(23, 6, 6, 5), hair, C.catLine);
  if (hairStyle === 'curly') {
    for (const [x, y] of [[11, 17], [13, 10], [20, 7], [28, 7], [34, 11], [36, 18], [10, 24], [36, 25]]) {
      shape(ellipsePixels(x, y, 5, 5), shade, C.catLine);
    }
  }
}

function drawHairFront({ shape, rect }, { hair, hairStyle }) {
  const light = mixColors(hair, '#ffffff', 0.18);
  if (hairStyle === 'bald') {
    shape(ellipsePixels(13, 20, 2, 5), hair, C.catLine);
    shape(ellipsePixels(33, 20, 2, 5), hair, C.catLine);
    rect(18, 11, 4, 1, '#f6d3b4');
    return;
  }
  const fringe = ellipsePixels(23, 15, 12, 7, 15);
  if (hairStyle === 'bob' || hairStyle === 'long') {
    for (let y = 16; y <= 27; y++) for (const x of [11, 12, 34, 35]) fringe.set(`${x},${y}`, [x, y]);
    for (let x = 13; x <= 22; x++) fringe.set(`${x},16`, [x, 16]);
    for (let x = 13; x <= 17; x++) fringe.set(`${x},17`, [x, 17]);
  }
  if (hairStyle === 'curly') {
    for (const x of [14, 19, 25, 31]) ellipsePixels(x, 13, 4, 4, 17, fringe);
  }
  shape(fringe, hair, C.catLine);
  rect(17, 10, 6, 1, light);
  rect(15, 11, 3, 1, light);
}

function drawEyes({ rect }, face) {
  for (const x of [17, 27]) {
    if (face === 'idle') rect(x, 20, 2, 3, C.ink);
    if (face === 'blink') rect(x - 1, 22, 4, 1, C.ink);
    if (face === 'sip' || face === 'perfect') {
      rect(x - 1, 22, 1, 1, C.ink);
      rect(x, 21, 2, 1, C.ink);
      rect(x + 2, 22, 1, 1, C.ink);
    }
    if (face === 'good') {
      rect(x, 20, 2, 3, C.ink);
      rect(x, 20, 1, 1, '#ffffff');
    }
    if (face === 'different') {
      rect(x - 1, 20, 3, 3, C.ink);
      rect(x - 1, 20, 1, 1, '#ffffff');
      rect(x - 1, x < 23 ? 17 : 18, 3, 1, C.ink);
    }
  }
}

function drawMouth({ rect }, face) {
  const color = '#7a3f3a';
  if (face === 'perfect') {
    rect(20, 27, 6, 1, color);
    rect(21, 28, 4, 2, color);
    rect(22, 29, 2, 1, C.catPink);
  } else if (face === 'good') {
    rect(20, 27, 1, 1, color);
    rect(21, 28, 4, 1, color);
    rect(25, 27, 1, 1, color);
  } else if (face === 'different') {
    rect(22, 27, 3, 3, color);
  } else {
    rect(21, 28, 4, 1, color);
  }
}

function drawExtra({ rect, shape }, look) {
  if (look.extra === 'glasses') {
    for (const x of [15, 25]) {
      rect(x, 18, 6, 1, C.catLine);
      rect(x, 24, 6, 1, C.catLine);
      rect(x, 19, 1, 5, C.catLine);
      rect(x + 5, 19, 1, 5, C.catLine);
    }
    rect(21, 20, 4, 1, C.catLine);
  }
  if (look.extra === 'beard') {
    const beard = ellipsePixels(23, 30, 9, 6);
    for (const [key, [, y]] of beard) if (y < 28) beard.delete(key);
    shape(beard, look.hair, C.catLine);
    rect(19, 26, 8, 2, look.hair);
  }
  if (look.extra === 'scarf') {
    shape(ellipsePixels(23, 35, 10, 3), look.collar, C.catLine);
    rect(27, 36, 5, 11, look.collar);
    rect(27, 44, 5, 1, darker(look.collar));
  }
  if (look.extra === 'beanie') {
    shape(ellipsePixels(23, 13, 13, 9, 14), look.collar, C.catLine);
    rect(11, 13, 25, 3, darker(look.collar));
    shape(ellipsePixels(23, 3, 2.5, 2.5), look.collar, C.catLine);
  }
}

function drawCustomer(painter, look, face) {
  const { rect, shape } = painter;
  drawHairBack(painter, look);

  const torso = merge(ellipsePixels(23, 47, 20, 13));
  for (let y = 47; y < 54; y++) for (let x = 3; x <= 43; x++) torso.set(`${x},${y}`, [x, y]);
  shape(torso, look.coat, C.catLine);
  rect(10, 43, 1, 11, darker(look.coat));
  rect(36, 43, 1, 11, darker(look.coat));
  rect(22, 38, 2, 16, darker(look.coat));

  rect(19, 30, 8, 7, darker(look.skin));
  shape(ellipsePixels(23, 36, 7, 2), look.collar, C.catLine);

  shape(merge(ellipsePixels(12, 22, 2, 3), ellipsePixels(34, 22, 2, 3)), look.skin, C.catLine);
  shape(ellipsePixels(23, 20, 11, 12.5), look.skin, C.catLine);

  rect(14, 25, 3, 2, mixColors(look.skin, C.catPink, 0.55));
  rect(29, 25, 3, 2, mixColors(look.skin, C.catPink, 0.55));
  rect(22, 24, 2, 2, darker(look.skin));
  drawEyes(painter, face);
  drawMouth(painter, face);
  drawHairFront(painter, look);
  drawExtra(painter, look);
  if (look.extra === 'beard') drawMouth(painter, face);
}

export function buildCustomerTextures(scene) {
  for (const look of CUSTOMERS) {
    for (const face of FACES) {
      makeTexture(scene, `customer_${look.id}_${face}`, CUSTOMER_SIZE.w, CUSTOMER_SIZE.h,
        (painter) => drawCustomer(painter, look, face));
    }
  }

  makeTexture(scene, 'coin', 7, 7, ({ rect }) => {
    rect(2, 0, 3, 7, C.catLine);
    rect(0, 2, 7, 3, C.catLine);
    rect(1, 1, 5, 5, C.catLine);
    rect(2, 1, 3, 5, '#d9ab55');
    rect(1, 2, 5, 3, '#d9ab55');
    rect(2, 2, 1, 3, '#f0d08a');
    rect(4, 2, 1, 3, '#a97c35');
  });
}
