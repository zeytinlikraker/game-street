import { ellipsePixels } from './pixel.js';

export function thickLine(pixels, x0, y0, x1, y1, r) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    ellipsePixels(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, Infinity, pixels);
  }
  return pixels;
}
