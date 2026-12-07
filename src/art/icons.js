import { canvasTexture } from './pixel.js';

const LIGHT = '#e6e6f0';
const DIM = '#7a7a96';

function note({ rect }, color) {
  rect(5, 0, 1, 6, color);
  rect(6, 0, 2, 1, color);
  rect(7, 1, 1, 2, color);
  rect(2, 5, 4, 3, color);
}

function speaker({ rect }, color) {
  rect(0, 3, 2, 2, color);
  rect(2, 2, 1, 4, color);
  rect(3, 1, 1, 6, color);
  rect(5, 3, 1, 2, color);
  rect(6, 2, 1, 4, color);
}

export function makeIconTextures(scene) {
  canvasTexture(scene, 'icon-sfx', 8, 8, (painter) => speaker(painter, LIGHT));
  canvasTexture(scene, 'icon-sfx-off', 8, 8, (painter) => {
    speaker(painter, DIM);
    [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]].forEach(([x, y]) => painter.rect(x, y, 1, 1, '#e45b5b'));
  });
  canvasTexture(scene, 'icon-note', 8, 8, (painter) => note(painter, LIGHT));
  canvasTexture(scene, 'icon-note-off', 8, 8, (painter) => {
    note(painter, DIM);
    [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]].forEach(([x, y]) => painter.rect(x, y, 1, 1, '#e45b5b'));
  });
  canvasTexture(scene, 'icon-gear', 8, 8, ({ rect }, ctx) => {
    rect(1, 1, 6, 6, LIGHT);
    rect(3, 0, 2, 1, LIGHT);
    rect(3, 7, 2, 1, LIGHT);
    rect(0, 3, 1, 2, LIGHT);
    rect(7, 3, 1, 2, LIGHT);
    ctx.clearRect(3 * 2, 3 * 2, 2 * 2, 2 * 2);
  });
}
