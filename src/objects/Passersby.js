import { PX } from '../art/pixel.js';
import { MAX_WALKERS, nextSpawnDelay, planWalker, stepWalker, walkerFrame } from '../systems/passersby.js';

const FIRST_DELAY = 3;

export default class Passersby {
  constructor(scene, bounds, rand = Math.random) {
    this.scene = scene;
    this.bounds = bounds;
    this.rand = rand;
    this.walkers = [];
    this.timer = FIRST_DELAY;
  }

  spawn() {
    const plan = planWalker(this.rand, this.bounds);
    plan.sprite = this.scene.add.image(plan.x * PX, plan.feetY * PX, `pcat-${plan.variant}-a`).setOrigin(0.5, 1).setDepth(9).setFlipX(plan.dir < 0);
    this.walkers.push(plan);
  }

  update(dtMs) {
    const dt = dtMs / 1000;
    this.timer -= dt;
    if (this.timer <= 0) {
      if (this.walkers.length < MAX_WALKERS) this.spawn();
      this.timer = nextSpawnDelay(this.rand);
    }
    this.walkers = this.walkers.filter((w) => {
      if (stepWalker(w, dt)) {
        w.sprite.destroy();
        return false;
      }
      w.sprite.setTexture(`pcat-${w.variant}-${walkerFrame(w.elapsed)}`);
      w.sprite.x = w.x * PX;
      return true;
    });
  }
}
