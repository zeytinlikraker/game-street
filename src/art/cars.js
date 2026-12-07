import { canvasTexture } from './pixel.js';
import { CAR_COLORS } from '../systems/cars.js';

function car({ rect }, color) {
  rect(1, 4, 20, 3, color);
  rect(0, 5, 1, 2, color);
  rect(21, 5, 1, 2, color);
  rect(5, 1, 11, 3, color);
  rect(6, 2, 4, 2, '#bfe3f2');
  rect(11, 2, 4, 2, '#bfe3f2');
  rect(1, 6, 20, 1, 'rgba(0, 0, 0, 0.25)');
  rect(4, 7, 4, 2, '#1a1a22');
  rect(15, 7, 4, 2, '#1a1a22');
  rect(5, 7, 2, 1, '#8a8aa0');
  rect(16, 7, 2, 1, '#8a8aa0');
  rect(21, 4, 1, 1, '#fff3b0');
  rect(0, 4, 1, 1, '#e45b5b');
}

export function makeCarTextures(scene) {
  CAR_COLORS.forEach((color, i) => canvasTexture(scene, `car-${i}`, 22, 9, (painter) => car(painter, color)));
}
