import { WIDTH, HEIGHT, PX, ART_WIDTH, ART_HEIGHT, canvasTexture } from '../art/pixel.js';
import { PALETTE } from '../art/palette.js';
import { skyAt, effectiveHour, formatClock, mixColor, gloom } from '../core/clock.js';
import Alien from '../objects/Alien.js';
import TeaHouseLife from '../objects/TeaHouseLife.js';
import PetShopLife from '../objects/PetShopLife.js';
import CatHouseLife from '../objects/CatHouseLife.js';
import { GAMES } from '../data/games.js';
import { gameForFacade, gameLink, isTap } from '../systems/shops.js';
import { nearestShop } from '../systems/focus.js';
import { WORLD_WIDTH, LEFT_PAD } from '../systems/world.js';
import { setLang, onLangChange } from '../i18n/index.js';
import Hud from '../objects/Hud.js';
import Rain from '../objects/Rain.js';
import Lamps from '../objects/Lamps.js';
import Passersby from '../objects/Passersby.js';
import Cars from '../objects/Cars.js';
import { isRaining } from '../systems/weather.js';
import { FACADES } from '../art/facades/index.js';

const FAR_FACTOR = 0.5;
const SIDEWALK_TOP = 170;
const ROAD_TOP = 180;
const ROAD_BOTTOM = 214;
const DRAG_THRESHOLD = 4;
const KEY_SPEED = 6;
const FOLLOW_LERP = 0.08;
const WALK_MARGIN = 10;
const ALIEN_FEET = 179;
const ENTER_DELAY = 280;
const LEAVE_RESET = 1500;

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
    cam.setBounds(-LEFT_PAD * PX, 0, (WORLD_WIDTH + LEFT_PAD) * PX, HEIGHT);
    this.settings = this.registry.get('settings');
    this.settingsPanel = this.registry.get('settingsPanel');
    this.audio = this.registry.get('audio');
    this.shops = FACADES.filter((f) => !f.decor).map((f) => {
      const game = gameForFacade(GAMES, f.id);
      return { id: game ? game.id : f.id, cx: f.x + f.width / 2, game };
    });

    this.sky = this.add.graphics().setScrollFactor(0).setDepth(0);
    this.far = this.add.image(-LEFT_PAD * PX * FAR_FACTOR, 0, '__DEFAULT').setOrigin(0).setScrollFactor(FAR_FACTOR).setDepth(1);
    this.ground = this.add.image(-LEFT_PAD * PX, 0, '__DEFAULT').setOrigin(0).setDepth(2);

    this.facades = FACADES.map((f) => this.add.image(f.x * PX, f.top * PX, '__DEFAULT').setOrigin(0).setDepth(5));
    this.teaHouseLife = new TeaHouseLife(this);
    this.petShopLife = new PetShopLife(this);
    this.catHouseLife = new CatHouseLife(this);
    this.makeShopsClickable();
    this.lamps = new Lamps(this);
    this.passersby = new Passersby(this, [WALK_MARGIN - LEFT_PAD - 10, WORLD_WIDTH + 10]);
    this.cars = new Cars(this, [-LEFT_PAD, WORLD_WIDTH]);
    this.rain = new Rain(this);

    this.alien = new Alien(this, ART_WIDTH / 2, ALIEN_FEET, [WALK_MARGIN - LEFT_PAD, WORLD_WIDTH - WALK_MARGIN], () => this.audio.step());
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

    this.hud = new Hud(this, {
      shops: this.shops,
      onMusic: () => this.settings.set('musicOn', !this.settings.get('musicOn')),
      onSfx: () => this.settings.set('sfxOn', !this.settings.get('sfxOn')),
      onSettings: () => this.settingsPanel.open(),
      onLang: (lang) => this.settings.set('lang', lang),
      onDot: (i) => this.walkToShop(i),
      onEnter: (i) => this.openGame(this.shops[i].game),
      onClick: () => this.audio.click(),
    });
    this.hud.setLang(this.settings.lang);
    this.hud.setMusicOn(this.settings.get('musicOn'));
    this.hud.setSfxOn(this.settings.get('sfxOn'));
    this.focusIndex = -1;

    const unsubSettings = this.settings.onChange((key, value) => {
      if (key === 'lang') {
        setLang(this.settings.lang);
        document.documentElement.lang = this.settings.lang;
        this.hud.setLang(this.settings.lang);
      }
      if (key === 'musicOn') this.hud.setMusicOn(value);
      if (key === 'sfxOn') this.hud.setSfxOn(value);
      if (key === 'time') this.applyTime();
    });
    const onPageShow = (event) => {
      if (event.persisted) this.leaving = false;
    };
    window.addEventListener('pageshow', onPageShow);
    const unsubLang = onLangChange(() => this.hud.refreshTexts());
    this.events.once('shutdown', () => {
      unsubSettings();
      unsubLang();
      window.removeEventListener('pageshow', onPageShow);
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
        this.openGame(game);
      });
    });
  }

  openGame(game) {
    if (!game || this.leaving) return;
    this.leaving = true;
    this.settings.set('lastGame', game.id);
    setTimeout(() => {
      window.location.href = gameLink(game, this.settings.lang);
    }, ENTER_DELAY);
    setTimeout(() => {
      this.leaving = false;
    }, LEAVE_RESET);
    try {
      this.audio.bell();
    } catch {
      /* the bell is a nicety; going to the game must not depend on it */
    }
  }

  walkToShop(index) {
    this.alien.walkTo(this.shops[index].cx);
    this.following = true;
  }

  applyTime() {
    const hour = effectiveHour(new Date(), this.settings.get('time'));
    const { sky, dark } = skyAt(hour);
    const raining = isRaining(new Date());
    const colors = Object.fromEntries(Object.entries(scenePalette(dark)).map(([key, value]) => [key, gloom(value, raining)]));
    this.hud.setClock(formatClock(hour));
    this.audio.setMood({ dark, raining });
    this.rain.setRaining(raining);
    this.lamps.setLight(dark, raining);
    this.hud.setPalette(colors);

    this.sky.clear();
    sky.forEach((color, i) => {
      this.sky.fillStyle(Phaser.Display.Color.HexStringToColor(gloom(color, raining)).color, 1);
      this.sky.fillRect(0, i * 20 * PX, WIDTH, 20 * PX);
    });

    const farWidth = Math.ceil(ART_WIDTH + (WORLD_WIDTH + LEFT_PAD - ART_WIDTH) * FAR_FACTOR);
    canvasTexture(this, 'far', farWidth, ART_HEIGHT, ({ rect }) => {
      for (let x = 0; x < farWidth; x += ART_WIDTH) {
        FAR_BLOCKS.forEach(([bx, bw, top]) => rect(x + bx, top, bw, 100 - top, colors.far));
      }
    });
    this.far.setTexture('far');

    const groundWidth = WORLD_WIDTH + LEFT_PAD;
    canvasTexture(this, 'ground', groundWidth, ROAD_BOTTOM, ({ rect }) => {
      rect(0, SIDEWALK_TOP, groundWidth, 10, colors.side);
      rect(0, SIDEWALK_TOP, groundWidth, 1, colors.sideHi);
      rect(0, ROAD_TOP - 2, groundWidth, 2, colors.curb);
      for (let x = 6; x < groundWidth; x += 14) rect(x, SIDEWALK_TOP + 1, 1, 7, colors.sideDark);
      rect(0, ROAD_TOP, groundWidth, ROAD_BOTTOM - ROAD_TOP, colors.road);
      for (let x = 4; x < groundWidth; x += 22) rect(x, 197, 11, 1, colors.lane);
      if (raining) {
        for (let x = 0; x < groundWidth; x += 26) rect(x + (x % 7), 183 + (x % 5) * 4, 10, 1, '#cfd8f0', 0.14);
        for (let x = 5; x < groundWidth; x += 31) rect(x, 172 + (x % 3) * 2, 8, 1, '#cfd8f0', 0.1);
      }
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
    this.rain.update(delta);
    this.passersby.update(delta);
    this.cars.update(delta);
    const focus = nearestShop(cam.scrollX / PX + ART_WIDTH / 2, this.shops);
    if (focus !== this.focusIndex) {
      if (this.focusIndex !== -1) this.audio.focus();
      this.focusIndex = focus;
      this.hud.setFocus(focus);
    }
    if (this.following) {
      const wanted = this.alien.x * PX - WIDTH / 2;
      cam.scrollX += (wanted - cam.scrollX) * FOLLOW_LERP;
    }
  }
}
