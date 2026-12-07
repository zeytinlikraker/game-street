import { WIDTH, HEIGHT } from './art/pixel.js';
import BootScene from './scenes/BootScene.js';
import StreetScene from './scenes/StreetScene.js';

new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  parent: 'game-container',
  backgroundColor: '#14122a',
  pixelArt: true,
  fps: { limit: 30 },
  audio: { noAudio: true },
  input: { windowEvents: false },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, StreetScene],
});
