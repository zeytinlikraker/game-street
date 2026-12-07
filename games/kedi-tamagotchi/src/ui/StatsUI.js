import { WIDTH, HEIGHT, ROOM, HUD_DEPTH, STAT_KEYS, ACTION_IDS } from '../art/layout.js';
import { t } from '../i18n/index.js';
import Button from './Button.js';
import { COLORS, FONT, STAT_COLORS, STAT_ICONS } from './theme.js';

const BAR_W = 100;
const BAR_H = 8;
const ACTION_ICONS = {
  feed: 'ic_hunger', pet: 'ic_heart', play: 'ic_fun', sleep: 'ic_moon',
  bath: 'ic_drop', wake: 'ic_sun', medicine: 'ic_pill',
};
const STAT_CELLS = {
  hunger: [8, 46], happiness: [8, 66], energy: [8, 86],
  cleanliness: [188, 46], fun: [188, 66],
};

export default class StatsUI {
  constructor(scene, { name, onName, onHome, onWardrobe, onMusic, onSettings, onReset, actions }) {
    this.scene = scene;
    this._bars = {};
    this._labels = {};
    this._pulses = {};
    this._buttons = {};
    this._msgTimer = null;
    this._onReset = onReset;

    this._buildPanels();
    this._buildHeader({ name, onName, onHome, onWardrobe, onMusic, onSettings });
    this._buildStats();
    this._buildActions(actions);
    this._buildMessage();
    this._buildConfirm();
  }

  _depth(offset = 0) {
    return HUD_DEPTH + offset;
  }

  _buildPanels() {
    const { scene } = this;
    scene.add.rectangle(0, 0, WIDTH, ROOM.y, COLORS.bg).setOrigin(0).setDepth(this._depth());
    scene.add.rectangle(0, ROOM.y - 2, WIDTH, 2, COLORS.border).setOrigin(0).setDepth(this._depth(1));
    const bottomY = ROOM.y + ROOM.h;
    scene.add.rectangle(0, bottomY, WIDTH, HEIGHT - bottomY, COLORS.bg).setOrigin(0).setDepth(this._depth());
    scene.add.rectangle(0, bottomY, WIDTH, 2, COLORS.border).setOrigin(0).setDepth(this._depth(1));
    scene.add.rectangle(0, 31, WIDTH, 1, COLORS.panelLight).setOrigin(0).setDepth(this._depth(1));
  }

  _buildHeader({ name, onName, onHome, onWardrobe, onMusic, onSettings }) {
    const { scene } = this;
    this._nameText = scene.add.text(8, 15, name, {
      fontFamily: FONT, fontSize: '14px', fontStyle: 'bold', color: COLORS.accentText,
    }).setOrigin(0, 0.5).setDepth(this._depth(2)).setInteractive({ useHandCursor: true });
    this._nameText
      .on('pointerover', () => this._nameText.setColor(COLORS.text))
      .on('pointerout', () => this._nameText.setColor(COLORS.accentText))
      .on('pointerdown', () => {
        scene._uiTriggered = true;
        onName();
      });

    const icon = (x, key, onClick) => new Button(scene, {
      x, y: 15, w: 28, h: 24, icon: key, depth: this._depth(2), onClick,
    });
    this._buttons.home = icon(220, 'ic_home', onHome);
    this._buttons.wardrobe = icon(250, 'ic_wardrobe', onWardrobe);
    this._buttons.music = icon(280, 'ic_note', onMusic);
    this._buttons.settings = icon(310, 'ic_gear', onSettings);
    this._buttons.reset = icon(340, 'ic_reset', () => this._showConfirm());
  }

  _buildStats() {
    const { scene } = this;
    STAT_KEYS.forEach((key) => {
      const [x, y] = STAT_CELLS[key];
      scene.add.image(x + 8, y, STAT_ICONS[key]).setDepth(this._depth(2));
      scene.add.rectangle(x + 22, y, BAR_W, BAR_H + 4, COLORS.panel)
        .setOrigin(0, 0.5).setStrokeStyle(1, COLORS.border).setDepth(this._depth(2));
      this._bars[key] = scene.add.rectangle(x + 24, y, BAR_W - 4, BAR_H, STAT_COLORS[key])
        .setOrigin(0, 0.5).setDepth(this._depth(3));
      this._labels[key] = scene.add.text(x + 22 + BAR_W + 6, y, '100', {
        fontFamily: FONT, fontSize: '10px', color: COLORS.muted,
      }).setOrigin(0, 0.5).setDepth(this._depth(2));
    });

    this._stageText = scene.add.text(188 + 8, 86, '', {
      fontFamily: FONT, fontSize: '10px', color: COLORS.muted,
    }).setOrigin(0, 0.5).setDepth(this._depth(2));
  }

  _buildActions(actions) {
    const w = 46;
    const gap = 4;
    const total = ACTION_IDS.length * w + (ACTION_IDS.length - 1) * gap;
    const startX = (WIDTH - total) / 2 + w / 2;
    ACTION_IDS.forEach((id, i) => {
      this._buttons[id] = new Button(this.scene, {
        x: startX + i * (w + gap),
        y: ROOM.y + ROOM.h + 44,
        w, h: 56,
        icon: ACTION_ICONS[id],
        label: t(`action.${id}`),
        depth: this._depth(2),
        onClick: actions[id],
      });
    });
  }

  _buildMessage() {
    const { scene } = this;
    this._msgBack = scene.add.rectangle(WIDTH / 2, ROOM.y + 22, 100, 24, COLORS.panel, 0.92)
      .setStrokeStyle(2, COLORS.accent).setDepth(this._depth(5)).setAlpha(0);
    this._msgText = scene.add.text(WIDTH / 2, ROOM.y + 22, '', {
      fontFamily: FONT, fontSize: '11px', color: COLORS.text, align: 'center',
      wordWrap: { width: 300 },
    }).setOrigin(0.5).setDepth(this._depth(6)).setAlpha(0);
  }

  _buildConfirm() {
    const { scene } = this;
    const d = this._depth(20);
    const dim = scene.add.rectangle(0, 0, WIDTH, HEIGHT, 0x000000, 0.65)
      .setOrigin(0).setDepth(d).setInteractive();
    dim.on('pointerdown', () => { scene._uiTriggered = true; });
    const box = scene.add.rectangle(WIDTH / 2, HEIGHT / 2, 260, 120, COLORS.panel)
      .setStrokeStyle(2, COLORS.accent).setDepth(d + 1);
    const text = scene.add.text(WIDTH / 2, HEIGHT / 2 - 22, t('ui.resetConfirm'), {
      fontFamily: FONT, fontSize: '12px', color: COLORS.text, align: 'center',
    }).setOrigin(0.5).setDepth(d + 2);
    const yes = new Button(scene, {
      x: WIDTH / 2 - 55, y: HEIGHT / 2 + 30, w: 90, h: 30, label: t('ui.yes'), fontSize: 12,
      depth: d + 2, onClick: () => this._onReset(),
    });
    const no = new Button(scene, {
      x: WIDTH / 2 + 55, y: HEIGHT / 2 + 30, w: 90, h: 30, label: t('ui.no'), fontSize: 12,
      depth: d + 2, onClick: () => this._hideConfirm(),
    });
    this._confirm = [dim, box, text, yes.container, no.container];
    this._hideConfirm();
  }

  _showConfirm() {
    this._confirm.forEach((o) => o.setVisible(true));
    this._confirm[0].setInteractive();
  }

  _hideConfirm() {
    this._confirm.forEach((o) => o.setVisible(false));
    this._confirm[0].disableInteractive();
  }

  setName(name) {
    this._nameText.setText(name);
  }

  setStage(stage) {
    this._stageText.setText(t(`stage.${stage}`));
  }

  setMusicMuted(muted) {
    this._buttons.music.setIcon(muted ? 'ic_note_off' : 'ic_note');
  }

  setSick(sick) {
    this._buttons.medicine.setAlert(sick);
  }

  update(stats) {
    for (const key of STAT_KEYS) {
      const value = Math.max(0, Math.min(100, stats[key]));
      this._bars[key].width = Math.max(0, (BAR_W - 4) * (value / 100));
      this._labels[key].setText(String(Math.round(value)));
      this._setLow(key, value < 25);
    }
  }

  _setLow(key, low) {
    if (!!this._pulses[key] === low) return;
    if (low) {
      this._pulses[key] = this.scene.tweens.add({
        targets: this._bars[key], alpha: 0.45, duration: 300, yoyo: true, repeat: -1,
      });
      return;
    }
    this._pulses[key].remove();
    this._pulses[key] = null;
    this._bars[key].setAlpha(1);
  }

  showMessage(msg, duration = 2000) {
    const { scene } = this;
    this._msgText.setText(msg);
    this._msgBack.setSize(Math.min(330, this._msgText.width + 20), this._msgText.height + 12);
    scene.tweens.killTweensOf([this._msgBack, this._msgText]);
    this._msgBack.setAlpha(0.92);
    this._msgText.setAlpha(1);
    this._msgTimer?.remove();
    this._msgTimer = scene.time.delayedCall(duration, () => {
      scene.tweens.add({ targets: [this._msgBack, this._msgText], alpha: 0, duration: 250 });
    });
  }

  setButtonEnabled(btnId, enabled) {
    this._buttons[btnId.replace('btn-', '')]?.setEnabled(enabled);
  }

  updateSleepButtons(sleeping) {
    this.setButtonEnabled('btn-sleep', !sleeping);
    this.setButtonEnabled('btn-wake', sleeping);
    this.setButtonEnabled('btn-feed', !sleeping);
    this.setButtonEnabled('btn-pet', !sleeping);
    this.setButtonEnabled('btn-play', !sleeping);
    this.setButtonEnabled('btn-bath', !sleeping);
  }
}
