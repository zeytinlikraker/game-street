export function nearestShop(centerX, shops) {
  let best = 0;
  let bestDist = Infinity;
  shops.forEach((shop, i) => {
    const dist = Math.abs(shop.cx - centerX);
    if (dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  return best;
}
