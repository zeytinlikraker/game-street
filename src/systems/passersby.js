// Only cats stroll along the sidewalk; people would tower over the alien.
export const MAX_WALKERS = 2;
export const SIDEWALK_FEET = 178;
export const CAT_COLORS = [
  { fur: '#9a8f86', eye: '#f2c14e' },
  { fur: '#e08a3c', eye: '#8fd16a' },
  { fur: '#2b2833', eye: '#f2e05a' },
  { fur: '#efe6d6', eye: '#6aa8e0' },
  { fur: '#c9b79c', eye: '#f2c14e' },
];

export function nextSpawnDelay(rand) {
  return 8 + rand() * 14;
}

export function planWalker(rand, [min, max]) {
  const dir = rand() < 0.5 ? 1 : -1;
  return {
    kind: 'cat',
    variant: Math.floor(rand() * CAT_COLORS.length),
    dir,
    speed: 14 + rand() * 10,
    x: dir > 0 ? min - 8 : max + 8,
    endX: dir > 0 ? max + 8 : min - 8,
    feetY: SIDEWALK_FEET,
    elapsed: 0,
  };
}

export function stepWalker(walker, dt) {
  walker.x += walker.dir * walker.speed * dt;
  walker.elapsed += dt;
  return walker.dir > 0 ? walker.x >= walker.endX : walker.x <= walker.endX;
}

export function walkerFrame(elapsed, interval = 0.22) {
  return Math.floor(elapsed / interval) % 2 === 0 ? 'a' : 'b';
}
