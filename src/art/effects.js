import { canvasTexture } from './pixel.js';

export function makeEffectTextures(scene) {
  canvasTexture(scene, 'puff', 3, 3, ({ rect }) => {
    rect(1, 0, 1, 3, '#ffffff');
    rect(0, 1, 3, 1, '#ffffff');
    rect(1, 1, 1, 1, '#ffffff');
  });
  canvasTexture(scene, 'zee', 3, 3, ({ rect }) => {
    rect(0, 0, 3, 1, '#ffffff');
    rect(1, 1, 1, 1, '#ffffff');
    rect(0, 2, 3, 1, '#ffffff');
  });
  canvasTexture(scene, 'steam', 1, 4, ({ rect }) => rect(0, 0, 1, 4, '#ffffff'));
}

export const FISH_KINDS = [
  { key: 'fish-orange', body: '#e8913c', belly: '#f4b873' },
  { key: 'fish-blue', body: '#4a8fd6', belly: '#7db3ea' },
  { key: 'fish-pink', body: '#d6405e', belly: '#ea7a92' },
  { key: 'fish-yellow', body: '#f2c14e', belly: '#f8dc8a' },
];

export function makeFishTextures(scene) {
  FISH_KINDS.forEach(({ key, body, belly }) => {
    canvasTexture(scene, key, 8, 5, ({ rect }) => {
      rect(2, 1, 5, 3, body);
      rect(1, 1, 1, 3, body);
      rect(0, 0, 1, 5, body);
      rect(3, 3, 3, 1, belly);
      rect(5, 1, 1, 1, '#10161b');
    });
  });
  canvasTexture(scene, 'bubble', 2, 2, ({ rect }) => rect(0, 0, 2, 2, '#ffffff'));
}
