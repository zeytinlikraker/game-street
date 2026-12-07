export const STAGES = ['egg', 'fry', 'juvenile', 'adult'];
export const TANK_CAPACITY = 12;

export const SPECIES = {
  guppy: { id: 'guppy', tanks: ['freshwater', 'night'], speed: 15, zone: [0.1, 0.85], school: false, capacity: 1, price: 0 },
  neon_tetra: { id: 'neon_tetra', tanks: ['freshwater', 'night'], speed: 18, zone: [0.2, 0.7], school: true, capacity: 1, price: 40 },
  angelfish: { id: 'angelfish', tanks: ['freshwater', 'night'], speed: 9, zone: [0.1, 0.75], school: false, capacity: 1, price: 90 },
  corydoras: { id: 'corydoras', tanks: ['freshwater', 'night'], speed: 11, zone: [0.97, 1], school: true, capacity: 1, price: 60 },
  betta: { id: 'betta', tanks: ['freshwater', 'night'], speed: 10, zone: [0.1, 0.6], school: false, capacity: 1, price: 70 },
  flowerhorn: { id: 'flowerhorn', tanks: ['freshwater', 'night'], speed: 8, zone: [0.3, 0.85], school: false, capacity: 2, price: 300 },
  clownfish: { id: 'clownfish', tanks: ['reef'], speed: 12, zone: [0.55, 0.9], school: false, capacity: 1 },
  blue_tang: { id: 'blue_tang', tanks: ['reef'], speed: 16, zone: [0.15, 0.7], school: false, capacity: 1 },
  yellow_tang: { id: 'yellow_tang', tanks: ['reef'], speed: 15, zone: [0.15, 0.7], school: false, capacity: 1 },
  royal_gramma: { id: 'royal_gramma', tanks: ['reef'], speed: 9, zone: [0.4, 0.85], school: false, capacity: 1 },
  pufferfish: { id: 'pufferfish', tanks: ['reef'], speed: 7, zone: [0.3, 0.8], school: false, capacity: 1 },
  goldfish: { id: 'goldfish', tanks: ['cold'], speed: 11, zone: [0.1, 0.8], school: false, capacity: 1 },
  ryukin: { id: 'ryukin', tanks: ['cold'], speed: 8, zone: [0.2, 0.8], school: false, capacity: 1 },
  koi: { id: 'koi', tanks: ['cold'], speed: 9, zone: [0.25, 0.8], school: false, capacity: 2 },
  weather_loach: { id: 'weather_loach', tanks: ['cold'], speed: 8, zone: [0.96, 1], school: false, capacity: 1 },
  minnow: { id: 'minnow', tanks: ['cold'], speed: 19, zone: [0.1, 0.6], school: true, capacity: 1 },
  moon_jelly: { id: 'moon_jelly', tanks: ['night'], speed: 5, zone: [0.05, 0.8], school: false, capacity: 1 },
};

export const SPECIES_IDS = Object.keys(SPECIES);
