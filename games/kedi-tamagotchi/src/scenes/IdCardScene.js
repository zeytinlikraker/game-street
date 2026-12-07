import { soundManager } from '../audio/SoundManager.js';
import { WIDTH, HEIGHT } from '../art/layout.js';
import { t, getLanguage } from '../i18n/index.js';
import { namesFor, stepIndex } from '../systems/names.js';
import { COLORS, FONT } from '../ui/theme.js';

const SAVE_KEY = 'kedi_tamagotchi_save';
const DAY_MS = 1000 * 60 * 60 * 24;

const STAT_ROWS = [
  { icon: 'ic_hunger', label: 'card.feeds', field: '_totalFeeds' },
  { icon: 'ic_heart', label: 'card.pets', field: '_totalPets' },
  { icon: 'ic_fun', label: 'card.games', field: '_totalGames' },
  { icon: 'ic_drop', label: 'card.baths', field: '_totalBaths' },
  { icon: 'ic_sparkle', label: 'card.cleans', field: '_totalCleans' },
];

export default class IdCardScene extends Phaser.Scene {
  constructor() { super({ key: 'IdCardScene' }); }

  init(data) {
    this._catName = data.catName || namesFor(getLanguage())[0];
    this._catColor = data.catColor || 'orange';
    this._birthDate = data.birthDate || new Date().toISOString();
    this._ageStage = data.ageStage || 'adult';
    this._totalFeeds = data.totalFeeds || 0;
    this._totalPets = data.totalPets || 0;
    this._totalGames = data.totalGames || 0;
    this._totalBaths = data.totalBaths || 0;
    this._totalCleans = data.totalCleans || 0;
  }

  create() {
    const cx = WIDTH / 2;
    const cy = HEIGHT / 2;
    const cardW = 330;
    const cardH = 456;
    const top = cy - cardH / 2;

    this.add.rectangle(cx, cy, WIDTH, HEIGHT, 0x000000, 0.75).setInteractive()
      .on('pointerdown', () => this._close());
    this.add.rectangle(cx, cy, cardW, cardH, 0x0f0f1e).setStrokeStyle(3, COLORS.accent).setInteractive();

    this.add.text(cx, top + 22, t('card.title'), {
      fontFamily: FONT, fontSize: '14px', fontStyle: 'bold', color: COLORS.accentText,
    }).setOrigin(0.5);
    this.add.rectangle(cx, top + 40, cardW - 24, 1, COLORS.border);

    this.add.rectangle(cx, top + 92, 96, 96, 0x1e1e3a).setStrokeStyle(2, COLORS.border);
    const cat = this.add.sprite(cx, top + 96, 'cat_sheet', 0).setScale(2.2);
    if (this.anims.exists('idcard_idle')) this.anims.remove('idcard_idle');
    {
      this.anims.create({
        key: 'idcard_idle',
        frames: [{ key: 'cat_sheet', frame: 0 }, { key: 'cat_sheet', frame: 1 }],
        frameRate: 2, repeat: -1,
      });
    }
    cat.play('idcard_idle');

    const rowX = cx - 140;
    const valueX = cx - 40;
    const rowsTop = top + 162;
    const lineH = 22;
    const birth = new Date(this._birthDate);
    const days = Math.floor((Date.now() - birth) / DAY_MS);
    const ageText = days <= 0 ? t('card.today') : days === 1 ? t('card.day') : t('card.days', { n: days });
    const dateText = `${String(birth.getDate()).padStart(2, '0')}.${String(birth.getMonth() + 1).padStart(2, '0')}.${birth.getFullYear()}`;

    const rows = [
      ['card.name', this._catName],
      ['card.color', t(`color.${this._catColor}`)],
      ['card.stage', t(`stage.${this._ageStage}`)],
      ['card.born', dateText],
      ['card.age', ageText],
    ];
    rows.forEach(([label, value], i) => {
      const y = rowsTop + i * lineH;
      this.add.text(rowX, y, t(label), { fontFamily: FONT, fontSize: '12px', color: COLORS.muted });
      const text = this.add.text(valueX, y, value, { fontFamily: FONT, fontSize: '12px', color: '#ffffff' });
      if (i === 0) this._nameText = text;
    });
    this._buildNamePicker(cx + 50, rowsTop);

    const statY = rowsTop + rows.length * lineH + 10;
    this.add.rectangle(cx, statY - 6, cardW - 24, 1, COLORS.border);
    this.add.text(cx, statY + 8, t('card.stats'), {
      fontFamily: FONT, fontSize: '11px', color: '#457b9d',
    }).setOrigin(0.5);
    STAT_ROWS.forEach((row, i) => {
      const y = statY + 30 + i * 20;
      this.add.image(rowX + 8, y, row.icon);
      this.add.text(rowX + 26, y, `${t(row.label)}: ${this[row.field]}`, {
        fontFamily: FONT, fontSize: '12px', color: '#cccccc',
      }).setOrigin(0, 0.5);
    });

    this.add.text(cx, cy + cardH / 2 - 22, t('card.close'), {
      fontFamily: FONT, fontSize: '14px', color: '#ffffff',
      backgroundColor: '#457b9d', padding: { x: 16, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerover', function () { this.setColor('#ffd166'); })
      .on('pointerout', function () { this.setColor('#ffffff'); })
      .on('pointerdown', () => this._close());
    soundManager.playClick();
  }

  _buildNamePicker(x, y) {
    const names = namesFor(getLanguage());
    let index = names.indexOf(this._catName);
    const arrow = (ax, label, step) => this.add.text(ax, y + 6, label, {
      fontFamily: FONT, fontSize: '16px', fontStyle: 'bold', color: '#457b9d', padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerover', function () { this.setColor('#f4a261'); })
      .on('pointerout', function () { this.setColor('#457b9d'); })
      .on('pointerdown', () => {
        index = index < 0 ? (step > 0 ? 0 : names.length - 1) : stepIndex(index, step, names.length);
        this._rename(names[index]);
      });
    arrow(x + 20, '<', -1);
    arrow(x + 56, '>', 1);
  }

  _rename(name) {
    soundManager.playClick();
    this._catName = name;
    this._nameText.setText(name);
    this.game.events.emit('cat-renamed', name);
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      data.catName = name;
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Rename could not be saved:', e);
    }
  }

  _close() {
    soundManager.playClick();
    this.scene.stop('IdCardScene');
  }
}
