import { mixColor } from '../../core/clock.js';

const OX = 272;
const OY = 90;

export const PARK = {
  id: 'park',
  decor: true,
  x: OX,
  top: OY,
  width: 58,
  height: 90,
  draw(painter, ctx, dark) {
    const r = (x, y, w, h, c, a) => painter.rect(x - OX, y - OY, w, h, c, a);
    const tone = (day, night) => mixColor(day, night, dark);
    const deep = tone('#2d6144', '#16301f');
    const mid = tone('#438a57', '#245238');
    const light = tone('#76b56f', '#3a7a4a');
    const pale = tone('#a2cf8a', '#4f8f5c');

    const disc = (cx, cy, radius, color) => {
      for (let dy = -radius; dy <= radius; dy++) {
        const half = Math.floor(Math.sqrt(radius * radius - dy * dy));
        r(cx - half, cy + dy, half * 2 + 1, 1, color);
      }
    };

    r(296, 128, 7, 42, tone('#7a5a43', '#4a3229'));
    r(300, 128, 3, 42, tone('#5a4030', '#33231c'));
    r(293, 168, 13, 2, tone('#5a4030', '#33231c'));
    r(298, 140, 4, 1, tone('#5a4030', '#33231c'));

    disc(299, 112, 20, deep);
    disc(297, 110, 17, mid);
    disc(294, 106, 11, light);
    disc(291, 102, 5, pale);
    for (let i = 0; i < 18; i++) {
      r(281 + ((i * 7) % 34), 100 + ((i * 11) % 28), 2, 1, deep);
    }

    const hedge = (x, y, w, h) => {
      r(x, y, w, h, mid);
      r(x, y, w, 3, light);
      for (let i = 0; i < w; i += 2) r(x + i, y + 3 + (i % 4 === 0 ? 1 : 0), 1, 1, light);
      r(x, y + h - 2, w, 2, deep);
    };
    hedge(274, 156, 20, 14);
    hedge(306, 158, 22, 12);
    r(279, 154, 2, 2, tone('#efe3c9', '#8a8478'));
    r(287, 155, 2, 2, tone('#d6405e', '#7a3048'));
    r(311, 156, 2, 2, tone('#f2c14e', '#80652a'));
    r(321, 156, 2, 2, tone('#efe3c9', '#8a8478'));
  },
};
