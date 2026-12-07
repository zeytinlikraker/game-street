import { canvasTexture } from './pixel.js';

export function makeEffectTextures(scene) {
  canvasTexture(scene, 'puff', 3, 3, ({ rect }) => {
    rect(1, 0, 1, 3, '#ffffff');
    rect(0, 1, 3, 1, '#ffffff');
    rect(1, 1, 1, 1, '#ffffff');
  });
  canvasTexture(scene, 'steam', 1, 4, ({ rect }) => rect(0, 0, 1, 4, '#ffffff'));
}
