import { PX } from '../art/pixel.js';
import { t } from '../i18n/index.js';
import HudButton, { BUTTON } from './HudButton.js';

const BAR = { x: 46, w: 118, h: 6 };
const ROWS = [
  { stat: 'food', label: 'ui.stat.food', y: 191, color: 0xe8913c },
  { stat: 'clean', label: 'ui.stat.clean', y: 200, color: 0x5cc8c0 },
];
const BUTTONS_Y = 210;
const FONT = { fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '9px', color: '#c9b8a0' };

export default class Cabinet {
  constructor(scene, state, tankId, actions) {
    this.state = state;
    this.tankId = tankId;
    this.g = scene.add.graphics().setDepth(30);
    for (const row of ROWS) scene.add.text(16 * PX, (row.y - 1) * PX, t(row.label), FONT).setDepth(30);

    this.buttons = {};
    const defs = [
      ['feed', 'icon_feed', actions.feed],
      ['clean', 'icon_clean', actions.clean],
      ['decor', 'icon_decor', actions.decor],
      ['fish', 'icon_fish', actions.fish],
      ['tank', 'icon_tank', actions.tank],
    ];
    defs.forEach(([key, icon, onClick], i) => {
      this.buttons[key] = new HudButton(scene, { icon, label: t(`ui.btn.${key}`), x: 12 + i * (BUTTON.w + 3), y: BUTTONS_Y, onClick });
    });

    this.draw();
    const off = state.on('stats', (e) => e.tankId === tankId && this.draw());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  }

  draw() {
    const care = this.state.careOf(this.tankId);
    if (!care) return;
    const g = this.g;
    g.clear();
    for (const row of ROWS) {
      g.fillStyle(0x3a2c26, 1).fillRect((BAR.x - 1) * PX, (row.y - 1) * PX, (BAR.w + 2) * PX, (BAR.h + 2) * PX);
      g.fillStyle(0x0d0a0c, 1).fillRect(BAR.x * PX, row.y * PX, BAR.w * PX, BAR.h * PX);
      const filled = Math.round(care[row.stat] * BAR.w);
      if (filled > 0) {
        g.fillStyle(row.color, 1).fillRect(BAR.x * PX, row.y * PX, filled * PX, BAR.h * PX);
        g.fillStyle(0xffffff, 0.22).fillRect(BAR.x * PX, row.y * PX, filled * PX, PX);
      }
    }
  }
}
