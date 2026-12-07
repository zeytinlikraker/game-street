import { makeTexture, drawMap } from './pixel.js';
import { mix } from './color.js';

export const SKY = { w: 22, h: 7 };
export const WINDOW = { w: 26, h: 11, skyX: 2, skyY: 2 };

const SKIES = {
  morning: ['#e8b9a0', '#a9c8dc'],
  day: ['#6fb6e0', '#a9dcf0'],
  evening: ['#4a3a6a', '#e8845a'],
  night: ['#0c1226', '#1c2a4a'],
};
const CLOUD = { morning: '#f6e4dc', day: '#ffffff', evening: '#f0b090', night: '#34405e' };
const STARS = [[2, 1], [6, 3], [10, 1], [13, 4], [20, 4], [8, 5], [16, 0]];

export function paintSky(p, { period, weather, tick }) {
  const [top, bottom] = SKIES[period];
  for (let y = 0; y < SKY.h; y++) p.rect(0, y, SKY.w, 1, mix(top, bottom, y / (SKY.h - 1)));

  if (period === 'night') {
    STARS.forEach(([x, y], i) => {
      if (Math.floor(tick / 5 + i) % 4 !== 0) p.rect(x, y, 1, 1, 'rgba(255, 255, 255, 0.9)');
    });
    if (weather === 'clear') {
      p.rect(17, 1, 3, 3, '#f2eed0');
      p.rect(18, 1, 2, 2, '#0e1630');
    }
  } else if (weather === 'clear' && period === 'morning') {
    p.rect(3, 4, 3, 2, '#ffe9a0');
  } else if (weather === 'clear' && period === 'evening') {
    p.rect(14, 5, 4, 2, '#ffcf80');
  }

  const drift = Math.floor(tick / 17);
  const cloud = weather === 'rain' ? '#7d8794' : CLOUD[period];
  for (const [offset, y, w] of [[0, 1, 6], [13, 3, 5]]) {
    const x = ((offset + drift) % (SKY.w + 8)) - 6;
    p.rect(x, y, w, 2, cloud);
    p.rect(x + 1, y - 1, w - 2, 1, cloud);
  }

  if (weather === 'rain') {
    p.rect(0, 0, SKY.w, SKY.h, 'rgba(50, 60, 80, 0.4)');
    for (let i = 0; i < 9; i++) {
      const x = (i * 5 + Math.floor(tick / 2)) % SKY.w;
      const y = (tick * 2 + i * 4) % (SKY.h + 2) - 1;
      p.rect(x, y, 1, 2, 'rgba(207, 230, 242, 0.85)');
    }
  }
}

export function buildCozyTextures(scene) {
  const view = makeTexture(scene, 'window_view', SKY.w, SKY.h, () => {});
  const frame = { w: '#a07a60', d: '#4a3229', x: '#33231c' };
  makeTexture(scene, 'window_frame', WINDOW.w, WINDOW.h, (p) => {
    p.rect(0, 0, WINDOW.w, 1, frame.w);
    p.rect(0, 1, WINDOW.w, 9, frame.d);
    for (const [x, y, w, h] of [[2, 2, SKY.w, SKY.h]]) p.clear(x, y, w, h);
    p.rect(12, 2, 1, SKY.h, frame.x);
    p.rect(2, 5, SKY.w, 1, frame.x);
    p.rect(0, 9, WINDOW.w, 2, frame.w);
    p.rect(0, 10, WINDOW.w, 1, frame.x);
  });

  const c = { g: '#4f9a5a', G: '#2f6a3e', h: '#7ec07a', t: '#c8825a', o: '#a8603a' };
  const plant = (shift) => [
    shift ? '....g.g....' : '...g...g...',
    shift ? '...ghghg...' : '....ghg....',
    '.g.gGgGg.g.',
    '.ggggggggg.',
    '..ggggggg..',
    '...ttttt...',
    '...ooooo...',
    '...ooooo...',
    '....ooo....',
  ];
  [0, 1].forEach((i) => makeTexture(scene, `plant_pot_${i}`, 11, 9, (p) => drawMap(p, plant(i), c)));

  const k = { y: '#ffe08a', o: '#ff9a3c', c: '#efe4cf', s: '#cdbfa5', k: '#2b2018', d: '#6a4a3a' };
  const candle = (flame) => [
    flame ? '..y..' : '.....',
    flame ? '.yoy.' : '..y..',
    flame ? '.yoy.' : '.yoy.',
    '..k..',
    '.ccs.',
    '.ccs.',
    '.ccs.',
    'ddddd',
  ];
  [0, 1].forEach((i) => makeTexture(scene, `candle_${i}`, 5, 8, (p) => drawMap(p, candle(i), k)));
  return view;
}
