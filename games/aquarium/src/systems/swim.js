const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function zoneRange(bounds, zone) {
  const span = bounds.yMax - bounds.yMin;
  return [bounds.yMin + zone[0] * span, bounds.yMin + zone[1] * span];
}

export function createSwimmer(bounds, zone, rand) {
  const [lo, hi] = zoneRange(bounds, zone);
  const x = lerp(bounds.xMin, bounds.xMax, rand());
  const y = lerp(lo, hi, rand());
  return { x, y, vx: 0, vy: 0, tx: x, ty: y, wait: rand() * 2, facing: rand() < 0.5 ? -1 : 1, bob: rand() * Math.PI * 2 };
}

export function pickTarget(s, bounds, zone, rand, leader) {
  const [lo, hi] = zoneRange(bounds, zone);
  if (leader) {
    s.tx = clamp(leader.x + (rand() - 0.5) * 28, bounds.xMin, bounds.xMax);
    s.ty = clamp(leader.y + (rand() - 0.5) * 14, lo, hi);
    return;
  }
  s.tx = lerp(bounds.xMin, bounds.xMax, rand());
  s.ty = clamp(s.y + (rand() - 0.5) * 60, lo, hi);
}

export function stepSwimmer(s, dt, { bounds, speed, zone, rand, leader = null, food = null, calm = 1 }) {
  s.bob += dt * 2;
  const seeking = Boolean(food);
  if (seeking) {
    s.tx = clamp(food.x, bounds.xMin, bounds.xMax);
    s.ty = clamp(food.y, bounds.yMin, bounds.yMax);
    s.wait = 0;
  }

  let desiredX = 0;
  let desiredY = 0;
  if (s.wait > 0) {
    s.wait -= dt;
    if (s.wait <= 0) pickTarget(s, bounds, zone, rand, leader);
  } else {
    const dx = s.tx - s.x;
    const dy = s.ty - s.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 2 && !seeking) {
      s.wait = (0.6 + rand() * 3) * calm;
    } else if (dist > 0.001) {
      const top = speed * (seeking ? 1.7 : 1) * Math.min(1, dist / 20 + 0.3);
      desiredX = (dx / dist) * top;
      desiredY = (dy / dist) * top * 0.6;
    }
  }

  const k = Math.min(1, 2.5 * dt);
  s.vx += (desiredX - s.vx) * k;
  s.vy += (desiredY - s.vy) * k;
  s.x += s.vx * dt;
  s.y += s.vy * dt;

  if (s.x < bounds.xMin || s.x > bounds.xMax) {
    s.x = clamp(s.x, bounds.xMin, bounds.xMax);
    s.vx = 0;
  }
  if (s.y < bounds.yMin || s.y > bounds.yMax) {
    s.y = clamp(s.y, bounds.yMin, bounds.yMax);
    s.vy = 0;
  }
  if (Math.abs(s.vx) > 1.5) s.facing = Math.sign(s.vx);
}
