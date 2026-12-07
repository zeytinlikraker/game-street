import { WIDTH, HEIGHT } from '../art/pixel.js';
import { t } from '../i18n/index.js';
import { isTap } from '../systems/shops.js';

const FONT = 'ui-monospace, Consolas, "Courier New", monospace';
const TOP = 28;
const BAND_TOP = 428;
const DEPTH = 100;
const TAP = 4;
const TEXT = '#e8dcc2';
const DIM = '#8a8aa8';
const GOLD = '#e0c36a';
const BUTTON_W = 66;
const BUTTON_H = 22;

const hex = (color) => Phaser.Display.Color.HexStringToColor(color).color;

export default class Hud {
  constructor(scene, { shops, onMusic, onSfx, onSettings, onLang, onDot, onEnter, onClick }) {
    this.shops = shops;
    this.index = 0;
    const fixed = (obj) => obj.setScrollFactor(0).setDepth(DEPTH);
    const tap = (obj, fn, quiet = false) =>
      obj.on('pointerup', (pointer) => {
        if (!isTap(pointer, TAP)) return;
        if (!quiet) onClick?.();
        fn();
      });
    const label = (x, y, text, size, color) =>
      fixed(scene.add.text(x, y, text, { fontFamily: FONT, fontSize: `${size}px`, color }));

    fixed(scene.add.rectangle(0, 0, WIDTH, TOP, 0x0a0810, 0.5).setOrigin(0)).setInteractive();

    this.note = fixed(scene.add.image(18, TOP / 2, 'icon-note')).setInteractive({ useHandCursor: true });
    tap(this.note, onMusic);
    this.sfx = fixed(scene.add.image(40, TOP / 2, 'icon-sfx')).setInteractive({ useHandCursor: true });
    tap(this.sfx, onSfx);

    this.clock = label(WIDTH / 2, TOP / 2, '', 12, TEXT).setOrigin(0.5);

    this.langs = {};
    [['en', 'EN', 268], ['tr', 'TR', 306]].forEach(([lang, text, x]) => {
      const item = label(x, TOP / 2, text, 12, DIM).setOrigin(0.5).setPadding(6, 6, 6, 6).setInteractive({ useHandCursor: true });
      tap(item, () => onLang(lang));
      this.langs[lang] = item;
    });
    label(287, TOP / 2, '|', 12, DIM).setOrigin(0.5);

    this.gear = fixed(scene.add.image(WIDTH - 18, TOP / 2, 'icon-gear')).setInteractive({ useHandCursor: true });
    tap(this.gear, onSettings);

    this.band = fixed(scene.add.rectangle(0, BAND_TOP, WIDTH, HEIGHT - BAND_TOP, 0x15131c).setOrigin(0)).setInteractive({ useHandCursor: true });
    tap(this.band, () => onEnter(this.index), true);
    this.bandLine = fixed(scene.add.rectangle(0, BAND_TOP, WIDTH, 4, 0x7d5a47).setOrigin(0));

    this.dots = shops.map((_, i) => {
      const x = WIDTH / 2 + (i - (shops.length - 1) / 2) * 18;
      const dot = fixed(scene.add.rectangle(x, BAND_TOP + 9, 6, 6, 0x6a6a80));
      dot.setInteractive(new Phaser.Geom.Rectangle(-6, -6, 18, 18), Phaser.Geom.Rectangle.Contains);
      dot.input.cursor = 'pointer';
      tap(dot, () => onDot(i));
      return dot;
    });

    const y = BAND_TOP + 25;
    this.name = label(16, y, '', 13, '#e8e0c8').setOrigin(0, 0.5).setFontStyle('bold');
    this.button = fixed(scene.add.rectangle(WIDTH - 12 - BUTTON_W / 2, y, BUTTON_W, BUTTON_H, 0x2a2440))
      .setStrokeStyle(2, hex(GOLD))
      .setInteractive({ useHandCursor: true });
    this.button.on('pointerover', () => this.button.setFillStyle(0x3d3260));
    this.button.on('pointerout', () => this.button.setFillStyle(0x2a2440));
    tap(this.button, () => onEnter(this.index), true);
    this.tag = label(WIDTH - 12 - BUTTON_W / 2, y, '', 10, GOLD).setOrigin(0.5);
    this.desc = label(16, y + 16, '', 10, '#9aa4b8').setOrigin(0, 0.5);
  }

  setPalette({ bar, barLine }) {
    this.band.setFillStyle(hex(bar));
    this.bandLine.setFillStyle(hex(barLine));
  }

  setClock(text) {
    this.clock.setText(text);
  }

  setLang(lang) {
    Object.entries(this.langs).forEach(([key, item]) => item.setColor(key === lang ? GOLD : DIM));
  }

  setMusicOn(on) {
    this.note.setTexture(on ? 'icon-note' : 'icon-note-off');
  }

  setSfxOn(on) {
    this.sfx.setTexture(on ? 'icon-sfx' : 'icon-sfx-off');
  }

  setFocus(index) {
    this.index = index;
    const shop = this.shops[index];
    this.name.setText(t(`shop.${shop.id}.name`));
    this.desc.setText(t(`shop.${shop.id}.desc`));
    this.tag.setText(shop.game ? `▶ ${t('hud.enter')}` : '');
    this.button.setVisible(Boolean(shop.game));
    this.button.input.enabled = Boolean(shop.game);
    this.dots.forEach((dot, i) => {
      const focused = i === index;
      dot.setSize(focused ? 8 : 6, focused ? 8 : 6);
      dot.setFillStyle(focused ? hex(GOLD) : 0x6a6a80);
    });
  }

  refreshTexts() {
    this.setFocus(this.index);
  }
}
