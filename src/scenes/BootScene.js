import { makeAlienTextures } from '../art/alien.js';
import { makeEffectTextures, makeFishTextures, makeWeatherTextures } from '../art/effects.js';
import { makePeopleTextures } from '../art/people.js';
import { makeCarTextures } from '../art/cars.js';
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
    makeWeatherTextures(this);
    makePeopleTextures(this);
    makeCarTextures(this);
    this.scene.start('Street');
  }
}
