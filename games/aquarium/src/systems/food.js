export const FOOD = { max: 24, pinch: 5, sinkMin: 7, sinkMax: 11, settleLife: 5, eatRange: 4, seekRange: 80 };

export function createPinch(x, topY, rand, count = FOOD.pinch) {
  return Array.from({ length: count }, () => ({
    x: x + (rand() - 0.5) * 12,
    y: topY + rand() * 3,
    vy: FOOD.sinkMin + rand() * (FOOD.sinkMax - FOOD.sinkMin),
    phase: rand() * Math.PI * 2,
    settled: false,
    life: 0,
  }));
}

export function stepFlakes(flakes, dt, floorY) {
  return flakes.filter((f) => {
    if (f.settled) {
      f.life += dt;
      return f.life < FOOD.settleLife;
    }
    f.y += f.vy * dt;
    f.x += Math.sin(f.phase + f.y * 0.25) * 2 * dt;
    if (f.y >= floorY) {
      f.y = floorY;
      f.settled = true;
    }
    return true;
  });
}

export function nearestFlake(flakes, x, y, range = FOOD.seekRange) {
  let best = null;
  let bestDist = range;
  for (const f of flakes) {
    const d = Math.hypot(f.x - x, f.y - y);
    if (d < bestDist) {
      best = f;
      bestDist = d;
    }
  }
  return best;
}

export function canEat(fish, flake) {
  return Math.hypot(flake.x - fish.x, flake.y - fish.y) <= FOOD.eatRange;
}
