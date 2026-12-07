import { mixColor } from '../../core/clock.js';

const OX = -58;
const OY = 36;
const COLS = [-50, -34, -18];
const ROWS = [64, 92, 120];
const LIT = [[1, 0, 1], [0, 1, 1], [1, 1, 0]];

export const APARTMENT = {
  id: 'apartment',
  decor: true,
  x: OX,
  top: OY,
  width: 58,
  height: 144,
  draw(painter, ctx, dark) {
    const r = (x, y, w, h, c, a) => painter.rect(x - OX, y - OY, w, h, c, a);
    const tone = (day, night) => mixColor(day, night, dark);
    const trim = tone('#7a5a4a', '#2e2430');
    const plaster = tone('#c9b99a', '#4a4458');

    r(-35, 38, 16, 2, tone('#6a4a3a', '#2a1d22'));
    r(-34, 40, 14, 12, tone('#9a7a5a', '#4a3a36'));
    r(-34, 44, 14, 1, tone('#7a5c42', '#382b2a'));
    r(-33, 52, 2, 2, trim);
    r(-23, 52, 2, 2, trim);
    r(-12, 42, 1, 10, tone('#5a5a66', '#2a2a36'));
    r(-15, 44, 7, 1, tone('#5a5a66', '#2a2a36'));
    r(-14, 47, 5, 1, tone('#5a5a66', '#2a2a36'));

    r(-58, 52, 58, 6, tone('#8a6a58', '#33262e'));
    r(-58, 52, 58, 1, tone('#a58470', '#42323a'));
    r(-56, 58, 54, 112, plaster);
    r(-56, 58, 54, 2, trim);
    for (let y = 62; y < 168; y += 4) r(-56, y, 54, 1, tone('#bfae8e', '#443e52'), 0.5);

    ROWS.forEach((y, j) => {
      COLS.forEach((x, i) => {
        const lit = LIT[j][i];
        const glass = mixColor(
          lit ? '#cfe0e6' : '#a9c6d6',
          lit ? '#f4c56e' : '#2a3550',
          dark,
        );
        r(x - 1, y - 1, 12, 16, tone('#5a4a4a', '#2a2230'));
        r(x, y, 10, 14, glass);
        r(x + 5, y, 1, 14, tone('#5a4a4a', '#2a2230'));
        r(x - 2, y + 14, 14, 2, trim);
        if (lit && dark < 0.5) r(x, y, 10, 4, tone('#e8a0a0', '#e8a0a0'), 0.45);
      });
    });

    r(-36, 106, 18, 2, trim);
    r(-36, 102, 18, 1, trim);
    [-36, -28, -19].forEach((x) => r(x, 102, 1, 4, trim));
    r(-34, 99, 3, 3, tone('#4a8a50', '#2a5a38'));
    r(-27, 99, 3, 3, tone('#76b56f', '#3f7a48'));
    r(-22, 100, 2, 2, tone('#d6405e', '#8a3048'));

    const line = tone('#5a5a66', '#2a2a36');
    r(-52, 82, 26, 1, line);
    r(-50, 83, 3, 4, tone('#d6405e', '#7a3048'));
    r(-44, 83, 3, 5, tone('#f2c14e', '#80652a'));
    r(-38, 83, 3, 4, tone('#4a8fd6', '#2a4a7a'));
    r(-32, 83, 3, 5, tone('#efe3c9', '#8a8478'));

    r(-14, 124, 7, 6, tone('#b8bcc4', '#5a5e6a'));
    r(-13, 126, 5, 1, tone('#7a7e88', '#3a3e48'));

    r(-52, 148, 10, 12, tone('#5a4a4a', '#2a2230'));
    r(-51, 149, 8, 10, mixColor('#a9c6d6', '#f4c56e', dark));
    r(-34, 144, 14, 26, tone('#5a3a2c', '#33201a'));
    r(-32, 147, 10, 8, mixColor('#a9c6d6', '#f4c56e', dark));
    r(-22, 158, 1, 2, '#e8c46a');
    r(-30, 140, 10, 4, tone('#efe3c9', '#8a8478'));
    r(-27, 141, 4, 2, tone('#7a5a4a', '#33262e'));
    r(-18, 150, 12, 12, tone('#5a4a4a', '#2a2230'));
    r(-17, 151, 10, 10, mixColor('#a9c6d6', '#2a3550', dark));

    if (dark > 0) {
      r(-52, 171, 10, 9, '#f4c56e', 0.1 * dark);
      r(-34, 171, 14, 9, '#f4c56e', 0.12 * dark);
    }
  },
};
