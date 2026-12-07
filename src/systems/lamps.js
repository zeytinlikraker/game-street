export const LAMP_XS = [-61, 132, 266];

export function glowAmount(dark, raining) {
  const value = (dark + (raining ? 0.2 : 0) - 0.35) / 0.3;
  return Math.min(1, Math.max(0, value));
}
