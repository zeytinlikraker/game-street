import { PALETTE as C } from '../art/palette.js';
import { WIDTH, PX } from '../art/pixel.js';
import { t } from '../i18n/index.js';
import WindowView from '../objects/WindowView.js';
import Cat from '../objects/Cat.js';
import Stove from '../objects/Stove.js';
import Cup from '../objects/Cup.js';
import Shelf from '../objects/Shelf.js';
import Button from '../objects/Button.js';
import InfoLine from '../objects/InfoLine.js';
import CoinCounter from '../objects/CoinCounter.js';
import Customer from '../objects/Customer.js';
import HudControls from '../objects/HudControls.js';
import SettingsPanel from '../ui/SettingsPanel.js';
import Notebook from '../ui/Notebook.js';
import Shop from '../ui/Shop.js';
import Decor from '../objects/Decor.js';
import AudioManager from '../audio/AudioManager.js';
import { wireSounds } from '../audio/wireSounds.js';
import GameState from '../core/GameState.js';
import Settings, { defaultStorage } from '../core/Settings.js';
import SaveManager from '../core/SaveManager.js';
import { isEmpty } from '../systems/brew.js';
import { catTexture } from '../art/cat.js';

export default class TeaShopScene extends Phaser.Scene {
  constructor() {
    super('TeaShopScene');
  }

  create() {
    this.settings = new Settings();
    this.audio = new AudioManager(this.settings);
    this.audio.listen();
    this.windowView = new WindowView(this, this.settings);
    this.add.image(0, 0, 'room').setOrigin(0).setDepth(10);
    this.add.text(WIDTH / 2, 10 * PX, t('game.title'), {
      fontFamily: 'ui-monospace, Consolas, monospace',
      fontSize: '16px',
      color: C.cream,
    }).setOrigin(0.5).setDepth(11);

    const saves = new SaveManager(defaultStorage());
    const state = new GameState(saves.load());
    saves.attach(state);
    new Decor(this, state, new Cat(this, state));
    this.createWorkbench(state);
  }

  createWorkbench(state) {
    state.autoInvite = this.settings.get('autoInvite');
    wireSounds(state, this.audio);
    this.settings.onChange((key, value) => {
      if (key === 'autoInvite') state.setAutoInvite(value);
    });
    this.stove = new Stove(this);
    new Cup(this, state);
    const info = new InfoLine(this, state);
    this.shelf = new Shelf(this, state, {
      onPick: (id) => {
        if (state.pick(id) === 'full') info.flash('info.full');
        else info.showCup();
      },
      onHover: (id) => info.showIngredient(id),
      onLeave: () => info.showCup(),
    });
    this.createButtons(state, info);
    new CoinCounter(this, state);
    new Customer(this, state);
    new HudControls(this, this.settings, {
      notebook: new Notebook(state),
      shop: new Shop(state, (item) => this.textures.getBase64(this.previewKey(state, item))),
      settingsPanel: new SettingsPanel(this.settings),
    });
    state.on('cup', ({ action }) => {
      if (action === 'prepared') info.showCup();
    });
  }

  previewKey(state, { kind, id }) {
    if (kind === 'ingredient') return `jar_${id}`;
    if (kind === 'cup') return `cup_preview_${id}`;
    if (kind === 'coat') return catTexture(id, 'awake');
    return `decor_${id}`;
  }

  createButtons(state, info) {
    const column = { x: 30, width: 42, height: 13 };
    const main = new Button(this, {
      ...column, y: 164, label: t('ui.bell'),
      onClick: () => {
        if (!state.visit) state.callCustomer();
        else if (state.serve()) info.showCup();
      },
    });
    const empty = new Button(this, {
      ...column, y: 182, label: t('ui.empty'),
      onClick: () => {
        state.emptyCup();
        info.showCup();
      },
    });

    const refresh = () => {
      main.setLabel(t(state.visit ? 'ui.serve' : 'ui.bell'));
      main.setEnabled(!state.visit || state.canServe());
      empty.setEnabled(!isEmpty(state.cup));
    };
    state.on('cup', refresh);
    state.on('visit', refresh);
    refresh();
  }

  update(time, delta) {
    this.windowView.update(time, delta);
  }
}
