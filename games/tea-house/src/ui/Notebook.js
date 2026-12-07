import { t } from '../i18n/index.js';
import { liquidColor, topTags } from '../systems/brew.js';
import { sortedRecipes, NAME_LIMIT } from '../systems/notebook.js';
import { element } from './dom.js';
import Overlay from './Overlay.js';

const ingredientName = (id) => t(`ingredient.${id}`);

const defaultName = (recipe) => {
  const name = t('notebook.defaultName', {
    tag: t(`tag.${topTags(recipe, 1)[0]}`),
    base: ingredientName(recipe.base).toLowerCase(),
  });
  return name[0].toUpperCase() + name.slice(1);
};

export default class Notebook extends Overlay {
  constructor(state) {
    super(t('notebook.title'));
    this.state = state;
    state.on('recipes', (reason) => {
      if (this.visible && reason !== 'renamed') this.render();
    });
  }

  render() {
    const recipes = sortedRecipes(this.state.recipes);
    const scroll = this.body.scrollTop;
    this.body.replaceChildren(...(recipes.length
      ? recipes.map((recipe) => this.card(recipe))
      : [element('p', { className: 'recipe-empty', textContent: t('notebook.empty') })]));
    this.body.scrollTop = scroll;
  }

  card(recipe) {
    const swatch = element('span', { className: 'swatch' });
    swatch.style.background = liquidColor(recipe);

    const name = element('input', {
      type: 'text',
      className: 'recipe-name',
      value: recipe.name ?? '',
      placeholder: defaultName(recipe),
      maxLength: NAME_LIMIT,
      title: t('notebook.rename'),
    });
    name.addEventListener('change', () => this.state.renameRecipe(recipe.key, name.value));
    name.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') name.blur();
    });

    const star = element('button', {
      type: 'button',
      className: 'star',
      textContent: recipe.favorite ? '★' : '☆',
      title: t('notebook.favorite'),
    });
    star.addEventListener('click', () => this.state.toggleFavorite(recipe.key));

    const make = element('button', { type: 'button', className: 'make', textContent: t('notebook.make') });
    make.addEventListener('click', () => {
      if (this.state.prepare(recipe.key)) this.close();
    });

    const line = (className, textContent) => element('p', { className, textContent });
    const details = [
      line('', [recipe.base, ...recipe.additions].map(ingredientName).join(' + ')),
      line('recipe-tags', topTags(recipe, 4).map((tag) => t(`tag.${tag}`)).join(' · ')),
      line('recipe-meta', t('notebook.meta', { count: recipe.count, best: t(`tier.${recipe.bestTier}`) })),
    ];
    if (recipe.requests.length) {
      const wishes = recipe.requests.map((id) => t(`wish.${id}`)).join(', ');
      details.push(line('recipe-meta', t('notebook.suits', { wishes })));
    }

    return element('article', { className: 'recipe' }, [
      element('div', { className: 'recipe-head' }, [swatch, name, star]),
      ...details,
      make,
    ]);
  }
}
