import { soundManager } from '../audio/SoundManager.js';
import { COLOR_PALETTES, generateCatSheet } from './BootScene.js';
import { WIDTH, HEIGHT } from '../art/layout.js';
import { t } from '../i18n/index.js';
import { COLORS, FONT } from '../ui/theme.js';

const ACCESSORIES = [
  { key: 'hat', slot: 'head', texture: 'acc_hat' },
  { key: 'ribbon', slot: 'head', texture: 'acc_ribbon' },
  { key: 'crown', slot: 'head', texture: 'acc_crown' },
  { key: 'flower', slot: 'head', texture: 'acc_flower' },
  { key: 'bowtie', slot: 'neck', texture: 'acc_bowtie' },
  { key: 'collar', slot: 'neck', texture: 'acc_collar' },
  { key: 'scarf', slot: 'neck', texture: 'acc_scarf' },
  { key: 'sunglasses', slot: 'eyes', texture: 'acc_sunglasses' },
  { key: 'glasses', slot: 'eyes', texture: 'acc_glasses' },
];

const SLOTS = ['head', 'eyes', 'neck'];
const PREVIEW_SCALE = { kitten: 2.0, young: 2.2, adult: 2.5 };
const OFFSETS = {
  kitten: { head: -62, eyes: -50, neck: -28 },
  young: { head: -76, eyes: -64, neck: -42 },
  adult: { head: -90, eyes: -76, neck: -50 },
};
const PANEL = 0x1e1e3a;

export default class WardrobeScene extends Phaser.Scene {
  constructor() { super({ key: 'WardrobeScene' }); }

  init(data) {
    this._catSprite = data.catSprite;
    this._currentSlots = data.currentSlots || { head: null, neck: null, eyes: null };
    this._ageStage = data.ageStage || 'adult';
    this._currentColor = data.currentColor || 'orange';
    this._onClose = data.onClose || (() => {});
    this._onColorChange = data.onColorChange || (() => {});
    this._slotButtons = {};
    this._colorGroup = null;
    this._previewAccessories = { head: null, neck: null, eyes: null };
  }

  create() {
    const cx = WIDTH / 2;
    const cy = HEIGHT / 2;
    const cardH = 450;
    const top = cy - cardH / 2;
    this._cx = cx;
    this._top = top;

    this.add.rectangle(cx, cy, WIDTH, HEIGHT, 0x000000, 0.75).setInteractive()
      .on('pointerdown', () => this._close());
    this.add.rectangle(cx, cy, 340, cardH, 0x0f0f1e).setStrokeStyle(3, COLORS.accent).setInteractive();

    this.add.text(cx, top + 22, t('wardrobe.title'), {
      fontFamily: FONT, fontSize: '15px', fontStyle: 'bold', color: COLORS.accentText,
    }).setOrigin(0.5);

    this._tabAcc = this._tab(cx - 75, top + 52, t('wardrobe.tabAcc'), 'accessories');
    this._tabColor = this._tab(cx + 75, top + 52, t('wardrobe.tabColor'), 'color');
    this._setTabStyle('accessories');
    this.add.rectangle(cx, top + 72, 310, 1, COLORS.border);

    this._buildPreview(cx, top + 150);
    this._accGroup = this.add.group();
    this._buildAccessoryList(cx, top);
    this._updatePreview();

    this._button(cx - 70, top + cardH - 28, t('wardrobe.clear'), '#e63946', '#1e1e3a', () => this._clearAll());
    this._button(cx + 70, top + cardH - 28, t('wardrobe.close'), '#ffffff', '#457b9d', () => this._close());
    soundManager.playClick();
  }

  _tab(x, y, label, tab) {
    const bg = this.add.rectangle(x, y, 140, 26, PANEL).setStrokeStyle(1, COLORS.border)
      .setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, { fontFamily: FONT, fontSize: '11px', color: COLORS.muted }).setOrigin(0.5);
    bg.on('pointerdown', () => this._switchTab(tab));
    return { bg, text };
  }

  _setTabStyle(active) {
    const on = (tab, isOn) => {
      tab.bg.setFillStyle(isOn ? 0x2a9d8f : PANEL);
      tab.text.setColor(isOn ? '#ffffff' : COLORS.muted);
    };
    on(this._tabAcc, active === 'accessories');
    on(this._tabColor, active === 'color');
  }

  _button(x, y, label, color, background, onClick) {
    return this.add.text(x, y, label, {
      fontFamily: FONT, fontSize: '13px', color, backgroundColor: background, padding: { x: 12, y: 7 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerover', function () { this.setAlpha(0.8); })
      .on('pointerout', function () { this.setAlpha(1); })
      .on('pointerdown', () => { soundManager.playClick(); onClick(); });
  }

  _buildPreview(x, y) {
    this.add.rectangle(x, y, 120, 130, PANEL).setStrokeStyle(2, COLORS.border);
    const scale = PREVIEW_SCALE[this._ageStage] || 2.5;
    this._previewSprite = this.add.sprite(x, y + 38, 'cat_sheet', 0).setScale(scale).setOrigin(0.5, 1);
    this._playPreview();
  }

  _playPreview() {
    if (this.anims.exists('wardrobe_idle')) this.anims.remove('wardrobe_idle');
    this.anims.create({
      key: 'wardrobe_idle',
      frames: [{ key: 'cat_sheet', frame: 0 }, { key: 'cat_sheet', frame: 1 }],
      frameRate: 2, repeat: -1,
    });
    this._previewSprite.play('wardrobe_idle');
  }

  _buildAccessoryList(cx, top) {
    const rows = { head: top + 262, eyes: top + 322, neck: top + 382 };
    SLOTS.forEach((slot) => {
      const y = rows[slot];
      this._accGroup.add(this.add.text(cx - 150, y, t(`wardrobe.${slot}`), {
        fontFamily: FONT, fontSize: '11px', color: COLORS.muted,
      }).setOrigin(0, 0.5));
      this._slotButtons[slot] = [];
      ACCESSORIES.filter((a) => a.slot === slot).forEach((acc, i) => {
        const bx = cx - 76 + i * 52;
        const active = this._currentSlots[slot] === acc.key;
        const bg = this.add.rectangle(bx, y, 46, 38, active ? 0x2a9d8f : PANEL)
          .setStrokeStyle(2, active ? 0xffd166 : COLORS.border).setInteractive({ useHandCursor: true });
        const icon = this.add.image(bx, y, acc.texture).setScale(1.7);
        this._accGroup.addMultiple([bg, icon]);
        bg.on('pointerover', () => {
          if (this._currentSlots[slot] !== acc.key) bg.setFillStyle(0x2d2d55).setStrokeStyle(2, COLORS.accent);
        });
        bg.on('pointerout', () => {
          if (this._currentSlots[slot] !== acc.key) bg.setFillStyle(PANEL).setStrokeStyle(2, COLORS.border);
        });
        bg.on('pointerdown', () => this._toggle(slot, acc, bg));
        this._slotButtons[slot].push({ bg, acc });
      });
    });
  }

  _toggle(slot, acc, bg) {
    soundManager.playClick();
    if (this._currentSlots[slot] === acc.key) {
      this._currentSlots[slot] = null;
      this._catSprite.removeAccessory(slot);
      bg.setFillStyle(PANEL).setStrokeStyle(2, COLORS.border);
    } else {
      this._deselectSlot(slot);
      this._currentSlots[slot] = acc.key;
      this._catSprite.setAccessory(slot, acc.key, acc.texture);
      bg.setFillStyle(0x2a9d8f).setStrokeStyle(2, 0xffd166);
    }
    this._updatePreview();
  }

  _deselectSlot(slot) {
    (this._slotButtons[slot] || []).forEach(({ bg }) => bg.setFillStyle(PANEL).setStrokeStyle(2, COLORS.border));
  }

  _updatePreview() {
    const offsets = OFFSETS[this._ageStage] || OFFSETS.adult;
    const scale = (PREVIEW_SCALE[this._ageStage] || 2.5) * 0.8;
    SLOTS.forEach((slot) => {
      this._previewAccessories[slot]?.destroy();
      this._previewAccessories[slot] = null;
      const def = ACCESSORIES.find((a) => a.key === this._currentSlots[slot]);
      if (!def) return;
      this._previewAccessories[slot] = this.add.image(
        this._previewSprite.x, this._previewSprite.y + offsets[slot], def.texture,
      ).setScale(scale);
    });
  }

  _clearAll() {
    SLOTS.forEach((slot) => {
      this._currentSlots[slot] = null;
      this._catSprite.removeAccessory(slot);
      this._deselectSlot(slot);
    });
    this._updatePreview();
  }

  _switchTab(tab) {
    soundManager.playClick();
    this._setTabStyle(tab);
    this._accGroup.setVisible(tab === 'accessories');
    if (tab === 'color') {
      if (!this._colorGroup) this._createColorPanel();
      this._colorGroup.setVisible(true);
    } else {
      this._colorGroup?.setVisible(false);
    }
  }

  _createColorPanel() {
    const cx = this._cx;
    const top = this._top;
    this._colorGroup = this.add.group();
    this._colorGroup.add(this.add.text(cx, top + 252, t('wardrobe.pickColor'), {
      fontFamily: FONT, fontSize: '12px', color: COLORS.accentText,
    }).setOrigin(0.5));

    const size = 36;
    const gap = 14;
    const perRow = 4;
    const startX = cx - (perRow * size + (perRow - 1) * gap) / 2 + size / 2;
    this._borders = {};
    Object.entries(COLOR_PALETTES).forEach(([key, pal], i) => {
      const sx = startX + (i % perRow) * (size + gap);
      const sy = top + 296 + Math.floor(i / perRow) * (size + gap);
      const active = key === this._currentColor;
      const border = this.add.rectangle(sx, sy, size + 6, size + 6, active ? COLORS.accent : 0x444466)
        .setStrokeStyle(2, active ? 0xffd166 : 0x444466);
      this._borders[key] = border;
      const swatch = this.add.rectangle(sx, sy, size, size, pal.body).setInteractive({ useHandCursor: true });
      this._colorGroup.addMultiple([border, swatch]);
      swatch.on('pointerover', () => { if (key !== this._currentColor) swatch.setScale(1.15); });
      swatch.on('pointerout', () => swatch.setScale(1));
      swatch.on('pointerdown', () => this._pickColor(key));
    });
  }

  _pickColor(key) {
    soundManager.playClick();
    this._currentColor = key;
    Object.entries(this._borders).forEach(([k, border]) => {
      const on = k === key;
      border.setFillStyle(on ? COLORS.accent : 0x444466).setStrokeStyle(2, on ? 0xffd166 : 0x444466);
    });
    this._previewSprite.anims.stop();
    this._catSprite.sprite.anims.stop();
    generateCatSheet(this, key, this._ageStage);
    this._catSprite.sprite.setTexture('cat_sheet', 0);
    this._catSprite._redefineAnimations();
    const state = this._catSprite.state;
    this._catSprite.state = '';
    this._catSprite.setState(state);
    this._previewSprite.setTexture('cat_sheet', 0);
    this._playPreview();
    this._onColorChange(key);
  }

  _close() {
    soundManager.playClick();
    this._onClose(this._currentSlots, this._currentColor);
    this.scene.stop('WardrobeScene');
  }
}
