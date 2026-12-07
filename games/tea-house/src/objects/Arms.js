import { PALETTE as C, toNumber } from '../art/palette.js';
import { PX } from '../art/pixel.js';
import { mixColors } from '../systems/brew.js';

const SHOULDER = { dx: 15, y: 124 };
const ELBOW = { dx: 18, y: 133 };
const REST_CUP_Y = 122;
const GRIP = { left: -8, right: 7 };

export default class Arms {
  constructor(scene, centerX) {
    this.centerX = centerX;
    this.sleeves = scene.add.graphics().setDepth(44);
    this.hands = scene.add.graphics().setDepth(47);
  }

  hold(look, cupX, cupY, narrow = 0) {
    this.clear();
    const sleeve = mixColors(look.coat, C.ink, 0.12);
    const raised = Math.max(0, REST_CUP_Y - cupY);
    const hands = [
      { side: -1, x: cupX + GRIP.left + narrow, thumb: 3 },
      { side: 1, x: cupX + GRIP.right - narrow, thumb: -2 },
    ];

    for (const [color, size] of [[C.catLine, 8], [sleeve, 6]]) {
      for (const { side, x } of hands) {
        const shoulder = { x: this.centerX + side * SHOULDER.dx, y: SHOULDER.y };
        const elbow = {
          x: this.centerX + side * Math.round(ELBOW.dx - raised * 0.1),
          y: Math.round(ELBOW.y - raised * 0.55),
        };
        this.limb(shoulder, elbow, size, color);
        this.limb(elbow, { x: x + side, y: cupY + 4 }, size, color);
      }
    }
    for (const { x, thumb } of hands) {
      this.rect(this.hands, x - 3, cupY - 2, 6, 7, C.catLine);
      this.rect(this.hands, x - 2, cupY - 1, 4, 5, look.skin);
      this.rect(this.hands, x + thumb - 1, cupY, 3, 3, C.catLine);
      this.rect(this.hands, x + thumb - (thumb > 0 ? 2 : 0), cupY + 1, 3, 1, look.skin);
    }
  }

  limb(from, to, size, color) {
    const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))) || 1;
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(from.x + ((to.x - from.x) * i) / steps);
      const y = Math.round(from.y + ((to.y - from.y) * i) / steps);
      this.rect(this.sleeves, x - size / 2, y - size / 2, size, size, color);
    }
  }

  rect(graphics, x, y, width, height, color) {
    graphics.fillStyle(toNumber(color), 1).fillRect(x * PX, y * PX, width * PX, height * PX);
  }

  clear() {
    this.sleeves.clear();
    this.hands.clear();
  }
}
