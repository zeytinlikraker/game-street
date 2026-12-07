import { WIDTH, HEIGHT } from './art/pixel.js';
import { PALETTE } from './art/palette.js';
import { t, setLanguage, detectLanguage, getLanguage } from './i18n/index.js';
import BootScene from './scenes/BootScene.js';
import AquariumScene from './scenes/AquariumScene.js';
import { createState, safeStorage } from './core/setup.js';
import Overlay from './ui/Overlay.js';
import Settings from './core/Settings.js';
import AudioEngine from './audio/engine.js';
import Toast from './ui/Toast.js';
import { watchTitle } from './ui/pageTitle.js';

setLanguage(detectLanguage());
document.documentElement.lang = getLanguage();
document.title = t('game.title');

new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  parent: 'game-container',
  backgroundColor: PALETTE.deep,
  pixelArt: true,
  fps: { limit: 30 },
  audio: { noAudio: true },
  input: { windowEvents: false },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  callbacks: {
    preBoot: (game) => {
      const storage = safeStorage();
      const state = createState(storage);
      game.registry.set('state', state);
      watchTitle(state);
      const settings = new Settings(storage);
      game.registry.set('settings', settings);
      game.registry.set('audio', new AudioEngine(settings));
      game.registry.set('overlay', new Overlay(document.getElementById('game-wrapper')));
      game.registry.set('toast', new Toast(document.getElementById('game-wrapper')));
    },
  },
  scene: [BootScene, AquariumScene],
});
