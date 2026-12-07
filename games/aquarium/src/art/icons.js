import { makeTexture, drawMap } from './pixel.js';

export function buildIconTextures(scene) {
  const c = { k: '#2b3139', w: '#9fd0da', b: '#2b6f7e', l: '#cfeaf0', s: '#d9c28f', o: '#e8913c' };
  makeTexture(scene, 'icon_tank', 12, 10, (p) =>
    drawMap(p, [
      'kkkkkkkkkkkk',
      'wbbbbbbbbbbw',
      'wblbbbbbbbbw',
      'wbbbbbbbbbbw',
      'wbbbooobbbbw',
      'wbbbbboobbbw',
      'wbbbbbbbbbbw',
      'wbbbbbbbbbbw',
      'wssssssssssw',
      'wwwwwwwwwwww',
    ], c));
  makeTexture(scene, 'icon_decor', 12, 10, (p) =>
    drawMap(p, [
      'kkkkkkkkkkkk',
      'wbbbbbbbbbbw',
      'wbbbbbbbbbbw',
      'wbgbbbbbbbbw',
      'wbgbgbbbbbbw',
      'wbgbgbbrrbbw',
      'wbggggbrrrbw',
      'wbbbbbbbbbbw',
      'wssssssssssw',
      'wwwwwwwwwwww',
    ], { ...c, g: '#4a8f5a', r: '#7a7880' }));
  makeTexture(scene, 'icon_fish', 12, 10, (p) =>
    drawMap(p, [
      'kkkkkkkkkkkk',
      'wbbbbbbbbbbw',
      'wbbbbbbbbbbw',
      'wbboooobbbbw',
      'wbooooookbbw',
      'wbboooobbbbw',
      'wbbboobbbbbw',
      'wbbbbbbbbbbw',
      'wssssssssssw',
      'wwwwwwwwwwww',
    ], c));
  makeTexture(scene, 'icon_settings', 12, 10, (p) =>
    drawMap(p, [
      '............',
      '.ww.........',
      '.wwwwwwwwww.',
      '.ww.........',
      '............',
      '.......ww...',
      '.wwwwwwwwww.',
      '.......ww...',
      '............',
      '............',
    ], { w: '#9fd0da' }));
  makeTexture(scene, 'icon_home', 12, 10, (p) =>
    drawMap(p, [
      '.....ww.....',
      '....wwww....',
      '...wwwwww...',
      '..wwwwwwww..',
      '.wwwwwwwwww.',
      '..ww.ww.ww..',
      '..ww.ww.ww..',
      '..ww.ww.ww..',
      '..wwwwwwww..',
      '............',
    ], { w: '#9fd0da' }));
}
