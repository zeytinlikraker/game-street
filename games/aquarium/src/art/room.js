import { makeTexture, ART_WIDTH, ART_HEIGHT } from './pixel.js';
import { PALETTE } from './palette.js';
import { TANK } from './layout.js';

function buildRoom(scene) {
  makeTexture(scene, 'room', ART_WIDTH, ART_HEIGHT, (p) => {
    p.rect(0, 0, ART_WIDTH, ART_HEIGHT, PALETTE.wall);
    for (let y = 0; y < 172; y += 12) p.dither(0, y + 8, ART_WIDTH, 2, PALETTE.wallShade);
    p.rect(0, 0, ART_WIDTH, 13, PALETTE.wallShade);
    p.rect(0, 13, ART_WIDTH, 1, PALETTE.wallLight);

    const { x, w } = TANK.frame;
    p.rect(x, 172, w, 6, PALETTE.woodLight);
    p.rect(x, 172, w, 1, '#a07a60');
    p.rect(x, 177, w, 1, PALETTE.woodDark);
    p.rect(x, 178, w, ART_HEIGHT - 178, PALETTE.wood);
    p.dither(x, 178, w, 3, PALETTE.woodDark);
    for (let gy = 184; gy < ART_HEIGHT; gy += 9) p.rect(x, gy, w, 1, PALETTE.woodDark);
    p.rect(x, 178, 2, ART_HEIGHT - 178, PALETTE.woodDark);
    p.rect(x + w - 2, 178, 2, ART_HEIGHT - 178, PALETTE.woodDark);

    p.rect(10, 186, 160, 48, PALETTE.woodDark);
    p.rect(11, 187, 158, 46, PALETTE.recess);
    p.rect(11, 187, 158, 1, '#0d0a0c');
    p.rect(x, 172, w, 1, '#a07a60');
    p.rect(0, 172, x, 6, PALETTE.wallShade);
    p.rect(x + w, 172, ART_WIDTH - x - w, 6, PALETTE.wallShade);
    p.rect(0, 178, x, ART_HEIGHT - 178, PALETTE.wallShade);
    p.rect(x + w, 178, ART_WIDTH - x - w, ART_HEIGHT - 178, PALETTE.wallShade);
  });
}

function buildFrame(scene) {
  makeTexture(scene, 'tank_front', ART_WIDTH, ART_HEIGHT, (p) => {
    const f = TANK.frame;
    const g = TANK.glass;
    p.rect(f.x, f.y, f.w, 1, PALETTE.lidLight);
    p.rect(f.x, f.y + 1, f.w, 3, PALETTE.lid);
    p.rect(f.x, f.y + 4, f.w, 1, PALETTE.lidDark);
    p.rect(f.x + 8, f.y + 5, f.w - 16, 1, PALETTE.lamp);
    p.rect(f.x + 4, f.y + 5, f.w - 8, 1, 'rgba(238, 246, 214, 0.35)');
    p.dither(f.x + 4, f.y + 6, f.w - 8, 3, 'rgba(238, 246, 214, 0.14)');

    for (const sx of [f.x, f.x + f.w - 4]) {
      const edge = sx === f.x ? sx : sx + 3;
      p.rect(sx, g.y, 4, g.h + 4, PALETTE.glassEdge);
      p.rect(edge, g.y, 1, g.h + 4, PALETTE.silicone);
      p.rect(sx === f.x ? sx + 1 : sx + 2, g.y, 1, g.h + 4, PALETTE.glassShine);
    }
    p.rect(f.x, g.y + g.h, f.w, 2, PALETTE.glassEdge);
    p.rect(f.x, g.y + g.h + 2, f.w, 2, PALETTE.silicone);
    p.rect(f.x + 4, g.y + g.h, f.w - 8, 1, PALETTE.glassShine);

    p.dither(g.x, g.y, 3, g.h, 'rgba(0, 0, 0, 0.12)');
    p.dither(g.x + g.w - 3, g.y, 3, g.h, 'rgba(0, 0, 0, 0.12)');

    for (const [x0, w0, slope, a] of [[34, 7, 0.45, 0.06], [48, 3, 0.45, 0.05], [118, 5, 0.45, 0.04]]) {
      for (let y = g.y + 6; y < g.y + g.h - 4; y++) {
        p.rect(Math.round(x0 + (y - g.y) * slope), y, w0, 1, `rgba(255, 255, 255, ${a})`);
      }
    }
  });
}

export function buildRoomTextures(scene) {
  buildRoom(scene);
  buildFrame(scene);
}
