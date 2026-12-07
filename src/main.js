import { WIDTH, HEIGHT } from './art/pixel.js';
import BootScene from './scenes/BootScene.js';
import StreetScene from './scenes/StreetScene.js';
import Settings, { safeStorage } from './core/Settings.js';
import Overlay from './ui/Overlay.js';
import SettingsPanel from './ui/SettingsPanel.js';
import AudioEngine from './audio/engine.js';
import { setLang, t } from './i18n/index.js';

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
  callbacks: {
    preBoot: (game) => {
      const settings = new Settings(safeStorage(), navigator.language);
      setLang(settings.lang);
      document.documentElement.lang = settings.lang;
      document.title = t('game.title');
      const overlay = new Overlay(document.getElementById('game-wrapper'));
      game.registry.set('settings', settings);
      game.registry.set('overlay', overlay);
      game.registry.set('settingsPanel', new SettingsPanel(settings, overlay));
      const audio = new AudioEngine(settings);
      audio.listen();
      game.registry.set('audio', audio);
    },
  },
  scene: [BootScene, StreetScene],
});
