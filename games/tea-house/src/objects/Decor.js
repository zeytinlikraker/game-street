import { PX } from '../art/pixel.js';
import { toNumber } from '../art/palette.js';
import { BULBS, WIRE } from '../art/decor.js';

const SILL = 126;
const YARN_X = 62;
const BOWL_X = 81;
const RADIO_X = 146;

export default class Decor {
  constructor(scene, state, cat) {
    this.scene = scene;
    this.cat = cat;

    const sill = (id, x, depth, bottom = SILL) =>
      scene.add.image(x * PX, bottom * PX, `decor_${id}`).setOrigin(0, 1).setDepth(depth);
    const clickable = (image, onClick) =>
      image.setInteractive({ useHandCursor: true }).on('pointerdown', onClick);

    this.parts = {
      cushion: [sill('cushion', 18, 19, SILL + 1)],
      yarn: [clickable(sill('yarn', YARN_X, 21), () => this.roll())],
      bowl: [clickable(sill('bowl', BOWL_X, 21), () => this.feed())],
      radio: [clickable(sill('radio', RADIO_X, 21), () => this.tune())],
      plant: [scene.add.image(137 * PX, 20 * PX, 'decor_plant').setOrigin(0).setDepth(14)],
      lights: this.createLights(),
    };

    state.on('shop', () => this.apply(state));
    this.apply(state);
  }

  createLights() {
    const wire = this.scene.add.image(WIRE.x * PX, WIRE.y * PX, 'light_wire').setOrigin(0).setDepth(13);
    const bulbs = BULBS.flatMap(({ x, y, color }, i) => {
      const glow = this.scene.add.circle((x + 1.5) * PX, (y + 2) * PX, 9, toNumber(color), 0.16).setDepth(12);
      const bulb = this.scene.add.image(Math.round(x) * PX, y * PX, `bulb_${i}`).setOrigin(0).setDepth(13);
      this.scene.tweens.add({
        targets: glow, alpha: 0.35, duration: 2200 + (i % 5) * 400, delay: i * 230, yoyo: true, repeat: -1, ease: 'Sine.inOut',
      });
      return [glow, bulb];
    });
    return [wire, ...bulbs];
  }

  apply(state) {
    if (!state.hasDecor('radio')) this.stopRadio();
    for (const [id, objects] of Object.entries(this.parts)) {
      objects.forEach((object) => object.setVisible(state.hasDecor(id)));
    }
  }

  roll() {
    const [yarn] = this.parts.yarn;
    if (this.rolling) return;
    this.rolling = true;
    const progress = { x: YARN_X };
    this.scene.tweens.add({
      targets: progress,
      x: YARN_X + 9,
      duration: 700,
      yoyo: true,
      ease: 'Sine.inOut',
      onUpdate: () => {
        const x = Math.round(progress.x);
        yarn.setX(x * PX).setFlipX(x % 4 < 2);
      },
      onComplete: () => {
        yarn.setX(YARN_X * PX).setFlipX(false);
        this.rolling = false;
      },
    });
    this.scene.audio.play('plop');
    if (!this.cat.busy) this.cat.glance();
  }

  feed() {
    if (this.cat.busy) return;
    this.scene.audio.play('tick');
    this.cat.pet();
  }

  tune() {
    const on = this.scene.audio.toggleMusic();
    this.scene.audio.play('tick');
    this.noteTimer?.remove();
    this.noteTimer = null;
    if (!on) return;
    let i = 0;
    this.noteTimer = this.scene.time.addEvent({
      delay: 650,
      loop: true,
      callback: () => {
        const note = this.scene.add.image((RADIO_X + 4 + (i % 3) * 5) * PX, 108 * PX, 'note').setDepth(51);
        this.scene.tweens.add({
          targets: note,
          x: note.x - 14 + (i % 2) * 20,
          y: note.y - 40,
          alpha: 0,
          duration: 1700,
          onComplete: () => note.destroy(),
        });
        i += 1;
      },
    });
  }

  stopRadio() {
    this.scene.audio.stopMusic();
    this.noteTimer?.remove();
    this.noteTimer = null;
  }
}
