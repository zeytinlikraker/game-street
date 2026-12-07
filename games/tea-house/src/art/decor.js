import { PALETTE as C } from './palette.js';
import { makeTexture, ellipsePixels, drawMap } from './pixel.js';

export const BULBS = Array.from({ length: 12 }, (_, i) => ({
  x: 15 + i * 13.5,
  y: 21 + Math.round(Math.sin(((i % 4) + 0.5) * (Math.PI / 4)) * 5),
  color: ['#f0cf85', '#e8a28a', '#b9d6a8', '#a9c4e0'][i % 4],
}));

export const WIRE = { x: 8, y: 19, w: 165, h: 9 };

function drawCushion({ rect, shape }) {
  shape(ellipsePixels(24, 4, 23, 3), '#8a6a8e', C.catLine);
  rect(6, 2, 36, 1, '#a98aac');
  rect(5, 5, 38, 1, '#6d5272');
  for (const x of [1, 46]) rect(x, 3, 1, 3, '#d9ab55');
}

function drawYarn({ rect, shape }) {
  shape(ellipsePixels(6, 6, 4.5, 4.5), '#7f9ac0', C.catLine);
  for (const [x, y, w] of [[4, 3, 4], [3, 5, 2], [6, 5, 4], [3, 8, 5], [8, 8, 1]]) rect(x, y, w, 1, '#a9c0de');
  rect(5, 6, 4, 1, '#5d769a');
  rect(11, 10, 2, 1, '#7f9ac0');
  rect(13, 11, 2, 1, '#7f9ac0');
}

function drawBowl({ rect, shape }) {
  for (const [x, y] of [[4, 2], [6, 1], [8, 2], [10, 1], [7, 3], [11, 3], [4, 3]]) rect(x, y, 2, 2, '#a8704a');
  const bowl = new Map();
  [[4, 1, 13], [5, 1, 13], [6, 2, 12], [7, 3, 11]].forEach(([y, from, to]) => {
    for (let x = from; x <= to; x++) bowl.set(`${x},${y}`, [x, y]);
  });
  shape(bowl, '#c96a6a', C.catLine);
  rect(2, 4, 11, 1, '#e89a94');
  rect(6, 6, 3, 1, '#f4ecdb');
}

function drawPlant({ rect, shape }) {
  rect(11, 0, 1, 9, C.cream);
  for (let i = 0; i < 9; i++) {
    rect(11 - i, 9 + i, 1, 1, C.cream);
    rect(11 + i, 9 + i, 1, 1, C.cream);
  }
  for (const [x, y, rx, ry] of [[7, 17, 4, 3], [15, 16, 4, 3], [11, 14, 4, 4]]) shape(ellipsePixels(x, y, rx, ry), '#6f9a66', C.catLine);
  const pot = new Map();
  for (let y = 18; y <= 25; y++) {
    const half = 8 - Math.floor((y - 18) / 2);
    for (let x = 11 - half; x <= 11 + half; x++) pot.set(`${x},${y}`, [x, y]);
  }
  shape(pot, '#b8704a', C.catLine);
  rect(3, 18, 17, 2, '#d08a60');
  for (const [x, length] of [[3, 12], [6, 6], [18, 10], [20, 5]]) {
    for (let i = 0; i < length; i++) {
      rect(x + (Math.floor(i / 2) % 2), 19 + i, 1, 1, '#527d55');
      if (i % 3 === 1) rect(x + (Math.floor(i / 2) % 2) - 1, 19 + i, 3, 2, '#7fb67a');
    }
  }
}

function drawRadio({ rect }) {
  rect(15, 0, 1, 4, C.ironLight);
  rect(16, 0, 1, 1, C.cream);
  rect(0, 4, 20, 13, C.catLine);
  rect(1, 5, 18, 11, '#9a5f50');
  rect(1, 5, 18, 1, '#b8806a');
  rect(2, 7, 9, 8, C.frameDark);
  for (let y = 8; y < 15; y += 2) rect(3, y, 7, 1, '#b7a79a');
  rect(12, 7, 6, 3, C.cream);
  rect(14, 7, 1, 3, '#c96a6a');
  rect(12, 12, 2, 2, C.cream);
  rect(16, 12, 2, 2, C.cream);
}

export function buildDecorTextures(scene) {
  makeTexture(scene, 'decor_cushion', 48, 8, drawCushion);
  makeTexture(scene, 'decor_yarn', 15, 12, drawYarn);
  makeTexture(scene, 'decor_bowl', 15, 8, drawBowl);
  makeTexture(scene, 'decor_plant', 23, 32, drawPlant);
  makeTexture(scene, 'decor_radio', 20, 17, drawRadio);

  makeTexture(scene, 'light_wire', WIRE.w, WIRE.h, ({ rect }) => {
    for (let x = 0; x < WIRE.w; x++) {
      const sag = Math.round(Math.abs(Math.sin(((x + WIRE.x - 8.25) / 54) * Math.PI)) * 5);
      rect(x, sag, 1, 1, C.catLine);
    }
  });
  BULBS.forEach(({ color }, i) => makeTexture(scene, `bulb_${i}`, 3, 4, ({ rect }) => {
    rect(1, 0, 1, 1, C.catLine);
    rect(0, 1, 3, 2, color);
    rect(1, 3, 1, 1, color);
  }));
  makeTexture(scene, 'decor_lights', 25, 9, ({ rect }) => {
    rect(0, 1, 25, 1, C.catLine);
    BULBS.slice(0, 4).forEach(({ color }, i) => {
      rect(2 + i * 6, 3, 3, 3, color);
      rect(3 + i * 6, 2, 1, 1, C.catLine);
    });
  });

  makeTexture(scene, 'note', 5, 6, (painter) => drawMap(painter, [
    '..##.', '..#.#', '..#..', '###..', '###..', '.....',
  ], { '#': C.cream }));
}
