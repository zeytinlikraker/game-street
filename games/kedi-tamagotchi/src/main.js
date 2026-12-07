import { WIDTH, HEIGHT } from './art/layout.js';
import { t, setLanguage, getLanguage, detectLanguage } from './i18n/index.js';
import BootScene from './scenes/BootScene.js';
import IntroScene from './scenes/IntroScene.js';
import GameScene from './scenes/GameScene.js';
import GameSelectScene from './scenes/GameSelectScene.js';
import FishMiniGame from './scenes/FishMiniGame.js';
import MouseMiniGame from './scenes/MouseMiniGame.js';
import MemoryMiniGame from './scenes/MemoryMiniGame.js';
import YarnMiniGame from './scenes/YarnMiniGame.js';
import TetrisMiniGame from './scenes/TetrisMiniGame.js';
import FlyMiniGame from './scenes/FlyMiniGame.js';
import MilkMiniGame from './scenes/MilkMiniGame.js';
import LootMiniGame from './scenes/LootMiniGame.js';
import BirdMiniGame from './scenes/BirdMiniGame.js';
import DreamMiniGame from './scenes/DreamMiniGame.js';
import IdCardScene from './scenes/IdCardScene.js';
import WardrobeScene from './scenes/WardrobeScene.js';
import WordMiniGame from './scenes/WordMiniGame.js';

setLanguage(detectLanguage());
document.documentElement.lang = getLanguage();
document.title = t('game.title');

const config = {
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  parent: 'game-container',
  backgroundColor: '#16213e',
  pixelArt: true,
  antialias: false,
  fps: { limit: 30 },
  audio: { noAudio: true },
  input: { windowEvents: false },
  scene: [
    BootScene, IntroScene, GameScene, GameSelectScene,
    FishMiniGame, MouseMiniGame, MemoryMiniGame, YarnMiniGame,
    TetrisMiniGame, FlyMiniGame, MilkMiniGame, LootMiniGame, BirdMiniGame,
    DreamMiniGame, IdCardScene, WardrobeScene, WordMiniGame,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

const game = new Phaser.Game(config);

window.catGame = game;
