import { PX } from '../pixel.js';
import { mixColor } from '../../core/clock.js';

const OX = 2;
const OY = 60;

export const TEAHOUSE = {
  id: 'teahouse',
  x: 2,
  top: OY,
  width: 64,
  height: 120,
  hit: { x: 0, y: 6, w: 64, h: 104 },
  chimney: { x: 49, y: 64 },
  kettle: { x: 18, y: 125 },
  draw(painter, ctx, dark) {
    const r = (x, y, w, h, c, a) => painter.rect(x - OX, y - OY, w, h, c, a);
    const tone = (day, night) => mixColor(day, night, dark);
    const roof = tone('#9a4f4a', '#4a2d36');
    const wall = tone('#b98160', '#5a4036');
    const wallDark = tone('#a06f52', '#4b342c');
    const glass = mixColor('#d9d2b0', '#f4c56e', dark);
    const frame = '#3f2b28';

    r(2, 78, 62, 8, roof);
    r(2, 78, 62, 2, tone('#b3615a', '#5e3a42'));
    r(0, 86, 66, 2, wallDark);
    r(46, 66, 6, 12, tone('#8a4a3a', '#3d2a2e'));
    r(44, 65, 10, 2, tone('#a05a48', '#4b3438'));

    r(4, 88, 56, 82, wall);
    for (let y = 90; y < 168; y += 6) r(4, y, 56, 1, wallDark);

    r(10, 91, 44, 11, tone('#5a3a2c', '#3b271f'));
    r(10, 91, 44, 1, '#7d5a47');
    r(10, 101, 44, 1, tone('#4a2e22', '#2d1d17'));

    const red = tone('#c8514f', '#7a3a42');
    const cream = tone('#efe3c9', '#a89f90');
    for (let i = 0; i < 10; i++) r(8 + i * 3, 104, 3, 6, i % 2 ? cream : red);
    for (let i = 0; i < 10; i++) r(8 + i * 3, 110, 3, 1, i % 2 ? tone('#d8cdb0', '#8a8275') : tone('#a8403f', '#5e2d33'));

    r(8, 110, 32, 37, frame);
    r(10, 112, 28, 33, glass);
    r(10, 112, 28, 4, tone('#c4bc9a', '#e0aa5a'));
    r(11, 138, 26, 7, tone('#c9a56a', '#c58a3c'));
    r(14, 128, 9, 6, '#3a2a2a');
    r(16, 126, 5, 2, '#3a2a2a');
    r(23, 129, 3, 1, '#3a2a2a');
    const cat = tone('#e0883a', '#b86a30');
    r(30, 136, 8, 6, cat);
    r(30, 134, 2, 2, cat);
    r(36, 134, 2, 2, cat);
    r(31, 137, 1, 1, '#2a1c14');
    r(35, 137, 1, 1, '#2a1c14');
    r(23, 112, 1, 33, frame);
    r(7, 147, 34, 3, tone('#8f6650', '#6a4a3a'));

    r(44, 124, 14, 46, tone('#63453a', '#4a332b'));
    r(46, 127, 10, 12, glass);
    r(46, 133, 10, 1, '#4a332b');
    r(54, 150, 1, 2, '#e8c46a');

    if (dark > 0) {
      r(8, 171, 32, 9, '#f4c56e', 0.16 * dark);
      r(46, 171, 10, 9, '#f4c56e', 0.1 * dark);
    }

    ctx.fillStyle = '#e8dcc2';
    ctx.font = 'bold 11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TEA HOUSE', 30 * PX, (96.5 - OY) * PX);
  },
};
