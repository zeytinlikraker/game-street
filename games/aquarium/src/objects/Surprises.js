import { ring } from './Puff.js';

const MIN_WAIT = 90000;
const MAX_WAIT = 240000;

export default class Surprises {
  constructor(scene, { fishTank }) {
    this.scene = scene;
    this.fishTank = fishTank;
    this.schedule();
  }

  schedule() {
    this.scene.time.addEvent({
      delay: MIN_WAIT + Math.random() * (MAX_WAIT - MIN_WAIT),
      callback: () => {
        this.trigger();
        this.schedule();
      },
    });
  }

  trigger() {
    this.bubbleRing();
  }

  bubbleRing() {
    const swimmers = this.fishTank.fish.filter((f) => !f.egg);
    if (!swimmers.length) return false;
    const fish = swimmers[Math.floor(Math.random() * swimmers.length)];
    const mouth = fish.mouth();
    ring(this.scene, mouth.x, mouth.y - 2);
    this.scene.registry.get('audio')?.bubble(true);
    return true;
  }
}
