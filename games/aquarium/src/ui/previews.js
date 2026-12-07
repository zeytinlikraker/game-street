import { TANKS } from '../data/tanks.js';
import { fishKey } from '../art/fish.js';
import { DECOR, DECOR_IDS, decorKey } from '../data/decor.js';
import { SPECIES_IDS } from '../data/species.js';

const W = 164;
const H = 110;
const SAND = 18;

export function buildTankPreviews(scene) {
  const image = (key) => scene.textures.get(key).getSourceImage();
  const previews = {};
  for (const tank of Object.values(TANKS)) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const water = image(`water_${tank.id}`);
    ctx.drawImage(water, 0, 64, water.width, water.height - 64, 0, 0, W, H);
    for (const f of tank.previewFish) {
      const img = image(fishKey(f.species, 'adult', 1));
      ctx.drawImage(img, f.x, f.y, img.width / 2, img.height / 2);
    }
    const sand = image(`sand_${tank.id}`);
    ctx.drawImage(sand, 0, 0, sand.width, sand.height, 0, H - SAND, W, SAND);
    for (const d of tank.preview) {
      const img = image(d.key);
      ctx.drawImage(img, d.x, H - SAND + 6 - img.height / 2, img.width / 2, img.height / 2);
    }
    previews[tank.id] = canvas.toDataURL();
  }
  return previews;
}

const BOX = 52;

export function buildDecorPreviews(scene) {
  const previews = {};
  for (const id of DECOR_IDS) {
    const img = scene.textures.get(decorKey(id, 0)).getSourceImage();
    const cropTop = DECOR[id].previewCrop === 'top';
    const sh = cropTop ? Math.min(img.height, 120) : img.height;
    const scale = Math.min(1, BOX / Math.max(img.width, sh));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(sh * scale));
    const canvas = document.createElement('canvas');
    canvas.width = BOX;
    canvas.height = BOX;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, img.width, sh, Math.round((BOX - w) / 2), BOX - h, w, h);
    previews[id] = canvas.toDataURL();
  }
  return previews;
}

const FISH_BOX = { w: 48, h: 32 };

export function buildFishPreviews(scene) {
  const previews = {};
  for (const id of SPECIES_IDS) {
    const img = scene.textures.get(fishKey(id, 'adult', 1)).getSourceImage();
    const scale = Math.min(1, FISH_BOX.w / (img.width / 2), FISH_BOX.h / (img.height / 2));
    const w = Math.max(1, Math.round((img.width / 2) * scale));
    const h = Math.max(1, Math.round((img.height / 2) * scale));
    const canvas = document.createElement('canvas');
    canvas.width = FISH_BOX.w;
    canvas.height = FISH_BOX.h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, img.width, img.height, Math.round((FISH_BOX.w - w) / 2), Math.round((FISH_BOX.h - h) / 2), w, h);
    previews[id] = canvas.toDataURL();
  }
  return previews;
}
