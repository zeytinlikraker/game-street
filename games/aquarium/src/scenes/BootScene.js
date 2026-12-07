import { buildRoomTextures } from '../art/room.js';
import { buildWaterTextures } from '../art/water.js';
import { buildPlantTextures } from '../art/plants.js';
import { buildRockTextures } from '../art/rocks.js';
import { buildBubbleTextures, buildFlakeTextures } from '../art/bubbles.js';
import { buildFishTextures } from '../art/fish.js';
import { buildIconTextures } from '../art/icons.js';
import { buildReefDecorTextures } from '../art/reefDecor.js';
import { buildColdDecorTextures } from '../art/coldDecor.js';
import { buildNightDecorTextures } from '../art/nightDecor.js';
import { buildGlowTextures } from '../art/glow.js';
import { buildSlotTextures } from '../art/slots.js';
import { buildCareTextures } from '../art/care.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    buildRoomTextures(this);
    buildWaterTextures(this);
    buildPlantTextures(this);
    buildRockTextures(this);
    buildBubbleTextures(this);
    buildFlakeTextures(this);
    buildFishTextures(this);
    buildIconTextures(this);
    buildReefDecorTextures(this);
    buildColdDecorTextures(this);
    buildNightDecorTextures(this);
    buildGlowTextures(this);
    buildSlotTextures(this);
    buildCareTextures(this);
    this.scene.start('AquariumScene');
  }
}
