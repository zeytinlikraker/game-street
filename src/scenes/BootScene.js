import { makeAlienTextures } from '../art/alien.js';
import { makeEffectTextures, makeFishTextures } from '../art/effects.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    makeAlienTextures(this);
    makeEffectTextures(this);
    makeFishTextures(this);
    this.scene.start('Street');
  }
}
