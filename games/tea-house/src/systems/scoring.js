import { getIngredient } from '../data/ingredients.js';
import { profile, createCup, MAX_ADDITIONS } from './brew.js';

export const BASE_TIP = 8;
export const NEW_BLEND_BONUS = 3;
const MULTIPLIER = { different: 1, good: 1.4, perfect: 2 };

export function matchScore(cupProfile, wants) {
  const entries = Object.entries(wants);
  const total = entries.reduce((sum, [, wanted]) => sum + wanted, 0);
  return entries.reduce((sum, [tag, wanted]) => sum + Math.min(cupProfile[tag] ?? 0, wanted), 0) / total;
}

export function evaluate(cup, request) {
  const cupProfile = profile(cup);
  const match = matchScore(cupProfile, request.wants);
  const clash = request.avoid.some((tag) => (cupProfile[tag] ?? 0) >= 2);
  if (match >= 0.9 && !clash) return 'perfect';
  return match >= 0.5 ? 'good' : 'different';
}

export const tipFor = (tier, isNew) => Math.round(BASE_TIP * MULTIPLIER[tier]) + (isNew ? NEW_BLEND_BONUS : 0);

function combinations(items, size) {
  if (size === 0) return [[]];
  return items.flatMap((item, i) => combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]));
}

export function canSatisfy(request, unlocked) {
  const bases = unlocked.filter((id) => getIngredient(id).type === 'base');
  const others = unlocked.filter((id) => getIngredient(id).type !== 'base');
  const additionSets = Array.from({ length: MAX_ADDITIONS + 1 }, (_, size) => combinations(others, size)).flat();
  return bases.some((base) =>
    additionSets.some((additions) => evaluate({ ...createCup(), base, additions }, request) === 'perfect'));
}
