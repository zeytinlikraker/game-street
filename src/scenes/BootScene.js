import { makeAlienTextures } from '../art/alien.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    makeAlienTextures(this);
    this.scene.start('Street');
  }
}
