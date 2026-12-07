export const WIDTH = 360;
export const HEIGHT = 480;
export const PX = 2;

export const ROOM = { x: 0, y: 104, w: 360, h: 288 };
export const FLOOR_Y = ROOM.y + Math.round(ROOM.h * 0.65);

export const CAT_BOUNDS = { minX: 40, maxX: 320, minY: 305, maxY: 385 };
export const CAT_START = { x: 180, y: 335 };
export const BED = { x: 290, y: 335 };
export const BOWL = { x: 80, y: FLOOR_Y + 14 };
export const LITTER = { x: 48, y: 352 };
export const WINDOW_VIEW = { x: 61, y: ROOM.y + 65, w: 90, h: 70 };

export const HUD_DEPTH = 1000;
export const STAT_KEYS = ['hunger', 'happiness', 'energy', 'cleanliness', 'fun'];
export const ACTION_IDS = ['feed', 'pet', 'play', 'sleep', 'bath', 'wake', 'medicine'];
