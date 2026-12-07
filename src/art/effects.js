import { canvasTexture } from './pixel.js';

export function makeEffectTextures(scene) {
  canvasTexture(scene, 'puff', 3, 3, ({ rect }) => {
    rect(1, 0, 1, 3, '#ffffff');
    rect(0, 1, 3, 1, '#ffffff');
    rect(1, 1, 1, 1, '#ffffff');
  });
  canvasTexture(scene, 'zee', 3, 3, ({ rect }) => {
    rect(0, 0, 3, 1, '#ffffff');
    rect(1, 1, 1, 1, '#ffffff');
    rect(0, 2, 3, 1, '#ffffff');
  });
  canvasTexture(scene, 'steam', 1, 4, ({ rect }) => rect(0, 0, 1, 4, '#ffffff'));
}

export const FISH_KINDS = [
  { key: 'fish-orange', body: '#e8913c', belly: '#f4b873' },
  { key: 'fish-blue', body: '#4a8fd6', belly: '#7db3ea' },
  { key: 'fish-pink', body: '#d6405e', belly: '#ea7a92' },
  { key: 'fish-yellow', body: '#f2c14e', belly: '#f8dc8a' },
];

export function makeFishTextures(scene) {
  FISH_KINDS.forEach(({ key, body, belly }) => {
    canvasTexture(scene, key, 8, 5, ({ rect }) => {
      rect(2, 1, 5, 3, body);
      rect(1, 1, 1, 3, body);
      rect(0, 0, 1, 5, body);
      rect(3, 3, 3, 1, belly);
      rect(5, 1, 1, 1, '#10161b');
    });
  });
  canvasTexture(scene, 'bubble', 2, 2, ({ rect }) => rect(0, 0, 2, 2, '#ffffff'));
}

export function makeWeatherTextures(scene) {
  canvasTexture(scene, 'drop', 1, 3, ({ rect }) => rect(0, 0, 1, 3, '#a9b8d8'));
  canvasTexture(scene, 'splash', 3, 1, ({ rect }) => rect(0, 0, 3, 1, '#c8d4ec'));
  canvasTexture(scene, 'glow', 60, 60, (_, ctx) => {
    ctx.fillStyle = '#ffe9a0';
    [[60, 0.05], [48, 0.06], [36, 0.07], [24, 0.08], [12, 0.09]].forEach(([r, a]) => {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(60, 60, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  });
  canvasTexture(scene, 'pool', 44, 8, (_, ctx) => {
    ctx.fillStyle = '#ffe9a0';
    [[44, 8, 0.05], [34, 6, 0.07], [22, 4, 0.09]].forEach(([rx, ry, a]) => {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.ellipse(44, 8, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  });
  ['off', 'on'].forEach((state) =>
    canvasTexture(scene, `lamp-${state}`, 10, 44, ({ rect }) => {
      const iron = '#2a2a38';
      rect(1, 0, 8, 2, iron);
      rect(4, 2, 2, 42, iron);
      rect(3, 42, 4, 2, iron);
      rect(2, 2, 6, 3, state === 'on' ? '#ffe9a0' : '#cfcfd8');
    }),
  );
}
