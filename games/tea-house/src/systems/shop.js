import { INGREDIENTS } from '../data/ingredients.js';
import { CUPS } from '../data/cups.js';
import { COATS, DECOR } from '../data/upgrades.js';

const INGREDIENT_SECTIONS = { base: 'teas', aroma: 'aromas', extra: 'extras' };
const byPrice = (a, b) => a.price - b.price;

export const SECTIONS = ['teas', 'aromas', 'extras', 'cups', 'cat', 'decor'];

export const CATALOG = [
  ...INGREDIENTS.filter((item) => item.price > 0)
    .map(({ id, type, price }) => ({ id, price, kind: 'ingredient', section: INGREDIENT_SECTIONS[type] })),
  ...CUPS.map(({ id, price }) => ({ id, price, kind: 'cup', section: 'cups' })),
  ...DECOR.map(({ id, section, price }) => ({ id, price, kind: 'decor', section })),
  ...COATS.map(({ id, price }) => ({ id, price, kind: 'coat', section: 'cat' })),
].sort(byPrice);

export const getItem = (id) => CATALOG.find((item) => item.id === id);

export function isOwned(item, { unlocked, owned }) {
  if (item.kind === 'ingredient') return unlocked.includes(item.id);
  return item.price === 0 || owned.includes(item.id);
}

export function purchase(wallet, id) {
  const item = getItem(id);
  if (!item) return { ok: false, reason: 'unknown' };
  if (isOwned(item, wallet)) return { ok: false, reason: 'owned' };
  if (wallet.coins < item.price) return { ok: false, reason: 'coins' };
  const list = item.kind === 'ingredient' ? 'unlocked' : 'owned';
  return { ok: true, item, coins: wallet.coins - item.price, [list]: [...wallet[list], id] };
}
