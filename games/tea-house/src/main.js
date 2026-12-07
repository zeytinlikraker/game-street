import { WIDTH, HEIGHT } from './art/pixel.js';
import { PALETTE } from './art/palette.js';
import { t, setLanguage, detectLanguage, getLanguage } from './i18n/index.js';
import BootScene from './scenes/BootScene.js';
import TeaShopScene from './scenes/TeaShopScene.js';

setLanguage(detectLanguage());
document.documentElement.lang = getLanguage();
document.title = t('game.title');

new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  parent: 'game-container',
  backgroundColor: PALETTE.night,
  pixelArt: true,
  fps: { limit: 30 },
  audio: { noAudio: true },
  input: { windowEvents: false },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, TeaShopScene],
});
