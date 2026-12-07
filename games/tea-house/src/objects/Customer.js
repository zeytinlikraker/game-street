import { PX } from '../art/pixel.js';
import { toNumber } from '../art/palette.js';
import { CUSTOMER_SIZE } from '../art/customers.js';
import { t } from '../i18n/index.js';
import { getCustomer } from '../data/customers.js';
import { getCup } from '../data/cups.js';
import SpeechBubble from './SpeechBubble.js';
import Arms from './Arms.js';

const SEAT_X = 125;
const FLOOR = 134;
const DOOR_X = 168;
const CUP_FROM = { x: 90, y: 176 };
const HANDS = { y: 122 };
const MOUTH = { y: 108 };
const FIRST_ARRIVAL = 2500;
const NEXT_ARRIVAL = [10000, 25000];
const STAY_AFTER_REACTION = 7000;

export default class Customer {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    this.bubble = new SpeechBubble(scene);

    this.body = scene.add.image(0, FLOOR * PX, '__DEFAULT')
      .setOrigin(0.5, 1).setDepth(22).setVisible(false)
      .setInteractive({ useHandCursor: true });
    this.body.on('pointerdown', () => this.tap());

    this.cup = scene.add.image(0, 0, 'held_cup_classic').setDepth(45).setVisible(false);
    this.tea = scene.add.image(0, 0, 'held_tea_classic').setDepth(46).setVisible(false);
    this.arms = new Arms(scene, SEAT_X);

    state.on('visit', (visit) => this.onVisit(visit));
    state.on('hint', () => this.showWish());
    state.on('autoInvite', () => {
      if (!this.state.visit) this.invite(FIRST_ARRIVAL);
    });
    scene.time.addEvent({ delay: 3400, loop: true, callback: () => this.blink() });
    this.invite(FIRST_ARRIVAL);
  }

  invite(delay) {
    this.invitation?.remove();
    if (!this.state.autoInvite) return;
    this.invitation = this.scene.time.delayedCall(delay, () => this.state.callCustomer());
  }

  face(name) {
    this.currentFace = name;
    this.body.setTexture(`customer_${this.state.visit.customerId}_${name}`);
  }

  blink() {
    if (this.state.visit?.phase !== 'waiting') return;
    this.face('blink');
    this.scene.time.delayedCall(160, () => {
      if (this.state.visit?.phase === 'waiting') this.face('idle');
    });
  }

  onVisit(visit) {
    if (!visit) {
      this.body.setVisible(false);
      this.invite(Phaser.Math.Between(...NEXT_ARRIVAL));
      return;
    }
    this[visit.phase](visit);
  }

  arriving() {
    this.invitation?.remove();
    this.face('idle');
    this.body.setPosition(DOOR_X * PX, FLOOR * PX).setAlpha(0).setVisible(true);
    this.walk(SEAT_X, 1, () => this.state.advance('arriving'));
  }

  walk(x, alpha, onComplete) {
    const progress = { x: this.body.x / PX, alpha: this.body.alpha };
    this.scene.tweens.add({
      targets: progress,
      x,
      alpha,
      duration: 1500,
      onUpdate: () => {
        this.body.setPosition(Math.round(progress.x) * PX, (FLOOR + (Math.floor(progress.x / 5) % 2)) * PX);
        this.body.setAlpha(progress.alpha);
      },
      onComplete: () => {
        this.body.y = FLOOR * PX;
        onComplete();
      },
    });
  }

  waiting() {
    this.breathing = this.scene.time.addEvent({
      delay: 1900,
      loop: true,
      callback: () => {
        this.body.y = this.body.y > FLOOR * PX ? FLOOR * PX : (FLOOR + 1) * PX;
      },
    });
    this.showWish();
  }

  showWish() {
    const { customerId, requestId, hinted } = this.state.visit;
    const lines = [t(`request.${requestId}.line1`)];
    if (hinted) lines.push(t(`request.${requestId}.line2`));
    this.bubble.show({
      title: t(`customer.${customerId}`),
      body: lines.join('\n'),
      footer: hinted ? null : t('ui.hint'),
      onClick: hinted ? null : () => this.state.askHint(),
    });
  }

  drinking({ result }) {
    this.breathing?.remove();
    this.body.y = FLOOR * PX;
    this.bubble.hide();

    this.style = getCup(this.state.cupStyle);
    this.cup.setTexture(`held_cup_${this.style.id}`)
      .setPosition(CUP_FROM.x * PX, CUP_FROM.y * PX).setScale(2).setVisible(true);
    this.tea.setTexture(`held_tea_${this.style.id}`).setTint(toNumber(result.color)).setVisible(true);
    this.follow();
    this.scene.tweens.add({
      targets: this.cup,
      x: SEAT_X * PX,
      y: HANDS.y * PX,
      scale: 1,
      duration: 800,
      ease: 'Sine.inOut',
      onUpdate: () => this.follow(),
      onComplete: () => {
        this.holding = true;
        this.follow();
        this.sip(2);
      },
    });
  }

  follow() {
    const { x, y, scale } = this.cup;
    this.tea.setScale(scale).setPosition(x, y);
    if (this.holding) {
      const look = getCustomer(this.state.visit.customerId);
      this.arms.hold(look, Math.round(x / PX), Math.round(y / PX), this.style.narrow);
    }
  }

  sip(times) {
    if (times === 0) {
      this.state.advance('drinking');
      return;
    }
    this.scene.tweens.add({
      targets: this.cup,
      y: MOUTH.y * PX,
      duration: 500,
      hold: 700,
      yoyo: true,
      delay: 300,
      onStart: () => this.face('idle'),
      onYoyo: () => this.scene.audio.play('sip'),
      onUpdate: (tween) => {
        this.follow();
        this.face(this.cup.y < (MOUTH.y + 4) * PX ? 'sip' : 'idle');
      },
      onComplete: () => this.sip(times - 1),
    });
  }

  reacting({ result }) {
    this.face(result.tier);
    const extras = [t('ui.tip', { tip: result.tip })];
    if (result.isNew) extras.push(t('ui.newBlend'));
    this.bubble.show({
      body: t(`reaction.${result.tier}.${Phaser.Math.Between(1, 3)}`),
      footer: extras.join('  ·  '),
      onClick: () => this.leave(),
    });
    this.celebrate(result.tier);
    this.farewell = this.scene.time.delayedCall(STAY_AFTER_REACTION, () => this.leave());
  }

  celebrate(tier) {
    const count = { different: 0, good: 1, perfect: 3 }[tier];
    for (let i = 0; i < count; i++) {
      this.floatAway(this.scene.add.image((SEAT_X - 18 + i * 18) * PX, 94 * PX, 'heart'), i * 250);
    }
  }

  floatAway(image, delay) {
    image.setDepth(51).setAlpha(0);
    this.scene.tweens.add({
      targets: image,
      y: image.y - 36,
      alpha: { from: 1, to: 0 },
      delay,
      duration: 1600,
      onComplete: () => image.destroy(),
    });
  }

  tap() {
    const phase = this.state.visit?.phase;
    if (phase === 'waiting') this.state.askHint();
    if (phase === 'reacting') this.leave();
  }

  leave() {
    this.farewell?.remove();
    this.state.advance('reacting');
  }

  leaving() {
    this.bubble.hide();
    this.cup.setVisible(false);
    this.tea.setVisible(false);
    this.holding = false;
    this.arms.clear();
    this.face('good');
    this.walk(DOOR_X, 0, () => this.state.advance('leaving'));
  }
}
