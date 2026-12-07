import { SYNERGIES, TAGS, getIngredient } from '../data/ingredients.js';

export const MAX_ADDITIONS = 3;
export const WATER_COLOR = '#b9c4cc';

export const createCup = () => ({ base: null, additions: [] });

export const isEmpty = (cup) => !cup.base && cup.additions.length === 0;

export const contents = (cup) => (cup.base ? [cup.base, ...cup.additions] : [...cup.additions]);

export function pickIngredient(cup, id) {
  const ingredient = getIngredient(id);
  if (!ingredient) return { cup, action: 'unknown' };

  if (ingredient.type === 'base') {
    if (cup.base === id) return { cup, action: 'same' };
    return { cup: { ...cup, base: id }, action: 'base' };
  }
  if (cup.additions.includes(id)) {
    return { cup: { ...cup, additions: cup.additions.filter((other) => other !== id) }, action: 'removed' };
  }
  if (cup.additions.length >= MAX_ADDITIONS) return { cup, action: 'full' };
  return { cup: { ...cup, additions: [...cup.additions, id] }, action: 'added' };
}

export function profile(cup) {
  const ids = contents(cup);
  const result = {};
  const add = (tags) => {
    for (const [tag, value] of Object.entries(tags)) result[tag] = (result[tag] ?? 0) + value;
  };
  ids.forEach((id) => add(getIngredient(id).tags));
  SYNERGIES.filter(({ pair }) => pair.every((id) => ids.includes(id))).forEach(({ tags }) => add(tags));
  return result;
}

export const topTags = (cup, count = 3) => {
  const result = profile(cup);
  return Object.keys(result)
    .sort((a, b) => result[b] - result[a] || TAGS.indexOf(a) - TAGS.indexOf(b))
    .slice(0, count);
};

export function mixColors(from, to, amount) {
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) => Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * amount))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

export function liquidColor(cup) {
  if (!cup.base) return null;
  return cup.additions
    .map(getIngredient)
    .sort((a, b) => a.tint - b.tint || a.id.localeCompare(b.id))
    .reduce((color, { color: tintColor, tint }) => mixColors(color, tintColor, tint), getIngredient(cup.base).color);
}

export const recipeKey = (cup) => (cup.base ? `${cup.base}|${[...cup.additions].sort().join('+')}` : null);
