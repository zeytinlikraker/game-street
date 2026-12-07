import { makeTexture, drawMap, ART_WIDTH, ART_HEIGHT } from './pixel.js';
import { TANK } from './layout.js';
import { rng } from './random.js';

const ALGAE = ['rgba(79, 138, 58, 0.8)', 'rgba(111, 168, 74, 0.75)', 'rgba(58, 108, 50, 0.8)'];

function blades(p, rand, count, y0, tallest, x0 = TANK.glass.x + 2, x1 = TANK.glass.x + TANK.glass.w - 2) {
  for (let i = 0; i < count; i++) {
    const x = Math.floor(x0 + rand() * (x1 - x0));
    const h = 2 + Math.floor(rand() * (tallest - 1));
    const color = ALGAE[Math.floor(rand() * ALGAE.length)];
    for (let j = 0; j < h; j++) p.rect(x + (j > h / 2 && rand() < 0.4 ? 1 : 0), y0 - j, 1, 1, color);
  }
}

function film(p, x, y, w, h) {
  p.dither(x, y, w, h, 'rgba(79, 138, 58, 0.32)');
}

export function buildCareTextures(scene) {
  const g = TANK.glass;
  const bottom = g.y + g.h - 1;
  makeTexture(scene, 'algae_0', ART_WIDTH, ART_HEIGHT, (p) => blades(p, rng(3), 30, bottom, 5));
  makeTexture(scene, 'algae_1', ART_WIDTH, ART_HEIGHT, (p) => {
    const rand = rng(5);
    film(p, g.x, g.y + 26, 4, g.h - 30);
    film(p, g.x + g.w - 4, g.y + 26, 4, g.h - 30);
    blades(p, rand, 22, bottom, 9);
    for (let i = 0; i < 5; i++) blades(p, rand, 3, g.y + 40 + Math.floor(rand() * 90), 4, g.x + 1, g.x + 5);
    for (let i = 0; i < 5; i++) blades(p, rand, 3, g.y + 40 + Math.floor(rand() * 90), 4, g.x + g.w - 6, g.x + g.w - 2);
  });
  makeTexture(scene, 'algae_2', ART_WIDTH, ART_HEIGHT, (p) => {
    const rand = rng(9);
    film(p, g.x, g.y + 8, 12, g.h - 12);
    film(p, g.x + g.w - 12, g.y + 8, 12, g.h - 12);
    film(p, g.x + 12, bottom - 14, g.w - 24, 14);
    blades(p, rand, 26, bottom, 15);
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(g.x + 10 + rand() * (g.w - 20));
      const y = g.y + 20 + Math.floor(rand() * 100);
      for (let j = 0; j < 6 + Math.floor(rand() * 8); j++) p.rect(x, y + j, 1, 1, 'rgba(79, 138, 58, 0.3)');
    }
  });

  makeTexture(scene, 'sponge', 16, 10, (p) =>
    drawMap(p, [
      '.gggggggggggggg.',
      'gggdgggggggdgggg',
      'ggggggggggggdggg',
      'yyyyyyyyyyyyyyyy',
      'yhyyyyyhyyyyhyyy',
      'yyyyhyyyyyyyyyhy',
      'yyhyyyyyhyyyyyyy',
      'yyyyyyyyyyhyyyyy',
      'dddddddddddddddd',
      '.dddddddddddddd.',
    ], { g: '#3f8a4f', d: '#2d6a3a', y: '#e8c84a', h: '#b8942a' }));
  const plate = { k: '#0d0a0c', t: '#4a5560', f: '#2b3139', s: '#1d2228' };
  makeTexture(scene, 'btn', 29, 22, (p) =>
    drawMap(p, [
      '.kkkkkkkkkkkkkkkkkkkkkkkkkkk.',
      'kttttttttttttttttttttttttttk',
      ...Array.from({ length: 18 }, () => 'ktffffffffffffffffffffffffsk'),
      'kssssssssssssssssssssssssssk',
      '.kkkkkkkkkkkkkkkkkkkkkkkkkkk.',
    ], plate));
  const c = { k: '#2b3139', w: '#9fb0b8', o: '#d8742c', y: '#f2d23a', g: '#3f8a4f', h: '#b8942a', d: '#9a7a20', e: '#e8c84a' };
  makeTexture(scene, 'icon_feed', 12, 10, (p) =>
    drawMap(p, [
      '...kkkkkk...',
      '..kwwwwwwk..',
      '..kkkkkkkk..',
      '..kooooook..',
      '..kooyyook..',
      '..kooooook..',
      '..kooyyook..',
      '..kooooook..',
      '..kkkkkkkk..',
      '............',
    ], c));
  makeTexture(scene, 'icon_clean', 12, 10, (p) =>
    drawMap(p, [
      '............',
      '.gggggggggg.',
      '.gggggggggg.',
      '.eeeeeeeeee.',
      '.ehheeeehee.',
      '.eeeeheeeee.',
      '.eehheeeheh.',
      '.eeeeeeeeee.',
      '.dddddddddd.',
      '............',
    ], c));
}
