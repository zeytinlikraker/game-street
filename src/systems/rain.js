import { WIDTH, HEIGHT } from '../art/pixel.js';

export const RAIN = { count: 70, speed: 300, slant: 0.18, landMin: 356, landMax: 424 };

function fresh(rand, drop, anywhere) {
  drop.x = -40 + rand() * (WIDTH + 80);
  drop.y = anywhere ? rand() * HEIGHT : -rand() * 40;
  drop.land = RAIN.landMin + rand() * (RAIN.landMax - RAIN.landMin);
  drop.speed = RAIN.speed * (0.8 + rand() * 0.4);
  return drop;
}

export function newDrop(rand, anywhere = false) {
  return fresh(rand, {}, anywhere);
}

export function stepDrop(drop, dt, rand) {
  drop.y += drop.speed * dt;
  drop.x += RAIN.slant * drop.speed * dt;
  if (drop.y < drop.land) return null;
  const splash = drop.x >= 0 && drop.x <= WIDTH ? { x: drop.x, y: drop.land } : null;
  fresh(rand, drop, false);
  return splash;
}
