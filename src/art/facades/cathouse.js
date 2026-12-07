import { mixColor } from '../../core/clock.js';

const OX = 132;
const OY = 80;

export const CATHOUSE = {
  id: 'cathouse',
  x: OX,
  top: OY,
  width: 52,
  height: 100,
  hit: { x: 2, y: 4, w: 48, h: 96 },
  zzz: { x: 165, y: 104 },
  draw(painter, ctx, dark) {
    const r = (x, y, w, h, c, a) => painter.rect(x - OX, y - OY, w, h, c, a);
    const tone = (day, night) => mixColor(day, night, dark);
    const roof = tone('#6b4a7c', '#2c1d3a');
    const roofLine = tone('#5a3d6a', '#241730');
    const frame = tone('#2b1d3a', '#1a1024');
    const glass = mixColor('#e8d0f0', '#f0b8e8', dark);

    for (let i = 0; i < 12; i++) {
      const half = i * 2 + 4;
      r(158 - half, 85 + i, half * 2, 1, i % 3 === 2 ? roofLine : roof);
    }
    r(134, 96, 48, 1, tone('#8a63a0', '#3d2a50'));

    r(136, 97, 46, 73, tone('#b07aa0', '#4a2f5a'));
    for (let y = 101; y < 168; y += 8) r(136, y, 46, 1, tone('#9c6a8d', '#3f274e'));
    r(136, 97, 46, 2, tone('#8a5a80', '#38224a'));

    r(149, 100, 18, 20, frame);
    r(151, 102, 14, 16, glass);
    r(151, 102, 14, 3, tone('#d4b8e0', '#e0a0d8'));
    const cat = tone('#e0883a', '#b86a30');
    r(154, 111, 9, 6, cat);
    r(154, 109, 2, 2, cat);
    r(161, 109, 2, 2, cat);
    r(155, 112, 2, 1, '#2a1c14');
    r(159, 112, 2, 1, '#2a1c14');
    r(158, 102, 1, 16, frame);
    r(148, 120, 20, 2, tone('#6b4a7c', '#3d2a50'));

    r(148, 134, 18, 36, tone('#4a2f5a', '#2f1d3d'));
    r(150, 137, 14, 9, glass);
    r(156, 137, 2, 9, frame);
    r(152, 160, 5, 7, tone('#3a2448', '#22152e'));
    r(153, 161, 3, 5, '#1a1024');
    r(162, 152, 1, 2, '#e8c46a');

    if (dark > 0) {
      r(148, 171, 18, 9, '#f0b8e8', 0.14 * dark);
    }
  },
};
