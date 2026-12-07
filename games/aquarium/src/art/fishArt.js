const pick = (body, rand) => {
  const pts = [...body.values()];
  return pts[Math.floor(rand() * pts.length)];
};

export const FISH_ART = {
  guppy: {
    body: { l: 14, h: 6 },
    colors: { back: '#6f8a6a', base: '#9fb08a', belly: '#d8dcc0', outline: '#2f3a34' },
    tail: { l: 8, h: 10, type: 'fan', color: '#3a78c8', edge: '#2a4f94', accent: '#5b95de' },
    dorsal: { h: 4, u0: 0.2, u1: 0.5, shape: 'back', color: '#e8913c', edge: '#b86a28' },
    anal: { h: 2, u0: 0.4, u1: 0.65, shape: 'back', color: '#a8b090', edge: '#6f7a60' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, cx, cy, bl, ax, scale, rand }) {
      if (scale < 0.6) return;
      for (let i = 0; i < 3; i++) {
        const [x, y] = pick(body, rand);
        if (y <= cy - 1) put(x, y, '#4a5a48');
      }
      for (let x = Math.round(ax + bl * 0.2); x < Math.round(cx + bl * 0.15); x++) {
        if (body.has(`${x},${cy}`)) put(x, cy, 'rgba(255, 255, 255, 0.2)');
      }
    },
  },

  neon_tetra: {
    body: { l: 13, h: 5 },
    colors: { back: '#3b4f6b', base: '#8fb2c8', belly: '#e8eef0', outline: '#26303d' },
    tail: { l: 4, h: 6, type: 'fork', color: '#aebfcf', edge: '#7f93a6' },
    dorsal: { h: 2, u0: 0.35, u1: 0.55, shape: 'back', color: '#8fa3b6', edge: '#5f7286' },
    anal: { h: 2, u0: 0.4, u1: 0.65, shape: 'back', color: '#aebfcf', edge: '#7f93a6' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, cx, cy, bh, bl, ax, scale }) {
      const row = bh >= 5 ? cy - 1 : cy;
      for (let x = Math.round(ax + bl * 0.15); x <= Math.round(ax + bl * 0.92); x++) {
        if (body.has(`${x},${row}`)) put(x, row, '#47e0ff');
        if (scale >= 0.6 && body.has(`${x},${row + 1}`)) put(x, row + 1, '#2a8fd0');
      }
      if (scale < 0.6) return;
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (y >= cy + 1 && x < ax + bl * 0.58) put(x, y, '#d8473f');
      }
    },
  },

  angelfish: {
    body: { l: 12, h: 11 },
    colors: { back: '#c4ccd4', base: '#e6eaee', belly: '#f6f6f2', outline: '#59616c' },
    tail: { l: 4, h: 8, type: 'fan', color: '#dfe5eb', edge: '#9aa5b3' },
    dorsal: { h: 9, u0: 0.2, u1: 0.85, shape: 'tri', color: '#dbe2e9', edge: '#8e9aa9' },
    anal: { h: 8, u0: 0.25, u1: 0.85, shape: 'tri', color: '#dbe2e9', edge: '#8e9aa9' },
    eye: { size: 1, x: 0.3, color: '#d8473f' },
    pattern({ put, has, ax, bl, cy, bh, h, maxY, scale }) {
      const width = 1;
      for (const u of [0.3, 0.62]) {
        const bx = Math.round(ax + bl * u);
        for (let w = 0; w < width; w++) {
          for (let y = 0; y < h; y++) if (has(bx + w, y)) put(bx + w, y, '#454b5a');
        }
      }
      if (scale < 0.9) return;
      const x = Math.round(ax + bl * 0.55);
      const base = maxY[x];
      if (base === undefined) return;
      for (let j = 1; j <= 6; j++) put(x, base + j, j % 3 === 0 ? '#9aa5b3' : '#dbe2e9');
    },
  },

  corydoras: {
    body: { l: 14, h: 8 },
    flatBelly: true,
    colors: { back: '#9a8060', base: '#cdb185', belly: '#e8dab8', outline: '#5a4a38' },
    tail: { l: 5, h: 7, type: 'fork', color: '#b09468', edge: '#6b5640' },
    dorsal: { h: 4, u0: 0.3, u1: 0.55, shape: 'tri', color: '#a68a62', edge: '#6b5640' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, cy, bh, bl, ax, scale, rand, maxY }) {
      if (scale >= 0.5) {
        for (const key of body.keys()) {
          const [x, y] = key.split(',').map(Number);
          if (y < cy + bh * 0.1 && rand() < 0.07) put(x, y, '#5a4733');
        }
      }
      if (scale < 0.6) return;
      const snout = Math.round(ax + bl);
      const y = maxY[snout - 1] ?? cy + 1;
      put(snout, y - 1, '#6b5640');
      put(snout + 1, y, '#6b5640');
    },
  },

  betta: {
    body: { l: 13, h: 7 },
    colors: { back: '#7a1f3a', base: '#c23552', belly: '#e0607a', outline: '#3a0f1f' },
    tail: { l: 13, h: 16, type: 'flow', color: '#d6405e', edge: '#8a2040', accent: '#a63a64' },
    dorsal: { h: 5, u0: 0.3, u1: 0.65, shape: 'round', color: '#d6405e', edge: '#8a2040' },
    anal: { h: 7, u0: 0.15, u1: 0.8, shape: 'flow', color: '#d6405e', edge: '#8a2040' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, scale, rand }) {
      if (scale < 0.6) return;
      for (let i = 0; i < 6; i++) {
        const [x, y] = pick(body, rand);
        put(x, y, '#6a8fe0');
      }
    },
  },

  flowerhorn: {
    body: { l: 26, h: 17 },
    hump: 3,
    colors: { back: '#c94a5c', base: '#ea7480', belly: '#f6a9a9', outline: '#5a1f2b' },
    tail: { l: 9, h: 14, type: 'fan', color: '#e8606e', edge: '#9a3040', accent: '#f0a0a8' },
    dorsal: { h: 7, u0: 0.1, u1: 0.7, shape: 'round', color: '#e8606e', edge: '#9a3040' },
    anal: { h: 6, u0: 0.2, u1: 0.7, shape: 'round', color: '#e8606e', edge: '#9a3040' },
    eye: { size: 2, x: 0.32 },
    pattern({ put, body, cx, cy, bl, bh, scale, rand, hr }) {
      if (scale < 0.5) return;
      const big = scale >= 0.9;
      for (let i = 0; i < 3; i++) {
        const x = Math.round(cx - bl * 0.4 + i * bl * 0.17);
        for (let dx = 0; dx < (big ? 2 : 1); dx++) {
          for (let dy = 0; dy < 2; dy++) if (body.has(`${x + dx},${cy - 1 + dy}`)) put(x + dx, cy - 1 + dy, '#2b1c28');
        }
      }
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (y > cy + 2 && x < cx + bl * 0.1 && rand() < 0.1) put(x, y, '#5cc8ec');
      }
      if (hr >= 2) put(Math.round(cx + bl * 0.22), Math.round(cy - bh * 0.42 - hr * 0.8), '#ffb0b0');
    },
  },

  clownfish: {
    body: { l: 14, h: 9 },
    colors: { back: '#d8661c', base: '#f2892b', belly: '#f7a85a', outline: '#4a2008' },
    tail: { l: 5, h: 8, type: 'fan', color: '#f2892b', edge: '#16121a' },
    dorsal: { h: 4, u0: 0.2, u1: 0.8, shape: 'round', color: '#f2892b', edge: '#16121a' },
    anal: { h: 3, u0: 0.4, u1: 0.75, shape: 'round', color: '#f2892b', edge: '#16121a' },
    eye: { size: 1, x: 0.36 },
    pattern({ put, has, ax, bl, h, scale }) {
      const dark = scale >= 0.6;
      for (const u of [0.66, 0.34]) {
        const x0 = Math.round(ax + bl * u);
        const width = scale >= 0.9 ? 2 : 1;
        for (let y = 0; y < h; y++) {
          for (let w = 0; w < width; w++) if (has(x0 + w, y)) put(x0 + w, y, '#f4f1e6');
          if (dark && has(x0 - 1, y)) put(x0 - 1, y, '#16121a');
          if (dark && has(x0 + width, y)) put(x0 + width, y, '#16121a');
        }
      }
    },
  },

  blue_tang: {
    body: { l: 16, h: 12 },
    colors: { back: '#1f4fb8', base: '#2f78e0', belly: '#4a9af0', outline: '#14264f' },
    tail: { l: 5, h: 10, type: 'fork', color: '#f2d23a', edge: '#c8a020' },
    dorsal: { h: 4, u0: 0.15, u1: 0.85, shape: 'back', color: '#2f78e0', edge: '#14264f' },
    anal: { h: 3, u0: 0.25, u1: 0.8, shape: 'back', color: '#2f78e0', edge: '#14264f' },
    eye: { size: 1, x: 0.3 },
    pattern({ put, body, cy, bh, bl, ax, scale }) {
      if (scale < 0.5) return;
      const reach = Math.max(1, Math.round(bh * 0.1));
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        const u = (x - ax) / bl;
        if (u < 0.12 || u > 0.82) continue;
        const wave = cy + Math.sin((x - ax) * 0.55) * bh * 0.13;
        if (Math.abs(y - wave) <= reach - 0.4) put(x, y, '#0f1838');
      }
    },
  },

  yellow_tang: {
    body: { l: 16, h: 12 },
    colors: { back: '#e8c020', base: '#f6dc3a', belly: '#fbeb7a', outline: '#8a6a10' },
    tail: { l: 5, h: 9, type: 'fan', color: '#f6dc3a', edge: '#c8a020' },
    dorsal: { h: 4, u0: 0.12, u1: 0.88, shape: 'back', color: '#f6dc3a', edge: '#c8a020' },
    anal: { h: 3, u0: 0.25, u1: 0.8, shape: 'back', color: '#f6dc3a', edge: '#c8a020' },
    eye: { size: 1, x: 0.32 },
    pattern({ put, body, cy, ax, scale }) {
      if (scale < 0.9) return;
      const x = ax + 1;
      if (body.has(`${x},${cy}`)) put(x, cy, '#f4f1e6');
    },
  },

  royal_gramma: {
    body: { l: 12, h: 6 },
    colors: { back: '#7a2fc0', base: '#a24ee8', belly: '#c486f0', outline: '#3a1560' },
    tail: { l: 4, h: 6, type: 'fan', color: '#f4d23a', edge: '#c8a020' },
    dorsal: { h: 3, u0: 0.2, u1: 0.7, shape: 'back', color: '#a24ee8', edge: '#5a2a90' },
    anal: { h: 2, u0: 0.3, u1: 0.7, shape: 'back', color: '#f4d23a', edge: '#c8a020' },
    eye: { size: 1, x: 0.34 },
    pattern({ put, body, ax, bl, cy, bh }) {
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        if ((x - ax) / bl < 0.48) put(x, y, y < cy - bh * 0.1 ? '#d8b020' : '#f4d23a');
      }
    },
  },

  pufferfish: {
    body: { l: 14, h: 13 },
    colors: { back: '#b8985a', base: '#dcc088', belly: '#f4ebd0', outline: '#5a4524' },
    tail: { l: 4, h: 6, type: 'fan', color: '#c8a868', edge: '#8a6c3c' },
    dorsal: { h: 3, u0: 0.5, u1: 0.72, shape: 'round', color: '#c8a868', edge: '#8a6c3c' },
    anal: { h: 3, u0: 0.5, u1: 0.72, shape: 'round', color: '#c8a868', edge: '#8a6c3c' },
    eye: { size: 2, x: 0.3 },
    pattern({ put, body, cy, scale, rand }) {
      if (scale < 0.5) return;
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (y < cy + 1 && rand() < 0.09) put(x, y, '#6a5230');
      }
    },
  },

  goldfish: {
    body: { l: 16, h: 9 },
    colors: { back: '#d8541a', base: '#f2822a', belly: '#f8b060', outline: '#6a2a10' },
    tail: { l: 9, h: 12, type: 'flow', color: '#f2822a', edge: '#c8541a', accent: '#f8a050' },
    dorsal: { h: 5, u0: 0.2, u1: 0.6, shape: 'back', color: '#f2822a', edge: '#c8541a' },
    anal: { h: 3, u0: 0.4, u1: 0.65, shape: 'back', color: '#f2822a', edge: '#c8541a' },
    eye: { size: 1, x: 0.32 },
  },

  ryukin: {
    body: { l: 13, h: 12 },
    hump: 4,
    colors: { back: '#c8281c', base: '#e84a30', belly: '#f6f0e4', outline: '#5a1410' },
    tail: { l: 12, h: 16, type: 'flow', color: '#f4efe2', edge: '#e84a30', accent: '#f4a090' },
    dorsal: { h: 8, u0: 0.1, u1: 0.7, shape: 'round', color: '#e84a30', edge: '#a02018' },
    anal: { h: 5, u0: 0.2, u1: 0.6, shape: 'round', color: '#f4efe2', edge: '#e84a30' },
    eye: { size: 1, x: 0.34 },
    pattern({ put, body, ax, bl, cy, bh }) {
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        const u = (x - ax) / bl;
        if (u > 0.25 && u < 0.7 && y > cy - bh * 0.12) put(x, y, '#f4efe2');
      }
    },
  },

  koi: {
    body: { l: 22, h: 8 },
    colors: { back: '#e8e4d8', base: '#f4f1e6', belly: '#fafaf2', outline: '#5a5a58' },
    tail: { l: 7, h: 9, type: 'fan', color: '#f4f1e6', edge: '#c8c4b8' },
    dorsal: { h: 3, u0: 0.3, u1: 0.55, shape: 'back', color: '#f0ece0', edge: '#c8c4b8' },
    anal: { h: 2, u0: 0.4, u1: 0.6, shape: 'back', color: '#f0ece0', edge: '#c8c4b8' },
    eye: { size: 1, x: 0.38 },
    pattern({ put, body, ax, bl, cy, bh }) {
      const patches = [
        { u: 0.8, rx: 0.08, ry: 0.5, color: '#e8541c' },
        { u: 0.46, rx: 0.14, ry: 0.55, color: '#e8541c' },
        { u: 0.2, rx: 0.08, ry: 0.45, color: '#e8541c' },
        { u: 0.62, rx: 0.05, ry: 0.28, color: '#1a1620' },
        { u: 0.32, rx: 0.04, ry: 0.22, color: '#1a1620' },
      ];
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        for (const patch of patches) {
          const dx = (x - (ax + bl * patch.u)) / (bl * patch.rx);
          const dy = (y - (cy - bh * 0.12)) / (bh * patch.ry);
          if (dx * dx + dy * dy <= 1) put(x, y, patch.color);
        }
      }
    },
  },

  weather_loach: {
    body: { l: 24, h: 5 },
    colors: { back: '#6a5a44', base: '#a89470', belly: '#d8c8a0', outline: '#3a2e20' },
    tail: { l: 4, h: 5, type: 'fan', color: '#8a7a58', edge: '#5a4a34' },
    dorsal: { h: 2, u0: 0.4, u1: 0.62, shape: 'back', color: '#8a7a58', edge: '#5a4a34' },
    anal: { h: 2, u0: 0.55, u1: 0.72, shape: 'back', color: '#8a7a58', edge: '#5a4a34' },
    eye: { size: 1, x: 0.4 },
    pattern({ put, body, cy, scale, rand, maxY, ax, bl }) {
      if (scale < 0.5) return;
      for (const key of body.keys()) {
        const [x, y] = key.split(',').map(Number);
        if (y <= cy && rand() < 0.14) put(x, y, '#4a3c2a');
      }
      if (scale < 0.9) return;
      const snout = Math.round(ax + bl);
      const y = maxY[snout - 1] ?? cy + 1;
      put(snout, y, '#3a2e20');
      put(snout + 1, y + 1, '#3a2e20');
    },
  },

  minnow: {
    body: { l: 12, h: 4 },
    colors: { back: '#4a5a40', base: '#aab8b0', belly: '#e8eee8', outline: '#2c3a32' },
    tail: { l: 4, h: 5, type: 'fork', color: '#b8c4bc', edge: '#7a8a82' },
    dorsal: { h: 2, u0: 0.35, u1: 0.55, shape: 'back', color: '#98a8a0', edge: '#66766e' },
    eye: { size: 1, x: 0.34 },
    pattern({ put, body, cy, ax, bl }) {
      for (let x = Math.round(ax + bl * 0.1); x <= Math.round(ax + bl * 0.92); x++) {
        if (body.has(`${x},${cy}`)) put(x, cy, '#3a4a50');
      }
    },
  },

  moon_jelly: { jelly: true },
};
