import { COLOR_PALETTES, DEFAULT_COLOR, generateCatSheet } from './BootScene.js';
import { soundManager } from '../audio/SoundManager.js';
import { WIDTH, HEIGHT } from '../art/layout.js';
import { t, getLanguage } from '../i18n/index.js';
import { namesFor, stepIndex } from '../systems/names.js';
import { COLORS, FONT } from '../ui/theme.js';

const SAVE_KEY = 'kedi_tamagotchi_save';

export default class IntroScene extends Phaser.Scene {
  constructor() {
    super({ key: 'IntroScene' });
  }

  init() {
    this._colorKeys = Object.keys(COLOR_PALETTES);
    this._selectedColor = DEFAULT_COLOR;
    this._names = namesFor(getLanguage());
    this._nameIndex = Phaser.Math.Between(0, this._names.length - 1);
  }

  create() {
    const cx = WIDTH / 2;
    this.add.rectangle(0, 0, WIDTH, HEIGHT, COLORS.bg).setOrigin(0, 0);

    for (let i = 0; i < 30; i++) {
      const star = this.add.rectangle(
        Phaser.Math.Between(10, WIDTH - 10), Phaser.Math.Between(10, HEIGHT - 10),
        2, 2, 0xffffff, Phaser.Math.FloatBetween(0.2, 0.7),
      );
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.1, 0.4),
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1,
      });
    }

    this.add.text(cx, 44, t('intro.title'), {
      fontFamily: FONT, fontSize: '22px', fontStyle: 'bold', color: COLORS.accentText,
    }).setOrigin(0.5);
    this.add.text(cx, 74, t('intro.subtitle'), {
      fontFamily: FONT, fontSize: '13px', color: COLORS.muted,
    }).setOrigin(0.5);

    this._previewSprite = this.add.sprite(cx, 170, 'cat_sheet', 0).setScale(4);
    this._redefineAnims();
    this._previewSprite.play('cat_idle');
    this.tweens.add({
      targets: this._previewSprite, y: 166, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    this._buildColors(cx);
    this._buildNames(cx);
    this._buildStart(cx);

    this._soundInited = false;
    this.input.on('pointerdown', () => {
      if (this._soundInited) return;
      this._soundInited = true;
      soundManager.init();
      soundManager.resume();
      soundManager.startBGM();
    });
  }

  _label(x, y, key) {
    this.add.text(x, y, t(key), {
      fontFamily: FONT, fontSize: '11px', color: COLORS.accentText,
    }).setOrigin(0.5);
  }

  _buildColors(cx) {
    this._label(cx, 250, 'intro.color');
    const count = this._colorKeys.length;
    const size = 26;
    const gap = 8;
    const startX = cx - (count * size + (count - 1) * gap) / 2 + size / 2;
    this._colorBorders = [];
    this._colorKeys.forEach((key, i) => {
      const x = startX + i * (size + gap);
      const border = this.add.rectangle(x, 280, size + 6, size + 6, COLORS.panelLight)
        .setStrokeStyle(2, COLORS.panelLight);
      this._colorBorders.push(border);
      this.add.rectangle(x, 280, size, size, COLOR_PALETTES[key].body)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          this._selectColor(key);
          soundManager.playClick();
        });
    });
    this._updateColorHighlight();
  }

  _buildNames(cx) {
    this._label(cx, 330, 'intro.name');
    const arrow = (x, text, step) => this.add.text(x, 362, text, {
      fontFamily: FONT, fontSize: '26px', fontStyle: 'bold', color: '#457b9d',
      padding: { x: 14, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerover', function () { this.setColor('#f4a261'); })
      .on('pointerout', function () { this.setColor('#457b9d'); })
      .on('pointerdown', () => {
        this._nameIndex = stepIndex(this._nameIndex, step, this._names.length);
        this._nameText.setText(this._names[this._nameIndex]);
        soundManager.playClick();
      });
    arrow(cx - 105, '<', -1);
    arrow(cx + 105, '>', 1);
    this._nameText = this.add.text(cx, 362, this._names[this._nameIndex], {
      fontFamily: FONT, fontSize: '20px', fontStyle: 'bold', color: COLORS.text,
    }).setOrigin(0.5);
  }

  _buildStart(cx) {
    const start = this.add.text(cx, 430, t('intro.start'), {
      fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#e63946', padding: { x: 28, y: 12 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    start.on('pointerover', () => start.setColor('#ffd166'));
    start.on('pointerout', () => start.setColor('#ffffff'));
    start.on('pointerdown', () => this._startGame());
    this.tweens.add({
      targets: start, scaleX: 1.05, scaleY: 1.05, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
  }

  _selectColor(colorKey) {
    this._selectedColor = colorKey;
    this._updateColorHighlight();
    this._previewSprite.stop();
    this._previewSprite.setTexture('__DEFAULT');
    generateCatSheet(this, colorKey, 'kitten');
    this._redefineAnims();
    this._previewSprite.setTexture('cat_sheet', 0);
    this._previewSprite.play('cat_idle');
  }

  _redefineAnims() {
    const anims = this.anims;
    const f = (nums) => nums.map((n) => ({ key: 'cat_sheet', frame: n }));
    ['cat_idle', 'cat_happy', 'cat_hungry', 'cat_sleeping', 'cat_bathing', 'cat_dead', 'cat_tired', 'cat_bored'].forEach((k) => {
      if (anims.exists(k)) anims.remove(k);
    });
    anims.create({ key: 'cat_idle', frames: f([0, 1]), frameRate: 2, repeat: -1 });
    anims.create({ key: 'cat_happy', frames: f([2, 3]), frameRate: 4, repeat: 6 });
    anims.create({ key: 'cat_hungry', frames: f([4, 5]), frameRate: 1, repeat: -1 });
    anims.create({ key: 'cat_sleeping', frames: f([6, 7]), frameRate: 0.5, repeat: -1 });
    anims.create({ key: 'cat_bathing', frames: f([8]), frameRate: 1, repeat: -1 });
    anims.create({ key: 'cat_dead', frames: f([9]), frameRate: 1, repeat: -1 });
    anims.create({ key: 'cat_tired', frames: f([10, 11]), frameRate: 1, repeat: -1 });
    anims.create({ key: 'cat_bored', frames: f([12, 13]), frameRate: 0.8, repeat: -1 });
  }

  _updateColorHighlight() {
    this._colorKeys.forEach((key, i) => {
      const selected = key === this._selectedColor;
      this._colorBorders[i]
        .setFillStyle(selected ? COLORS.accent : COLORS.panelLight)
        .setStrokeStyle(2, selected ? 0xffd166 : COLORS.panelLight);
    });
  }

  _startGame() {
    const name = this._names[this._nameIndex];
    const color = this._selectedColor;
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      stats: { hunger: 80, happiness: 80, energy: 80, cleanliness: 80, fun: 80 },
      sleeping: false,
      savedAt: Date.now(),
      catName: name,
      catColor: color,
      birthDate: new Date().toISOString(),
      totalFeeds: 0, totalPets: 0, totalGames: 0, totalBaths: 0, totalCleans: 0,
    }));
    soundManager.playScore();
    this.scene.start('GameScene', { catName: name, catColor: color });
  }
}
