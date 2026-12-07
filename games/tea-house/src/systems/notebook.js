export const NAME_LIMIT = 28;
const RANK = { different: 0, good: 1, perfect: 2 };

export function record(recipes, { key, cup, tier, requestId, now }) {
  const previous = recipes[key];
  const requests = previous?.requests ?? [];
  const entry = {
    key,
    base: cup.base,
    additions: [...cup.additions].sort(),
    name: previous?.name ?? null,
    favorite: previous?.favorite ?? false,
    discoveredAt: previous?.discoveredAt ?? now,
    count: (previous?.count ?? 0) + 1,
    bestTier: previous && RANK[previous.bestTier] > RANK[tier] ? previous.bestTier : tier,
    requests: tier === 'perfect' && !requests.includes(requestId) ? [...requests, requestId] : requests,
  };
  return { ...recipes, [key]: entry };
}

const update = (recipes, key, changes) =>
  (recipes[key] ? { ...recipes, [key]: { ...recipes[key], ...changes } } : recipes);

export const rename = (recipes, key, name) =>
  update(recipes, key, { name: name.trim().slice(0, NAME_LIMIT) || null });

export const toggleFavorite = (recipes, key) => update(recipes, key, { favorite: !recipes[key]?.favorite });

export const sortedRecipes = (recipes) =>
  Object.values(recipes).sort((a, b) => b.favorite - a.favorite || b.discoveredAt - a.discoveredAt);
