import { PALETTE as C, toNumber } from '../art/palette.js';
import { PX, ART_WIDTH } from '../art/pixel.js';
import { SHELVES } from '../art/room.js';
import { INGREDIENTS } from '../data/ingredients.js';
import { contents } from '../systems/brew.js';

const MAX_SLOT = 18;
const ROW_WIDTH = 172;
const ROWS = [['base', 'extra'], ['aroma']];

export default class Shelf {
  constructor(scene, state, handlers) {
    this.scene = scene;
    this.state = state;
    this.handlers = handlers;
    this.build();

    state.on('cup', () => this.refresh());
    state.on('shop', ({ action, item }) => {
      if (action === 'bought' && item.kind === 'ingredient') this.build();
    });
  }

  build() {
    this.parts?.forEach((part) => part.destroy());
    this.parts = [];
    this.jars = new Map();
    this.hovered = null;
    ROWS.forEach((types, row) => this.buildRow(types, SHELVES[row]));
    this.refresh();
  }

  buildRow(types, bottom) {
    const { scene, state, handlers } = this;
    const groups = types
      .map((type) => INGREDIENTS.filter((item) => item.type === type && state.unlocked.includes(item.id)))
      .filter((group) => group.length);
    const count = groups.reduce((sum, group) => sum + group.length, 0);
    const gap = count > 9 ? 6 : 10;
    const slot = Math.min(MAX_SLOT, Math.floor((ROW_WIDTH - (groups.length - 1) * gap) / count));
    let x = Math.floor((ART_WIDTH - count * slot - (groups.length - 1) * gap) / 2);

    for (const group of groups) {
      for (const { id } of group) {
        const left = x + Math.floor((slot - 15) / 2);
        const image = scene.add.image(left * PX, bottom * PX, `jar_${id}`).setOrigin(0, 1).setDepth(30);
        const marker = scene.add.rectangle((left + 7.5) * PX, (bottom + 2) * PX, 11 * PX, PX, toNumber(C.cream))
          .setDepth(31).setVisible(false);
        const zone = scene.add.zone(x * PX, (bottom - 19) * PX, slot * PX, 21 * PX)
          .setOrigin(0)
          .setInteractive({ useHandCursor: true })
          .on('pointerdown', () => handlers.onPick(id))
          .on('pointerover', () => {
            this.hovered = id;
            this.refresh();
            handlers.onHover(id);
          })
          .on('pointerout', () => {
            this.hovered = null;
            this.refresh();
            handlers.onLeave();
          });
        this.jars.set(id, { image, marker, bottom });
        this.parts.push(image, marker, zone);
        x += slot;
      }
      x += gap;
    }
  }

  refresh() {
    const chosen = contents(this.state.cup);
    for (const [id, { image, marker, bottom }] of this.jars) {
      const selected = chosen.includes(id);
      marker.setVisible(selected);
      image.setY((bottom - (selected || this.hovered === id ? 1 : 0)) * PX);
    }
  }

  positionOf(id) {
    const { image } = this.jars.get(id);
    return { x: image.x + image.width / 2, y: image.y - image.height / 2 };
  }
}
