import { makeTexture, drawMap } from './pixel.js';

export function buildBubbleTextures(scene) {
  const c = { a: 'rgba(225, 247, 255, 0.8)', h: 'rgba(255, 255, 255, 0.95)' };
  makeTexture(scene, 'bubble_xs', 1, 1, (p) => drawMap(p, ['a'], c));
  makeTexture(scene, 'bubble_s', 3, 3, (p) => drawMap(p, ['.a.', 'a.a', '.a.'], c));
  makeTexture(scene, 'bubble_m', 5, 5, (p) => drawMap(p, ['.aaa.', 'ah..a', 'a...a', 'a...a', '.aaa.'], c));
}

export function buildFlakeTextures(scene) {
  makeTexture(scene, 'flake_a', 2, 1, (p) => p.rect(0, 0, 2, 1, '#e0a050'));
  makeTexture(scene, 'flake_b', 1, 1, (p) => p.rect(0, 0, 1, 1, '#c8d070'));
}
