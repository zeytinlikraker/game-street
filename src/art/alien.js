import { canvasTexture } from './pixel.js';
import { PALETTE } from './palette.js';

export const ALIEN_WIDTH = 16;
export const ALIEN_HEIGHT = 22;

const LEGS = {
  idle: [[5, 19, 2, 2], [9, 19, 2, 2]],
  walkA: [[3, 19, 3, 2], [10, 19, 3, 1]],
  walkB: [[3, 19, 3, 1], [10, 19, 3, 2]],
};

function drawAlien({ rect }, legs) {
  const a = PALETTE.alien;
  rect(2, 21, 12, 1, 'rgba(0, 0, 0, 0.25)');
  rect(7, 0, 3, 3, a.bulb);
  rect(8, 3, 1, 3, a.outline);
  rect(2, 6, 12, 1, a.outline);
  rect(1, 7, 14, 8, a.outline);
  rect(2, 15, 12, 1, a.outline);
  rect(3, 7, 10, 1, a.body);
  rect(2, 8, 12, 6, a.body);
  rect(3, 14, 10, 1, a.body);
  rect(3, 9, 4, 3, a.eye);
  rect(9, 9, 4, 3, a.eye);
  rect(4, 9, 1, 1, '#ffffff');
  rect(10, 9, 1, 1, '#ffffff');
  rect(7, 13, 2, 1, a.outline);
  rect(3, 16, 1, 3, a.outline);
  rect(12, 16, 1, 3, a.outline);
  rect(4, 16, 8, 3, a.shade);
  rect(2, 16, 2, 2, a.body);
  rect(12, 16, 2, 2, a.body);
  LEGS[legs].forEach(([x, y, w, h]) => rect(x, y, w, h, a.outline));
}

export const ALIEN_FRAMES = { idle: 'alien-idle', walkA: 'alien-walk-a', walkB: 'alien-walk-b' };

export function makeAlienTextures(scene) {
  Object.entries(ALIEN_FRAMES).forEach(([legs, key]) => {
    canvasTexture(scene, key, ALIEN_WIDTH, ALIEN_HEIGHT, (painter) => drawAlien(painter, legs));
  });
}
