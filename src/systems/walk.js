export function clampTarget(x, min, max) {
  return Math.min(max, Math.max(min, x));
}

export function stepToward(x, target, speed, dt) {
  if (target == null) return { x, moving: false, dir: 0, arrived: false };
  const diff = target - x;
  const dir = Math.sign(diff);
  const reach = speed * dt;
  if (Math.abs(diff) <= reach) return { x: target, moving: false, dir, arrived: true };
  return { x: x + dir * reach, moving: true, dir, arrived: false };
}

export function walkFrameIndex(elapsed, interval, count) {
  return Math.floor(elapsed / interval) % count;
}
