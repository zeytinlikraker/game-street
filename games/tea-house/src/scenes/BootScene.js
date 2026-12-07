import { buildRoomTextures } from '../art/room.js';
import { buildCatTextures } from '../art/cat.js';
import { buildStoveTextures } from '../art/stove.js';
import { buildIngredientTextures } from '../art/ingredients.js';
import { buildCustomerTextures } from '../art/customers.js';
import { buildIconTextures } from '../art/icons.js';
import { buildCupTextures } from '../art/cups.js';
import { buildDecorTextures } from '../art/decor.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    buildRoomTextures(this);
    buildCatTextures(this);
    buildStoveTextures(this);
    buildIngredientTextures(this);
    buildCustomerTextures(this);
    buildIconTextures(this);
    buildCupTextures(this);
    buildDecorTextures(this);
    this.scene.start('TeaShopScene');
  }
}
