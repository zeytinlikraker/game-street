export const TANKS = {
  freshwater: {
    id: 'freshwater',
    water: { top: '#4b9aa0', bottom: '#1b4a5c' },
    sand: { light: '#d9c28f', mid: '#c3aa79', dark: '#98835c' },
    rays: { color: '235, 252, 255', alpha: 0.08 },
    defaultDecor: ['grass', 'rock_big', 'bush', 'driftwood', 'sword', 'airstone'],
    preview: [{ key: 'plant_grass_0', x: 18 }, { key: 'rock_big', x: 56 }, { key: 'plant_sword_0', x: 112 }],
    previewFish: [{ species: 'guppy', x: 60, y: 30 }, { species: 'neon_tetra', x: 100, y: 52 }],
  },
  reef: {
    id: 'reef',
    water: { top: '#46b7c9', bottom: '#1c5f86' },
    sand: { light: '#f1e8d4', mid: '#ddd2ba', dark: '#bcb199' },
    rays: { color: '255, 250, 225', alpha: 0.1 },
    defaultDecor: ['shipwreck', 'coral_branch', 'coral_fan', 'anemone', 'airstone', 'starfish'],
    preview: [{ key: 'decor_coral_fan_0', x: 6 }, { key: 'decor_coral_branch', x: 66 }, { key: 'decor_starfish', x: 106 }, { key: 'decor_anemone_0', x: 126 }],
    previewFish: [{ species: 'blue_tang', x: 50, y: 30 }, { species: 'clownfish', x: 100, y: 52 }],
  },
  cold: {
    id: 'cold',
    water: { top: '#6aa88a', bottom: '#2a5a4c' },
    sand: { light: '#b0a89a', mid: '#948c7f', dark: '#73695e' },
    rays: { color: '230, 255, 235', alpha: 0.08 },
    defaultDecor: ['grass', 'lantern', 'lily', 'rock_big', 'bamboo', 'airstone'],
    preview: [{ key: 'decor_bamboo', x: 6 }, { key: 'decor_lantern', x: 58 }, { key: 'plant_sword_0', x: 104 }],
    previewFish: [{ species: 'goldfish', x: 54, y: 30 }, { species: 'koi', x: 84, y: 54 }],
  },
  night: {
    id: 'night',
    water: { top: '#24456b', bottom: '#0a1530' },
    sand: { light: '#5a6082', mid: '#474c68', dark: '#363a50' },
    rays: { color: '150, 200, 255', alpha: 0.07 },
    defaultDecor: ['glow_plant', 'airstone', 'crystal', 'driftwood', 'glow_plant', 'lighthouse'],
    preview: [{ key: 'decor_glow_plant_0', x: 10 }, { key: 'decor_crystal', x: 60 }, { key: 'decor_lighthouse', x: 108 }],
    previewFish: [{ species: 'neon_tetra', x: 50, y: 40 }, { species: 'moon_jelly', x: 84, y: 20 }, { species: 'neon_tetra', x: 116, y: 50 }],
  },
};

export const TANK_IDS = Object.keys(TANKS);
