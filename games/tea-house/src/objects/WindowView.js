import { toNumber } from '../art/palette.js';
import { PX } from '../art/pixel.js';
import { GLASS, LAMP, STREET_Y, CITY_WINDOWS } from '../art/room.js';
import { SCENERY } from '../data/scenery.js';
import { resolvePeriod } from '../systems/daytime.js';

const between = (min, max) => Phaser.Math.Between(min, max);

export default class WindowView {
  constructor(scene, settings) {
    this.scene = scene;
    this.settings = settings;
    this.period = resolvePeriod(settings.get('scenery'));
    this.look = SCENERY[this.period];
    this.sky = scene.add.image(0, 0, `outside_${this.period}`).setOrigin(0).setDepth(0);
    this.skyFade = scene.add.image(0, 0, `outside_${this.period}`).setOrigin(0).setDepth(0.5).setAlpha(0);

    this.createCityLights();
    this.createLampGlow();
    this.createWalker();

    this.rain = scene.add.graphics().setDepth(4);
    this.drops = Array.from({ length: 70 }, () => this.newDrop(true));
    this.beads = Array.from({ length: 14 }, () => this.newBead(true));

    settings.onChange((key) => {
      if (key === 'scenery') this.sync();
    });
    scene.time.addEvent({ delay: 20000, loop: true, callback: () => this.sync() });
  }

  sync() {
    const period = resolvePeriod(this.settings.get('scenery'));
    if (period === this.period) return;
    this.period = period;
    this.look = SCENERY[period];
    this.skyFade.setTexture(`outside_${period}`).setAlpha(0);
    this.scene.tweens.killTweensOf(this.skyFade);
    this.scene.tweens.add({
      targets: this.skyFade,
      alpha: 1,
      duration: 1500,
      onComplete: () => {
        this.sky.setTexture(`outside_${period}`);
        this.skyFade.setAlpha(0);
      },
    });
    this.applyLights();
    this.applyGlow();
  }

  applyLights() {
    this.lights.forEach((light, i) => {
      this.scene.tweens.killTweensOf(light);
      const alpha = this.look.lit(i) ? this.look.lightAlpha : 0;
      this.scene.tweens.add({ targets: light, alpha, duration: 1500 });
    });
  }

  applyGlow() {
    const [outer, inner] = this.glowCircles;
    const color = toNumber(this.look.lampLight);
    outer.setFillStyle(color, 0.07 * this.look.glow);
    inner.setFillStyle(color, 0.1 * this.look.glow);
  }

  createCityLights() {
    const lights = CITY_WINDOWS.map(([x, y], i) =>
      this.scene.add.image(x * PX, y * PX, 'city_light').setOrigin(0).setDepth(1)
        .setAlpha(this.look.lit(i) ? this.look.lightAlpha : 0));
    this.lights = lights;

    this.scene.time.addEvent({
      delay: 7000,
      loop: true,
      callback: () => {
        if (!this.look.blink) return;
        const light = Phaser.Utils.Array.GetRandom(lights);
        this.scene.tweens.killTweensOf(light);
        this.scene.tweens.add({ targets: light, alpha: light.alpha > 0.4 ? 0 : this.look.lightAlpha, duration: 1500 });
      },
    });
  }

  createLampGlow() {
    const x = (LAMP.x + 1) * PX;
    const y = (LAMP.y + 3) * PX;
    this.glowCircles = [
      this.scene.add.circle(0, 0, 26, toNumber(this.look.lampLight), 0.07),
      this.scene.add.circle(0, 0, 15, toNumber(this.look.lampLight), 0.1),
    ];
    this.applyGlow();
    const glow = this.scene.add.container(x, y, this.glowCircles).setDepth(2);
    this.scene.tweens.add({ targets: glow, alpha: 0.75, duration: 4000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  createWalker() {
    this.walker = this.scene.add.image(0, (STREET_Y + 9) * PX, 'walker')
      .setOrigin(0.5, 1).setDepth(3).setVisible(false);
    this.scheduleWalker(between(6000, 12000));
  }

  scheduleWalker(delay) {
    this.scene.time.delayedCall(delay, () => {
      const goingRight = Math.random() < 0.5;
      const left = (GLASS.x - 14) * PX;
      const right = (GLASS.x + GLASS.w + 14) * PX;
      this.walker.setX(goingRight ? left : right).setFlipX(!goingRight).setVisible(true);
      const progress = { x: this.walker.x };
      this.scene.tweens.add({
        targets: progress,
        x: goingRight ? right : left,
        duration: 22000,
        onUpdate: () => {
          this.walker.x = Math.round(progress.x / PX) * PX;
          this.walker.y = (STREET_Y + 9 + (Math.floor(progress.x / 12) % 2)) * PX;
        },
        onComplete: () => {
          this.walker.setVisible(false);
          this.scheduleWalker(between(25000, 70000));
        },
      });
    });
  }

  newDrop(anywhere) {
    const near = Math.random() < 0.35;
    return {
      x: GLASS.x + between(0, GLASS.w + 20),
      y: GLASS.y + (anywhere ? between(0, GLASS.h) : -between(2, 20)),
      speed: near ? between(95, 120) : between(60, 80),
      length: near ? 5 : 3,
      alpha: near ? 0.45 : 0.25,
    };
  }

  newBead(anywhere) {
    return {
      x: GLASS.x + between(2, GLASS.w - 3),
      y: GLASS.y + between(2, anywhere ? GLASS.h - 8 : GLASS.h / 2),
      wait: between(1, 14),
      trail: 0,
    };
  }

  update(time, delta) {
    const seconds = Math.min(delta, 100) / 1000;
    const pixel = (x, y, h, alpha) => {
      this.rain.fillStyle(toNumber(this.look.rain), alpha);
      this.rain.fillRect(Math.round(x) * PX, Math.round(y) * PX, PX, h * PX);
    };
    this.rain.clear();

    this.drops.forEach((drop, i) => {
      drop.y += drop.speed * seconds;
      drop.x -= drop.speed * seconds * 0.18;
      if (drop.y > GLASS.y + GLASS.h) this.drops[i] = this.newDrop(false);
      pixel(drop.x, drop.y, drop.length, drop.alpha);
    });

    this.beads.forEach((bead, i) => {
      if (bead.wait > 0) {
        bead.wait -= seconds;
      } else {
        bead.y += 9 * seconds;
        bead.trail = Math.min(12, bead.trail + 9 * seconds);
        if (bead.y > GLASS.y + GLASS.h - 2) this.beads[i] = this.newBead(false);
      }
      if (bead.trail >= 1) pixel(bead.x, bead.y - bead.trail, Math.floor(bead.trail), 0.18);
      pixel(bead.x, bead.y, 2, 0.7);
    });
  }
}
