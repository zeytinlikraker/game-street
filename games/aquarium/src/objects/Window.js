import { PX } from '../art/pixel.js';
import { SKY, WINDOW, paintSky } from '../art/cozy.js';
import { weatherFor } from '../systems/weather.js';

const X = 92;
const Y = 2;
const TICK_MS = 150;

export default class Window {
  constructor(scene, lighting) {
    this.lighting = lighting;
    this.weather = weatherFor();
    this.tick = 0;
    this.view = scene.registry.get('skyView');
    scene.add.image((X + WINDOW.skyX) * PX, (Y + WINDOW.skyY) * PX, 'window_view').setOrigin(0).setDepth(3);
    scene.add.image(X * PX, Y * PX, 'window_frame').setOrigin(0).setDepth(4);
    this.draw();
    scene.time.addEvent({ delay: TICK_MS, loop: true, callback: () => this.step() });
  }

  step() {
    this.tick += 1;
    this.draw();
  }

  draw() {
    const { texture, painter } = this.view;
    painter.clear(0, 0, SKY.w, SKY.h);
    paintSky(painter, { period: this.lighting.period, weather: this.weather, tick: this.tick });
    texture.refresh();
  }
}
