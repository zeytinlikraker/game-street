import { t } from '../i18n/index.js';
import { getIngredient } from '../data/ingredients.js';
import { SECTIONS, CATALOG } from '../systems/shop.js';
import { element } from './dom.js';
import Overlay from './Overlay.js';

const TEST_COINS = 150;
const testMode = () => ['localhost', '127.0.0.1', '[::1]', '[::]'].includes(location.hostname)
  || new URLSearchParams(location.search).has('test');

const itemName = ({ kind, id }) => t(kind === 'ingredient' ? `ingredient.${id}` : `item.${id}`);

function itemNote({ kind, id }) {
  if (kind === 'ingredient') return Object.keys(getIngredient(id).tags).map((tag) => t(`tag.${tag}`)).join(' · ');
  return kind === 'decor' ? t(`about.${id}`) : '';
}

export default class Shop extends Overlay {
  constructor(state, preview) {
    super(t('shop.title'));
    this.root.classList.add('shop');
    this.state = state;
    this.preview = preview;
    for (const event of ['shop', 'coins']) {
      state.on(event, () => {
        if (this.visible) this.render();
      });
    }
  }

  render() {
    const scroll = this.body.scrollTop;
    const sections = SECTIONS.flatMap((section) => [
      element('h3', { textContent: t(`section.${section}`) }),
      element('div', { className: 'shop-grid' },
        CATALOG.filter((item) => item.section === section).map((item) => this.card(item))),
    ]);
    this.body.replaceChildren(
      element('p', { className: 'shop-coins', textContent: t('shop.coins', { coins: this.state.coins }) }),
      ...(testMode() ? [this.testButton()] : []),
      ...sections,
    );
    this.body.scrollTop = scroll;
  }

  testButton() {
    const button = element('button', {
      type: 'button',
      className: 'test-coins',
      textContent: t('shop.testCoins', { amount: TEST_COINS }),
    });
    button.addEventListener('click', () => this.state.addCoins(TEST_COINS));
    return button;
  }

  card(item) {
    const { label, onClick, selected = false } = this.action(item);
    const line = (className, textContent) => element('span', { className, textContent });
    const note = itemNote(item);
    const text = [line('item-name', itemName(item))];
    if (note) text.push(line('item-note', note));
    text.push(line('item-action', label));

    const card = element('button', { type: 'button', className: 'item', disabled: !onClick }, [
      element('span', { className: 'item-picture' }, [element('img', { src: this.preview(item), alt: '' })]),
      element('span', { className: 'item-text' }, text),
    ]);
    card.classList.toggle('selected', selected);
    card.classList.toggle('too-dear', !onClick && !this.state.isOwned(item.id));
    if (onClick) card.addEventListener('click', onClick);
    return card;
  }

  action(item) {
    const { state } = this;
    if (!state.isOwned(item.id)) {
      return {
        label: t('shop.buy', { price: item.price }),
        onClick: state.coins >= item.price ? () => state.buy(item.id) : null,
      };
    }
    if (item.kind === 'ingredient') return { label: t('shop.onShelf') };
    if (item.kind === 'decor') {
      const shown = state.hasDecor(item.id);
      return { label: t(shown ? 'shop.putAway' : 'shop.putOut'), onClick: () => state.use(item.id), selected: shown };
    }
    const selected = item.id === (item.kind === 'cup' ? state.cupStyle : state.catCoat);
    return selected
      ? { label: t('shop.inUse'), selected }
      : { label: t('shop.use'), onClick: () => state.use(item.id) };
  }
}
