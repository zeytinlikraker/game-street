export const CARE = {
  foodHours: 4,
  cleanHours: 6,
  offlineCapHours: 8,
  floor: 0.15,
  feedGain: 0.04,
  wasteLoss: 0.03,
  fullAt: 0.98,
  algaeSteps: [[0.7, 0.5], [0.45, 0.3], [0.3, 0.15]],
};

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => v * v * (3 - 2 * v);

export const newCare = () => ({ food: 1, clean: 1 });

export function decay(care, seconds, fill, hasFish) {
  const food = hasFish ? care.food - seconds / (CARE.foodHours * 3600) : care.food;
  const clean = care.clean - (seconds / (CARE.cleanHours * 3600)) * (0.5 + fill);
  return { food: clamp01(food), clean: clamp01(clean) };
}

export function catchUp(care, seconds, fill, hasFish) {
  const next = decay(care, Math.min(Math.max(0, seconds), CARE.offlineCapHours * 3600), fill, hasFish);
  return {
    food: Math.min(care.food, Math.max(next.food, CARE.floor)),
    clean: Math.min(care.clean, Math.max(next.clean, CARE.floor)),
  };
}

export const eat = (care) => ({ ...care, food: clamp01(care.food + CARE.feedGain) });
export const waste = (care, flakes = 1) => ({ ...care, clean: clamp01(care.clean - CARE.wasteLoss * flakes) });
export const isFull = (care) => care.food >= CARE.fullAt;

export function fishLook(food) {
  const k = smooth(clamp01(food / 0.5));
  return { speed: 0.45 + 0.55 * k, alpha: 0.6 + 0.4 * k };
}

export function waterLook(clean) {
  const murk = clamp01((0.7 - clean) / 0.7) * 0.5;
  const algae = CARE.algaeSteps.map(([start, full]) => clamp01((start - clean) / (start - full)));
  return { murk, algae };
}
