import { WIDTH, HEIGHT, PX, ART_WIDTH, ART_HEIGHT, canvasTexture } from '../art/pixel.js';
import { PALETTE } from '../art/palette.js';
import { skyAt, hourOf, mixColor } from '../core/clock.js';
import Alien from '../objects/Alien.js';
import TeaHouseLife from '../objects/TeaHouseLife.js';
import PetShopLife from '../objects/PetShopLife.js';
import CatHouseLife from '../objects/CatHouseLife.js';
import { GAMES } from '../data/games.js';
import { gameForFacade, gameLink, isTap } from '../systems/shops.js';
import { FACADES } from '../art/facades/index.js';

const WORLD_SCREENS = 3;
const WORLD_WIDTH = ART_WIDTH * WORLD_SCREENS;
const FAR_FACTOR = 0.5;
const SIDEWALK_TOP = 170;
const ROAD_TOP = 180;
const ROAD_BOTTOM = 214;
const DRAG_THRESHOLD = 4;
const KEY_SPEED = 6;
const FOLLOW_LERP = 0.08;
const WALK_MARGIN = 10;
const ALIEN_FEET = 179;

const FAR_BLOCKS = [
  [0, 14, 76], [14, 10, 70], [24, 16, 80], [44, 12, 72], [56, 18, 78], [78, 12, 68],
  [90, 16, 76], [106, 14, 70], [120, 18, 80], [138, 12, 72], [150, 16, 66], [166, 14, 76],
];

function scenePalette(dark) {
  if (dark >= 0.75) return PALETTE.nightScene;
  if (dark <= 0.25) return PALETTE.day;
  const [from, to] = dark >= 0.5 ? [PALETTE.evening, PALETTE.nightScene] : [PALETTE.day, PALETTE.evening];
  const t = dark >= 0.5 ? (dark - 0.5) / 0.25 : (dark - 0.25) / 0.25;
  return Object.fromEntries(Object.keys(from).map((k) => [k, mixColor(from[k], to[k], t)]));
}

export default class StreetScene extends Phaser.Scene {
  constructor() {
    super('Street');
  }

  create() {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_WIDTH * PX, HEIGHT);

    this.sky = this.add.graphics().setScrollFactor(0).setDepth(0);
    this.far = this.add.image(0, 0, '__DEFAULT').setOrigin(0).setScrollFactor(FAR_FACTOR).setDepth(1);
    this.ground = this.add.image(0, 0, '__DEFAULT').setOrigin(0).setDepth(2);

    this.facades = FACADES.map((f) => this.add.image(f.x * PX, f.top * PX, '__DEFAULT').setOrigin(0).setDepth(5));
    this.teaHouseLife = new TeaHouseLife(this);
    this.petShopLife = new PetShopLife(this);
    this.catHouseLife = new CatHouseLife(this);
    this.makeShopsClickable();

    this.alien = new Alien(this, ART_WIDTH / 2, ALIEN_FEET, [WALK_MARGIN, WORLD_WIDTH - WALK_MARGIN]);
    this.following = true;
    cam.scrollX = this.alien.x * PX - WIDTH / 2;

    this.keys = this.input.keyboard.addKeys({ left: 'LEFT', right: 'RIGHT', a: 'A', d: 'D' });
    this.input.on('pointermove', (pointer) => {
      if (!pointer.isDown) return;
      if (Math.abs(pointer.x - pointer.downX) < DRAG_THRESHOLD && !this.dragging) return;
      this.dragging = true;
      this.following = false;
      cam.scrollX -= (pointer.x - pointer.prevPosition.x) / cam.zoom;
    });
    this.input.on('pointerup', (pointer) => {
      const wasDrag = this.dragging;
      this.dragging = false;
      if (wasDrag || this.input.hitTestPointer(pointer).length) return;
      this.alien.walkTo(pointer.worldX / PX);
      this.following = true;
    });

    this.applyTime();
    this.time.addEvent({ delay: 30000, loop: true, callback: () => this.applyTime() });
  }

  makeShopsClickable() {
    FACADES.forEach((f, i) => {
      const game = gameForFacade(GAMES, f.id);
      if (!game) return;
      const { x, y, w, h } = f.hit;
      this.facades[i].setInteractive(new Phaser.Geom.Rectangle(x * PX, y * PX, w * PX, h * PX), Phaser.Geom.Rectangle.Contains);
      this.facades[i].input.cursor = 'pointer';
      this.facades[i].on('pointerup', (pointer) => {
        if (this.dragging || !isTap(pointer, DRAG_THRESHOLD)) return;
        window.location.href = gameLink(game);
      });
    });
  }

  applyTime() {
    const { sky, dark } = skyAt(hourOf(new Date()));
    const colors = scenePalette(dark);

    this.sky.clear();
    sky.forEach((color, i) => {
      this.sky.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, 1);
      this.sky.fillRect(0, i * 20 * PX, WIDTH, 20 * PX);
    });

    const farWidth = Math.ceil(ART_WIDTH + (WORLD_WIDTH - ART_WIDTH) * FAR_FACTOR);
    canvasTexture(this, 'far', farWidth, ART_HEIGHT, ({ rect }) => {
      for (let x = 0; x < farWidth; x += ART_WIDTH) {
        FAR_BLOCKS.forEach(([bx, bw, top]) => rect(x + bx, top, bw, 100 - top, colors.far));
      }
    });
    this.far.setTexture('far');

    canvasTexture(this, 'ground', WORLD_WIDTH, ROAD_BOTTOM, ({ rect }) => {
      rect(0, SIDEWALK_TOP, WORLD_WIDTH, 10, colors.side);
      rect(0, SIDEWALK_TOP, WORLD_WIDTH, 1, colors.sideHi);
      rect(0, ROAD_TOP - 2, WORLD_WIDTH, 2, colors.curb);
      for (let x = 6; x < WORLD_WIDTH; x += 14) rect(x, SIDEWALK_TOP + 1, 1, 7, colors.sideDark);
      rect(0, ROAD_TOP, WORLD_WIDTH, ROAD_BOTTOM - ROAD_TOP, colors.road);
      for (let x = 4; x < WORLD_WIDTH; x += 22) rect(x, 197, 11, 1, colors.lane);
    });
    this.ground.setTexture('ground');

    FACADES.forEach((f, i) => {
      const key = `facade-${f.id}`;
      canvasTexture(this, key, f.width, f.height, (painter, ctx) => f.draw(painter, ctx, dark));
      this.facades[i].setTexture(key);
    });
    this.teaHouseLife.setDark(dark);
    this.petShopLife.setDark(dark);
    this.catHouseLife.setDark(dark);
  }

  update(_, delta) {
    const cam = this.cameras.main;
    const { left, right, a, d } = this.keys;
    const dir = (right.isDown || d.isDown ? 1 : 0) - (left.isDown || a.isDown ? 1 : 0);
    if (dir !== 0) {
      cam.scrollX += dir * KEY_SPEED;
      this.following = false;
    }
    this.alien.update(delta);
    this.petShopLife.update(delta);
    if (this.following) {
      const wanted = this.alien.x * PX - WIDTH / 2;
      cam.scrollX += (wanted - cam.scrollX) * FOLLOW_LERP;
    }
  }
}
