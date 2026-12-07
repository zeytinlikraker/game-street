import { PX } from '../art/pixel.js';
import { ALIEN_FRAMES } from '../art/alien.js';
import { stepToward, walkFrameIndex, clampTarget } from '../systems/walk.js';

const SPEED = 42;
const FRAME_TIME = 0.14;
const CYCLE = [ALIEN_FRAMES.walkA, ALIEN_FRAMES.idle, ALIEN_FRAMES.walkB, ALIEN_FRAMES.idle];

export default class Alien {
  constructor(scene, x, feetY, bounds, onStep) {
    this.x = x;
    this.onStep = onStep;
    this.lastIndex = -1;
    this.bounds = bounds;
    this.target = null;
    this.elapsed = 0;
    this.sprite = scene.add.image(x * PX, feetY * PX, ALIEN_FRAMES.idle).setOrigin(0.5, 1).setDepth(10);
  }

  walkTo(x) {
    this.target = clampTarget(x, this.bounds[0], this.bounds[1]);
  }

  update(dtMs) {
    const dt = dtMs / 1000;
    const step = stepToward(this.x, this.target, SPEED, dt);
    this.x = step.x;
    if (step.arrived) this.target = null;
    if (step.dir !== 0) this.sprite.setFlipX(step.dir < 0);
    this.sprite.x = this.x * PX;
    if (step.moving) {
      this.elapsed += dt;
      const index = walkFrameIndex(this.elapsed, FRAME_TIME, CYCLE.length);
      this.sprite.setTexture(CYCLE[index]);
      if (index !== this.lastIndex && CYCLE[index] !== ALIEN_FRAMES.idle) this.onStep?.();
      this.lastIndex = index;
    } else {
      this.elapsed = 0;
      this.lastIndex = -1;
      this.sprite.setTexture(ALIEN_FRAMES.idle);
    }
  }
}
