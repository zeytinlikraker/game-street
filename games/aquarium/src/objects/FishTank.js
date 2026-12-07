import { PX } from '../art/pixel.js';
import { TANK } from '../art/layout.js';
import { FOOD, createPinch, stepFlakes, nearestFlake, canEat } from '../systems/food.js';
import { isFull, fishLook } from '../systems/care.js';
import Fish from './Fish.js';

const FLOOR = TANK.sandTop + 3;
const DROP_COOLDOWN = 350;

export default class FishTank {
  constructor(scene, state, tankId) {
    this.scene = scene;
    this.state = state;
    this.tankId = tankId;
    this.fish = [];
    this.flakes = [];
    this.sprites = new Map();
    this.lastDrop = -Infinity;

    state.fishOf(tankId).forEach((record) => this.add(record));
    const unsubscribe = [
      state.on('fish', (e) => e.tankId === tankId && (e.action === 'removed' ? this.remove(e.fish) : this.add(e.fish))),
      state.on('food', (e) => e.tankId === tankId && this.drop(e.x)),
    ];
    const onPointer = (pointer) => this.onPointer(pointer);
    scene.input.on('pointerdown', onPointer);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.update, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      unsubscribe.forEach((off) => off());
      scene.input.off('pointerdown', onPointer);
      scene.events.off(Phaser.Scenes.Events.UPDATE, this.update, this);
    });
  }

  add(record) {
    this.fish.push(new Fish(this.scene, record));
  }

  remove(record) {
    const index = this.fish.findIndex((f) => f.record.id === record.id);
    if (index < 0) return;
    this.fish[index].destroy();
    this.fish.splice(index, 1);
  }

  onPointer(pointer) {
    if (this.scene.editing) return;
    const w = TANK.water;
    const x = pointer.x / PX;
    const y = pointer.y / PX;
    if (x < w.x || x > w.x + w.w || y < TANK.glass.y || y > w.y + w.h) return;
    const touched = this.fish.find((f) => f.hits(x, y));
    if (touched) {
      touched.react();
      this.scene.registry.get('audio')?.bubble(true);
      return;
    }
    if (this.scene.time.now - this.lastDrop < DROP_COOLDOWN) return;
    this.lastDrop = this.scene.time.now;
    this.state.feed(this.tankId, x);
  }

  drop(x) {
    const room = FOOD.max - this.flakes.length;
    if (room <= 0) return;
    const created = createPinch(x, TANK.surfaceY + 2, Math.random, Math.min(FOOD.pinch, room));
    for (const flake of created) {
      this.sprites.set(flake, this.scene.add.image(0, 0, Math.random() < 0.6 ? 'flake_a' : 'flake_b').setDepth(11));
    }
    this.flakes.push(...created);
  }

  update(time, delta) {
    const care = this.state.careOf(this.tankId);
    const hungry = !isFull(care);
    const night = this.scene.lighting?.period === 'night';
    const mood = fishLook(care.food);
    const look = { alpha: mood.alpha, speed: mood.speed * (night ? 0.75 : 1) };
    const calm = night ? 1.8 : 1;
    for (const fish of this.fish) {
      if (fish.egg) continue;
      const leader = fish.spec.school ? this.fish.find((o) => o !== fish && !o.egg && o.spec === fish.spec) : null;
      const target = hungry ? nearestFlake(this.flakes, fish.x, fish.y) : null;
      let food = target;
      if (target && canEat(fish, target)) {
        this.flakes = this.flakes.filter((f) => f !== target);
        this.sprites.get(target)?.destroy();
        this.sprites.delete(target);
        this.state.eat(this.tankId, fish.record.id);
        food = null;
      }
      fish.update(delta, { leader, food, look, calm });
    }

    const before = this.flakes;
    this.flakes = stepFlakes(before, delta / 1000, FLOOR);
    const wasted = before.filter((f) => f.settled && !this.flakes.includes(f)).length;
    if (wasted) this.state.waste(this.tankId, wasted);
    for (const [flake, sprite] of this.sprites) {
      if (!this.flakes.includes(flake)) {
        sprite.destroy();
        this.sprites.delete(flake);
        continue;
      }
      sprite.setPosition(Math.round(flake.x) * PX, Math.round(flake.y) * PX);
      sprite.setAlpha(flake.settled ? Math.min(1, FOOD.settleLife - flake.life) : 1);
    }
  }
}
