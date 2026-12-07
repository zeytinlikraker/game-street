import { mixColor } from '../../core/clock.js';

const OX = 200;
const OY = 100;

export const LOT = {
  id: 'lot',
  x: OX,
  top: OY,
  width: 64,
  height: 80,
  lamp: { x: 207, y: 107 },
  draw(painter, ctx, dark) {
    const r = (x, y, w, h, c, a) => painter.rect(x - OX, y - OY, w, h, c, a);
    const tone = (day, night) => mixColor(day, night, dark);
    const pole = tone('#8a8a96', '#4a4a5c');

    r(206, 110, 2, 30, pole);
    r(256, 110, 2, 30, pole);
    r(206, 110, 52, 2, pole);
    r(206, 124, 52, 1, pole);
    for (let i = 0; i < 6; i++) {
      r(208 + i * 4, 112 + i * 2, 2, 2, pole);
      r(246 - i * 4, 112 + i * 2, 2, 2, pole);
    }

    r(216, 112, 1, 4, pole);
    r(247, 112, 1, 4, pole);
    r(212, 116, 40, 16, tone('#3b3a4a', '#25243a'));
    r(212, 116, 40, 1, '#e0c36a');
    r(212, 131, 40, 1, '#e0c36a');
    r(212, 116, 1, 16, '#e0c36a');
    r(251, 116, 1, 16, '#e0c36a');

    const plank = tone('#b8946a', '#6a5240');
    r(202, 140, 60, 30, plank);
    for (let x = 206; x < 262; x += 6) r(x, 140, 1, 30, tone('#a0805a', '#5a4435'));
    r(202, 136, 60, 4, tone('#f2c14e', '#a07f30'));
    for (let x = 202; x < 262; x += 8) r(x, 136, 4, 4, '#2a2a38');

    r(209, 171, 2, 2, '#e8913c');
    r(208, 173, 4, 2, '#e8913c');
    r(208, 173, 4, 1, '#ffffff');
    r(207, 175, 6, 1, tone('#8a4a1a', '#5a2f10'));
    r(250, 171, 2, 2, '#e8913c');
    r(249, 173, 4, 2, '#e8913c');
    r(249, 173, 4, 1, '#ffffff');
    r(248, 175, 6, 1, tone('#8a4a1a', '#5a2f10'));

    ctx.fillStyle = '#e8dcc2';
    ctx.font = 'bold 9px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('COMING SOON', 32 * 2, 24 * 2);
  },
};
