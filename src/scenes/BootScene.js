import { makeAlienTextures } from '../art/alien.js';
import { makeEffectTextures, makeFishTextures } from '../art/effects.js';
import { makeIconTextures } from '../art/icons.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    makeAlienTextures(this);
    makeEffectTextures(this);
    makeFishTextures(this);
    makeIconTextures(this);
    this.scene.start('Street');
  }
}
