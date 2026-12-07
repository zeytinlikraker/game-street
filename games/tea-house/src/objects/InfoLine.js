import { PALETTE as C } from '../art/palette.js';
import { WIDTH, PX } from '../art/pixel.js';
import { INFO_BAR } from '../art/room.js';
import { isEmpty, topTags } from '../systems/brew.js';
import { t } from '../i18n/index.js';
import { getIngredient } from '../data/ingredients.js';

const tagNames = (tags) => tags.map((tag) => t(`tag.${tag}`)).join(' · ');

export default class InfoLine {
  constructor(scene, state) {
    this.scene = scene;
    this.state = state;
    scene.add.image(INFO_BAR.x * PX, INFO_BAR.y * PX, 'info_bar').setOrigin(0).setDepth(60);
    this.text = scene.add.text(WIDTH / 2, (INFO_BAR.y + INFO_BAR.h / 2) * PX, '', {
      fontFamily: 'ui-monospace, Consolas, monospace',
      fontSize: '12px',
      color: C.cream,
    }).setOrigin(0.5).setDepth(61);
    this.showCup();
  }

  set(message) {
    this.timer?.remove();
    this.text.setText(message);
  }

  showCup() {
    const { cup } = this.state;
    if (isEmpty(cup)) this.set(t('info.start'));
    else if (!cup.base) this.set(t('info.needBase'));
    else this.set(t('info.cup', { tags: tagNames(topTags(cup)) }));
  }

  showIngredient(id) {
    const tags = Object.keys(getIngredient(id).tags);
    this.set(t('info.ingredient', { name: t(`ingredient.${id}`), tags: tagNames(tags) }));
  }

  flash(key) {
    this.set(t(key));
    this.timer = this.scene.time.delayedCall(2500, () => this.showCup());
  }
}
