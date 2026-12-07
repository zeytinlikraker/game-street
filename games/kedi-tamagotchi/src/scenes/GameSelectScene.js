import { soundManager } from '../audio/SoundManager.js';
import { WIDTH, HEIGHT } from '../art/layout.js';
import { t } from '../i18n/index.js';
import { COLORS, FONT } from '../ui/theme.js';

const GAMES = [
  { id: 'fish', key: 'FishMiniGame', icon: 'fish', scale: 1.5 },
  { id: 'mouse', key: 'MouseMiniGame', icon: 'mouse_sprite', scale: 2 },
  { id: 'memory', key: 'MemoryMiniGame', icon: 'card_back', scale: 1.1 },
  { id: 'yarn', key: 'YarnMiniGame', icon: 'ball', scale: 1.6 },
  { id: 'tetris', key: 'TetrisMiniGame', icon: 'tb_red', scale: 3 },
  { id: 'fly', key: 'FlyMiniGame', icon: 'fly_sprite', scale: 3 },
  { id: 'milk', key: 'MilkMiniGame', icon: 'milk_glass', scale: 1 },
  { id: 'loot', key: 'LootMiniGame', icon: 'loot_box', scale: 1.3 },
  { id: 'bird', key: 'BirdMiniGame', icon: 'bird_brown', scale: 2.5 },
  { id: 'word', key: 'WordMiniGame', icon: 'ic_word', scale: 1.5 },
];

const descLines = (id) => [1, 2, 3, 4].map((i) => `game.${id}.d${i}`).filter((key) => t(key) !== key).map((key) => t(key));

export default class GameSelectScene extends Phaser.Scene {
  constructor() { super({ key: 'GameSelectScene' }); }

  init(data) {
    this._onSelect = data.onSelect || (() => {});
    this._onCancel = data.onCancel || (() => {});
  }

  create() {
    this.add.rectangle(0, 0, WIDTH, HEIGHT, 0x0f0f1e, 0.97).setOrigin(0, 0);
    this._listGroup = this.add.group();
    this._instrGroup = this.add.group();

    this._listGroup.add(this.add.text(WIDTH / 2, 28, t('select.title'), {
      fontFamily: FONT, fontSize: '20px', fontStyle: 'bold', color: COLORS.accentText,
    }).setOrigin(0.5));

    const cols = 2;
    const btnW = 164;
    const btnH = 70;
    const gapX = 8;
    const gapY = 6;
    const startX = (WIDTH - (cols * btnW + gapX)) / 2;
    const startY = 56;

    GAMES.forEach((game, idx) => {
      const bx = startX + (idx % cols) * (btnW + gapX);
      const by = startY + Math.floor(idx / cols) * (btnH + gapY);
      const bg = this.add.rectangle(bx + btnW / 2, by + btnH / 2, btnW, btnH, 0x1e1e3a)
        .setStrokeStyle(2, COLORS.border).setInteractive({ useHandCursor: true });
      const icon = this.add.image(bx + btnW / 2, by + 24, game.icon).setScale(game.scale);
      const label = this.add.text(bx + btnW / 2, by + 54, t(`game.${game.id}.label`), {
        fontFamily: FONT, fontSize: '12px', color: COLORS.text,
      }).setOrigin(0.5);
      this._listGroup.addMultiple([bg, icon, label]);
      bg.on('pointerover', () => { bg.setFillStyle(0x2d2d55).setStrokeStyle(2, COLORS.accent); label.setColor(COLORS.accentText); });
      bg.on('pointerout', () => { bg.setFillStyle(0x1e1e3a).setStrokeStyle(2, COLORS.border); label.setColor(COLORS.text); });
      bg.on('pointerdown', () => {
        soundManager.playClick();
        this._showInstruction(game);
      });
    });

    const back = this.add.text(WIDTH / 2, HEIGHT - 26, t('mini.back'), {
      fontFamily: FONT, fontSize: '14px', color: COLORS.muted,
      backgroundColor: '#1e1e3a', padding: { x: 18, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this._listGroup.add(back);
    back.on('pointerover', () => back.setColor(COLORS.dangerText));
    back.on('pointerout', () => back.setColor(COLORS.muted));
    back.on('pointerdown', () => {
      soundManager.playClick();
      this._onCancel();
      this.scene.stop('GameSelectScene');
    });
  }

  _showInstruction(game) {
    this._listGroup.getChildren().forEach((c) => c.setVisible(false));
    this._instrGroup.clear(true, true);
    const cx = WIDTH / 2;
    const add = (obj) => { this._instrGroup.add(obj); return obj; };

    add(this.add.rectangle(cx, HEIGHT / 2, 336, 440, 0x0f0f1e).setStrokeStyle(3, COLORS.accent));
    add(this.add.image(cx, 82, game.icon).setScale(game.scale * 1.6));
    add(this.add.text(cx, 122, t(`game.${game.id}.label`).toUpperCase(), {
      fontFamily: FONT, fontSize: '17px', fontStyle: 'bold', color: COLORS.accentText,
    }).setOrigin(0.5));
    add(this.add.rectangle(cx, 142, 260, 2, COLORS.border));
    add(this.add.text(cx, 160, t('select.how'), {
      fontFamily: FONT, fontSize: '11px', color: '#457b9d',
    }).setOrigin(0.5));

    const lines = descLines(game.id);
    lines.forEach((line, i) => {
      add(this.add.text(cx, 190 + i * 26, line, {
        fontFamily: FONT, fontSize: '12px', color: '#cccccc', align: 'center', wordWrap: { width: 300 },
      }).setOrigin(0.5));
    });
    const infoY = 190 + lines.length * 26 + 14;
    add(this.add.text(cx, infoY, t('select.controls', { v: t(`game.${game.id}.controls`) }), {
      fontFamily: FONT, fontSize: '12px', color: '#2a9d8f', align: 'center', wordWrap: { width: 300 },
    }).setOrigin(0.5));
    add(this.add.text(cx, infoY + 22, t('select.duration', { v: t(`game.${game.id}.time`) }), {
      fontFamily: FONT, fontSize: '12px', color: '#2a9d8f',
    }).setOrigin(0.5));

    const start = add(this.add.text(cx, HEIGHT - 84, t('select.start'), {
      fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: '#ffffff',
      backgroundColor: '#e63946', padding: { x: 24, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    this.tweens.add({ targets: start, scaleX: 1.06, scaleY: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    start.on('pointerover', () => start.setColor('#ffd166'));
    start.on('pointerout', () => start.setColor('#ffffff'));
    start.on('pointerdown', () => {
      soundManager.playClick();
      this._onSelect(game.key);
      this.scene.stop('GameSelectScene');
    });

    const back = add(this.add.text(cx, HEIGHT - 40, t('mini.back'), {
      fontFamily: FONT, fontSize: '14px', color: COLORS.muted, padding: { x: 14, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }));
    back.on('pointerover', () => back.setColor(COLORS.dangerText));
    back.on('pointerout', () => back.setColor(COLORS.muted));
    back.on('pointerdown', () => {
      soundManager.playClick();
      this._instrGroup.clear(true, true);
      this._listGroup.getChildren().forEach((c) => c.setVisible(true));
    });
  }
}
