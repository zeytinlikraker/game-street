import { makeTexture, PX } from '../art/pixel.js';
import { drawCup, CUP_SIZE } from '../art/cups.js';
import { toNumber } from '../art/palette.js';
import { getCup } from '../data/cups.js';
import { liquidColor, mixColors, WATER_COLOR } from '../systems/brew.js';

const CENTER = 90;
const BOTTOM = 191;
const LEFT = CENTER - CUP_SIZE.w / 2;
const TOP = BOTTOM - CUP_SIZE.h;
const SPOUT = { x: 97, y: 159 };
const POUR_MS = 1300;
const POUR_ANGLE = -20;

export default class Cup {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    this.view = { level: 0, color: null, additions: [] };
    this.inFlight = new Set();

    this.canvas = makeTexture(scene, 'cup_view', CUP_SIZE.w, CUP_SIZE.h, () => {});
    scene.add.image(LEFT * PX, TOP * PX, 'cup_view').setOrigin(0).setDepth(32);
    this.stream = scene.add.graphics().setDepth(41);
    scene.time.addEvent({ delay: 420, loop: true, callback: () => this.steam() });
    state.on('cup', (change) => this.onChange(change));
    state.on('shop', () => this.draw());
    this.draw();
  }

  draw() {
    const { texture, painter } = this.canvas;
    texture.context.clearRect(0, 0, texture.width, texture.height);
    drawCup(painter, getCup(this.state.cupStyle), this.view);
    texture.refresh();
  }

  onChange({ action, id }) {
    if (action === 'prepared') this.remake();
    else if (action === 'served') this.handOver();
    else if (action === 'emptied') this.drain();
    else if (action === 'base') this.pour();
    else if (action === 'added') this.drop(id);
    else if (action === 'removed') this.refresh();
  }

  visibleColor() {
    const { base, additions } = this.state.cup;
    return liquidColor({ base, additions: additions.filter((id) => !this.inFlight.has(id)) });
  }

  refresh() {
    this.view.additions = this.state.cup.additions.filter((id) => !this.inFlight.has(id));
    const target = this.visibleColor();
    this.colorTween?.stop();
    if (!target || !this.view.color || this.pourTween?.isPlaying()) {
      if (target) this.view.color = target;
      this.draw();
      return;
    }
    const from = this.view.color;
    this.colorTween = this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 500,
      onUpdate: (tween) => {
        this.view.color = mixColors(from, target, tween.getValue());
        this.draw();
      },
    });
  }

  animateLevel(to, duration, onUpdate, onComplete) {
    this.pourTween?.stop();
    this.pourTween = this.scene.tweens.addCounter({
      from: this.view.level,
      to,
      duration,
      onUpdate: (tween) => {
        this.view.level = tween.getValue();
        onUpdate?.(tween.progress);
        this.draw();
      },
      onComplete,
    });
  }

  pour() {
    if (this.view.level > 0.95) {
      this.refresh();
      return;
    }
    this.stopPouring();
    this.scene.stove.flyTo(SPOUT, POUR_ANGLE, () => this.fill());
  }

  fill() {
    const target = this.visibleColor();
    if (!target) return;
    this.view.color = WATER_COLOR;
    this.view.additions = this.state.cup.additions.filter((id) => !this.inFlight.has(id));
    this.stopPourSound = this.scene.audio.play('pour', POUR_MS / 1000);
    this.animateLevel(1, POUR_MS, (progress) => {
      this.view.color = mixColors(WATER_COLOR, this.visibleColor() ?? target, Math.min(1, progress * 1.4));
      this.drawStream(mixColors(WATER_COLOR, this.visibleColor() ?? target, 0.35));
    }, () => {
      this.stopPouring();
      this.scene.stove.goHome();
      this.refresh();
    });
  }

  stopPouring() {
    this.pourTween?.stop();
    this.stopPourSound?.();
    this.stopPourSound = null;
    this.stream.clear();
  }

  drawStream(color) {
    this.stream.clear().fillStyle(toNumber(color), 0.85);
    const endY = TOP + 15;
    for (let y = SPOUT.y; y < endY; y++) {
      const x = Math.round(SPOUT.x - 1 - Math.sqrt((y - SPOUT.y) / (endY - SPOUT.y)) * 4);
      this.stream.fillRect(x * PX, y * PX, 2 * PX, PX);
    }
  }

  drop(id) {
    this.inFlight.add(id);
    const from = this.scene.shelf.positionOf(id);
    const icon = this.scene.add.image(from.x, from.y, `icon_${id}`).setDepth(43);
    const progress = { t: 0 };
    this.scene.tweens.add({
      targets: progress,
      t: 1,
      duration: 480,
      ease: 'Sine.in',
      onUpdate: () => {
        icon.x = Phaser.Math.Linear(from.x, CENTER * PX, progress.t);
        icon.y = Phaser.Math.Linear(from.y, (TOP + 14) * PX, progress.t) - Math.sin(progress.t * Math.PI) * 60;
      },
      onComplete: () => {
        icon.destroy();
        this.inFlight.delete(id);
        this.refresh();
      },
    });
  }

  drain() {
    this.colorTween?.stop();
    this.stopPouring();
    this.scene.stove.goHome();
    this.view.additions = [];
    this.animateLevel(0, 450, null, () => {
      this.view.color = null;
      this.draw();
    });
    this.draw();
  }

  handOver() {
    this.clearView();
    this.scene.stove.goHome();
  }

  remake() {
    this.clearView();
    this.inFlight.clear();
    this.pour();
  }

  clearView() {
    this.colorTween?.stop();
    this.stopPouring();
    this.view = { level: 0, color: null, additions: [] };
    this.draw();
  }

  steam() {
    const { base, additions } = this.state.cup;
    if (!base || additions.includes('ice') || this.view.level < 0.6) return;
    const puff = this.scene.add.image((CENTER + Phaser.Math.Between(-7, 7)) * PX, (TOP + 11) * PX, 'dot')
      .setDepth(33).setAlpha(0.45);
    this.scene.tweens.add({
      targets: puff,
      x: puff.x + Phaser.Math.Between(-10, 10),
      y: puff.y - Phaser.Math.Between(28, 44),
      alpha: 0,
      duration: 2200,
      onComplete: () => puff.destroy(),
    });
  }
}
