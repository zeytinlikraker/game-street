import { PALETTE as C } from './palette.js';
import { makeTexture, ellipsePixels } from './pixel.js';

export const TEAPOT = { w: 41, h: 28, spout: { x: 2, y: 9 } };

function drawTeapot({ rect, shape }) {
  const handle = ellipsePixels(32, 16, 7, 7);
  for (const key of ellipsePixels(32, 16, 4, 4.5).keys()) handle.delete(key);
  shape(handle, C.teapotShade, C.catLine);

  const spout = new Map();
  const curve = [[11, 20, 3], [8, 18.5, 2.6], [6, 16, 2], [5, 13, 1.6], [3.5, 11, 1.4], [2.5, 9.5, 1]];
  for (const [x, y, r] of curve) ellipsePixels(x, y, r, r, Infinity, spout);
  shape(spout, C.teapot, C.catLine);

  const body = ellipsePixels(20, 17, 12, 9, 24);
  shape(body, C.teapot, C.catLine);
  rect(12, 21, 17, 2, C.teapotShade);
  rect(13, 23, 15, 2, C.teapotShade);
  rect(28, 14, 3, 7, C.teapotShade);
  rect(12, 12, 2, 6, C.teapotLight);
  rect(14, 11, 3, 2, C.teapotLight);
  for (let x = 11; x <= 29; x += 4) rect(x, 19, 2, 1, C.cream);
  rect(14, 25, 13, 2, C.catLine);
  rect(15, 25, 11, 1, C.teapotShade);

  shape(ellipsePixels(20, 8, 7, 1.5), C.teapotShade, C.catLine);
  rect(15, 7, 7, 1, C.teapotLight);
  shape(ellipsePixels(20, 4, 2, 1.5), C.teapot, C.catLine);
}

function drawStove({ rect }) {
  rect(6, 0, 2, 3, C.iron);
  rect(32, 0, 2, 3, C.iron);
  rect(6, 0, 28, 1, C.catLine);
  rect(1, 3, 38, 3, C.catLine);
  rect(2, 3, 36, 2, C.ironLight);

  rect(2, 6, 36, 10, C.catLine);
  rect(3, 6, 34, 9, C.iron);
  rect(3, 6, 34, 1, C.ironLight);
  rect(7, 9, 5, 4, C.catLine);
  rect(8, 10, 3, 2, C.cream);
  rect(18, 9, 15, 1, C.catLine);
  rect(18, 12, 15, 1, C.catLine);

  rect(4, 16, 4, 2, C.catLine);
  rect(32, 16, 4, 2, C.catLine);
}

const FLAMES = [[1, 2, 3, 2, 1], [2, 3, 2, 3, 2]];

export function buildStoveTextures(scene) {
  makeTexture(scene, 'stove', 40, 18, drawStove);
  makeTexture(scene, 'teapot', TEAPOT.w, TEAPOT.h, drawTeapot);
  FLAMES.forEach((heights, frame) => {
    makeTexture(scene, `flame_${frame}`, 19, 3, ({ rect }) => {
      heights.forEach((height, i) => {
        const x = i * 4;
        rect(x, 3 - height, 3, height, C.flameOuter);
        if (height > 1) rect(x + 1, 4 - height, 1, height - 1, C.flameInner);
      });
    });
  });
}
