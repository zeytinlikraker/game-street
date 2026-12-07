import { mixColor } from '../../core/clock.js';

const OX = 64;
const OY = 60;

export const PETSHOP = {
  id: 'petshop',
  x: OX,
  top: OY,
  width: 66,
  height: 120,
  hit: { x: 0, y: 14, w: 66, h: 96 },
  tank: { x: 72, y: 110, w: 30, h: 31 },
  bubbles: [76, 88, 96],
  draw(painter, ctx, dark) {
    const r = (x, y, w, h, c, a) => painter.rect(x - OX, y - OY, w, h, c, a);
    const tone = (day, night) => mixColor(day, night, dark);
    const frame = '#14303b';
    const water = tone('#6fd0cc', '#3aa6a4');

    r(64, 76, 66, 7, tone('#2f6b78', '#14303b'));
    r(64, 76, 66, 1, tone('#7fd0cc', '#3f7f8c'));
    r(66, 82, 62, 88, tone('#4fa3ad', '#1f4a58'));
    for (let y = 86; y < 168; y += 8) r(66, y, 62, 1, tone('#448f99', '#1a3f4c'));

    r(70, 84, 54, 14, frame);
    r(70, 84, 54, 1, '#3f7f8c');
    r(74, 89, 5, 3, '#e8913c');
    r(72, 88, 2, 1, '#e8913c');
    r(72, 92, 2, 1, '#e8913c');
    r(77, 89, 1, 1, '#10161b');

    const yellow = tone('#f2c14e', '#a07f30');
    const cream = tone('#fff5d6', '#a89f80');
    for (let i = 0; i < 20; i++) r(68 + i * 3, 100, 3, 6, i % 2 ? cream : yellow);
    for (let i = 0; i < 20; i++) r(68 + i * 3, 106, 3, 1, i % 2 ? tone('#e0d6b8', '#8a8270') : tone('#d4a83e', '#806528'));

    r(70, 108, 34, 41, frame);
    r(72, 110, 30, 37, water);
    r(72, 110, 30, 6, tone('#92e0dc', '#5cc8c0'));
    r(72, 141, 30, 6, tone('#e6d3a0', '#8a7a5a'));
    const stem = tone('#438a57', '#2d6144');
    const leaf = tone('#76b56f', '#438a57');
    r(75, 128, 2, 13, stem);
    r(77, 132, 2, 9, leaf);
    r(97, 126, 2, 15, stem);
    r(95, 133, 2, 8, leaf);
    r(86, 138, 7, 3, '#6a6870');
    r(87, 137, 5, 1, '#8a8890');
    r(69, 149, 36, 3, tone('#6b4a3a', '#4a3229'));

    r(108, 126, 18, 44, tone('#2f6b78', '#14303b'));
    r(110, 129, 14, 15, tone('#a9e3e0', '#5cc8c0'));
    r(110, 136, 14, 1, tone('#2f6b78', '#14303b'));
    r(112, 147, 10, 5, '#e45b5b');
    r(114, 148, 6, 1, '#ffffff');
    r(122, 154, 1, 2, '#e0c36a');

    if (dark > 0) {
      r(70, 171, 34, 9, '#5cc8c0', 0.16 * dark);
      r(108, 171, 16, 9, '#5cc8c0', 0.1 * dark);
    }

    ctx.fillStyle = '#e6f1f2';
    ctx.font = 'bold 11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AQUARIUM', 36 * 2, 31 * 2);
  },
};
