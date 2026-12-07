import { PX } from '../art/pixel.js';
import { MAX_CARS, laneClear, nextCarDelay, planCar, stepCar } from '../systems/cars.js';

export default class Cars {
  constructor(scene, bounds, rand = Math.random) {
    this.scene = scene;
    this.bounds = bounds;
    this.rand = rand;
    this.cars = [];
    this.timer = 1.5;
  }

  update(dtMs) {
    const dt = dtMs / 1000;
    this.timer -= dt;
    if (this.timer <= 0) {
      const plan = planCar(this.rand, this.bounds);
      if (this.cars.length < MAX_CARS && laneClear(this.cars, plan)) {
        plan.sprite = this.scene.add.image(plan.x * PX, plan.feetY * PX, `car-${plan.color}`).setOrigin(0.5, 1).setDepth(9).setFlipX(plan.dir < 0);
        this.cars.push(plan);
      }
      this.timer = nextCarDelay(this.rand);
    }
    this.cars = this.cars.filter((c) => {
      if (stepCar(c, dt)) {
        c.sprite.destroy();
        return false;
      }
      c.sprite.x = c.x * PX;
      return true;
    });
  }
}
