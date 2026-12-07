import { ART_WIDTH } from '../art/pixel.js';

export const WORLD_SCREENS = 3;
export const WORLD_WIDTH = ART_WIDTH * WORLD_SCREENS;
export const LEFT_PAD = 70;

export function centerRange() {
  return { min: -LEFT_PAD + ART_WIDTH / 2, max: WORLD_WIDTH - ART_WIDTH / 2 };
}

export function canCenterOn(cx) {
  const { min, max } = centerRange();
  return cx >= min && cx <= max;
}
