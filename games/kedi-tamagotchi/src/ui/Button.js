import { COLORS, FONT } from './theme.js';

export default class Button {
  constructor(scene, { x, y, w, h, icon, label, fontSize = 9, depth, onClick }) {
    this.scene = scene;
    this.enabled = true;
    this.alerting = false;
    this.onClick = onClick;

    this.back = scene.add.rectangle(0, 0, w, h, COLORS.panel).setStrokeStyle(2, COLORS.border);
    const parts = [this.back];
    if (icon) {
      this.icon = scene.add.image(0, label ? -8 : 0, icon);
      parts.push(this.icon);
    }
    if (label) {
      this.label = scene.add.text(0, icon ? h / 2 - 11 : 0, label, {
        fontFamily: FONT, fontSize: `${fontSize}px`, color: COLORS.text,
      }).setOrigin(0.5);
      parts.push(this.label);
    }
    this.container = scene.add.container(x, y, parts).setDepth(depth);

    this.back.setInteractive({ useHandCursor: true })
      .on('pointerover', () => this.enabled && this.back.setFillStyle(COLORS.panelLight))
      .on('pointerout', () => this.back.setFillStyle(COLORS.panel))
      .on('pointerdown', () => this.press());
  }

  press() {
    this.scene._uiTriggered = true;
    if (!this.enabled) return;
    this.scene.tweens.add({ targets: this.container, scale: 0.92, duration: 60, yoyo: true });
    this.onClick();
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    this.container.setAlpha(enabled ? 1 : 0.4);
  }

  setIcon(key) {
    this.icon?.setTexture(key);
  }

  setLabel(text) {
    this.label?.setText(text);
  }

  setAlert(on) {
    if (on === this.alerting) return;
    this.alerting = on;
    this.back.setStrokeStyle(2, on ? COLORS.danger : COLORS.border);
    this.scene.tweens.killTweensOf(this.container);
    this.container.setScale(1);
    if (on) {
      this.scene.tweens.add({ targets: this.container, scale: 1.08, duration: 450, yoyo: true, repeat: -1 });
    }
  }
}
