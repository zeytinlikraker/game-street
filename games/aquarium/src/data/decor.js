const ALL = ['freshwater', 'reef', 'cold', 'night'];

export const SWAY_FRAMES = 4;
export const SLOT_COUNT = 6;
export const SLOTS = [
  { x: 22, row: 'back' },
  { x: 46, row: 'front' },
  { x: 70, row: 'back' },
  { x: 98, row: 'front' },
  { x: 122, row: 'back' },
  { x: 150, row: 'front' },
];
export const ROW_Y = { back: 158, front: 166 };

export const DECOR = {
  grass: { key: 'plant_grass', frames: SWAY_FRAMES, rooted: true, tanks: ['freshwater', 'cold', 'night'] },
  bush: { key: 'plant_bush', frames: SWAY_FRAMES, rooted: true, tanks: ['freshwater', 'night'] },
  sword: { key: 'plant_sword', frames: SWAY_FRAMES, rooted: true, tanks: ['freshwater', 'cold'] },
  rock_big: { key: 'rock_big', frames: 1, tanks: ALL },
  rock_small: { key: 'rock_small', frames: 1, tanks: ALL },
  driftwood: { key: 'driftwood', frames: 1, tanks: ['freshwater', 'cold', 'night'] },
  airstone: { key: 'airstone', frames: 1, air: true, unique: true, tanks: ALL },
  coral_branch: { key: 'decor_coral_branch', frames: 1, tanks: ['reef'] },
  coral_brain: { key: 'decor_coral_brain', frames: 1, tanks: ['reef'] },
  coral_fan: { key: 'decor_coral_fan', frames: SWAY_FRAMES, rooted: true, tanks: ['reef'] },
  anemone: { key: 'decor_anemone', frames: SWAY_FRAMES, rooted: true, tanks: ['reef'] },
  starfish: { key: 'decor_starfish', frames: 1, tanks: ['reef'] },
  shipwreck: { key: 'decor_shipwreck', frames: 1, tanks: ['reef'] },
  lily: { key: 'decor_lily', frames: SWAY_FRAMES, rooted: true, previewCrop: 'top', tanks: ['cold'] },
  bamboo: { key: 'decor_bamboo', frames: 1, tanks: ['cold'] },
  lantern: { key: 'decor_lantern', frames: 1, tanks: ['cold'] },
  glow_plant: { key: 'decor_glow_plant', frames: SWAY_FRAMES, rooted: true, glow: { tex: 'glow_cyan', dy: -26 }, tanks: ['night'] },
  crystal: { key: 'decor_crystal', frames: 1, glow: { tex: 'glow_violet', dy: -14 }, tanks: ['night'] },
  lighthouse: { key: 'decor_lighthouse', frames: 1, glow: { tex: 'glow_warm', dy: -38 }, tanks: ['night'] },
};

export const DECOR_IDS = Object.keys(DECOR);

export const decorKey = (id, frame = 0) => (DECOR[id].frames > 1 ? `${DECOR[id].key}_${frame}` : DECOR[id].key);

export const decorFor = (tankId) => DECOR_IDS.filter((id) => DECOR[id].tanks.includes(tankId));
