import { PALETTE as C, toNumber } from '../art/palette.js';
import { PX } from '../art/pixel.js';

const FONT = 'ui-monospace, Consolas, monospace';
const CENTER = 90;
const BOTTOM = 78;
const WIDTH_ART = 148;
const TAIL_X = 125;
const PADDING = 4;

export default class SpeechBubble {
  constructor(scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0).setDepth(50).setVisible(false);
  }

  show({ title, body, footer, onClick }) {
    this.hide();
    const style = (color, size) => ({
      fontFamily: FONT,
      fontSize: `${size}px`,
      color,
      wordWrap: { width: (WIDTH_ART - PADDING * 2) * PX },
      lineSpacing: 2,
    });
    const texts = [
      title && this.scene.add.text(0, 0, title, style('#8a5258', 11)),
      this.scene.add.text(0, 0, body, style(C.ink, 12)),
      footer && this.scene.add.text(0, 0, footer, style('#7d6a66', 10)),
    ].filter(Boolean);

    const height = Math.ceil(texts.reduce((sum, text) => sum + text.height + 2, 0) / PX) + PADDING * 2 - 1;
    const left = CENTER - WIDTH_ART / 2;
    const top = BOTTOM - height;

    const frame = this.scene.add.graphics();
    const rect = (x, y, w, h, color) => frame.fillStyle(toNumber(color), 1).fillRect(x * PX, y * PX, w * PX, h * PX);
    rect(left + 1, top, WIDTH_ART - 2, height, C.catLine);
    rect(left, top + 1, WIDTH_ART, height - 2, C.catLine);
    rect(left + 1, top + 1, WIDTH_ART - 2, height - 2, C.bubble);
    for (let i = 0; i < 4; i++) {
      rect(TAIL_X - 4 + i, BOTTOM - 1 + i, 9 - i * 2, 1, C.catLine);
      if (i < 3) rect(TAIL_X - 3 + i, BOTTOM - 1 + i, 7 - i * 2, 1, C.bubble);
    }

    let y = (top + PADDING) * PX;
    for (const text of texts) {
      text.setPosition((left + PADDING) * PX, y);
      y += text.height + 2;
    }

    this.container.add([frame, ...texts]);
    if (onClick) {
      this.container.add(this.scene.add.zone(left * PX, top * PX, WIDTH_ART * PX, height * PX)
        .setOrigin(0)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', onClick));
    }
    this.container.setVisible(true).setAlpha(0);
    this.tween = this.scene.tweens.add({ targets: this.container, alpha: 1, duration: 250 });
  }

  hide() {
    this.tween?.stop();
    this.container.removeAll(true);
    this.container.setVisible(false);
  }
}
