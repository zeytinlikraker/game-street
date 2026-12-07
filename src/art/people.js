import { canvasTexture } from './pixel.js';
import { CAT_COLORS } from '../systems/passersby.js';

function cat({ rect }, legs, { fur, eye }) {
  rect(2, 2, 6, 3, fur);
  rect(7, 1, 3, 3, fur);
  rect(7, 0, 1, 1, fur);
  rect(9, 0, 1, 1, fur);
  rect(9, 2, 1, 1, eye);
  rect(0, 1, 1, 3, fur);
  rect(1, 3, 1, 1, fur);
  if (legs === 'a') {
    rect(2, 5, 1, 2, fur);
    rect(6, 5, 1, 2, fur);
  } else {
    rect(3, 5, 1, 2, fur);
    rect(5, 5, 1, 2, fur);
  }
}

export function makePeopleTextures(scene) {
  CAT_COLORS.forEach((colors, v) =>
    ['a', 'b'].forEach((legs) => canvasTexture(scene, `pcat-${v}-${legs}`, 10, 7, (painter) => cat(painter, legs, colors))),
  );
}
