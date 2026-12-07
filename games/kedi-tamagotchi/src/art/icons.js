import { PX } from './layout.js';

const MAPS = {
  ic_hunger: {
    colors: { D: 0x8b3a10, R: 0xc4622a, W: 0xf0e6d2 },
    rows: ['..DDDD..', '.DRRRRD.', '.DRRRRD.', '..DRRD..', '...WW...', '..WWW...', '.WW.....', 'W.......'],
  },
  ic_heart: {
    colors: { R: 0xe63946, P: 0xff9aa2 },
    rows: ['.RR..RR.', 'RPRRRRRR', 'RRRRRRRR', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '...RR...', '........'],
  },
  ic_bolt: {
    colors: { Y: 0xffd166 },
    rows: ['....YY..', '...YY...', '..YY....', '.YYYYY..', '...YY...', '..YY....', '.YY.....', '........'],
  },
  ic_drop: {
    colors: { B: 0x457b9d, W: 0xcdeaf5 },
    rows: ['...BB...', '...BB...', '..BBBB..', '.BBBBBB.', '.BWBBBB.', '.BWBBBB.', '..BBBB..', '........'],
  },
  ic_fun: {
    colors: { P: 0x9b59b6, W: 0xe6d0f2 },
    rows: ['..PPPP..', '.PWPPPP.', 'PWPPPPPP', 'PPPPPPPP', 'PPPPPPPP', 'PPPPPPPP', '.PPPPPP.', '..PPPP..'],
  },
  ic_moon: {
    colors: { Y: 0xffd166 },
    rows: ['..YYYY..', '.YYY....', 'YYY.....', 'YYY.....', 'YYY.....', '.YYY..Y.', '..YYYY..', '........'],
  },
  ic_sun: {
    colors: { Y: 0xffd166, O: 0xffb700 },
    rows: ['...O....', '.O.Y.O..', '..YYY...', 'OYYYYYO.', '..YYY...', '.O.Y.O..', '...O....', '........'],
  },
  ic_pill: {
    colors: { R: 0xe63946, W: 0xf0f0f0 },
    rows: ['.....RR.', '....RRRR', '...RRRR.', '..WRRR..', '.WWWR...', 'WWWW....', '.WW.....', '........'],
  },
  ic_home: {
    colors: { H: 0xf4a261, D: 0x8b3a10 },
    rows: ['...HH...', '..HHHH..', '.HHHHHH.', 'HHHHHHHH', '.HHDDHH.', '.HHDDHH.', '.HHDDHH.', '........'],
  },
  ic_gear: {
    colors: { G: 0xf4a261 },
    rows: ['...GG...', '.G.GG.G.', '..GGGG..', 'GGG..GGG', 'GGG..GGG', '..GGGG..', '.G.GG.G.', '...GG...'],
  },
  ic_note: {
    colors: { N: 0xf4a261 },
    rows: ['..NNNNN.', '..N...N.', '..N...N.', '..N...N.', 'NNN.NNN.', 'NNN.NNN.', '........', '........'],
  },
  ic_sound: {
    colors: { S: 0xf4a261 },
    rows: ['...S....', '..SS..S.', 'SSSS.S.S', 'SSSS.S.S', 'SSSS.S.S', '..SS..S.', '...S....', '........'],
  },
  ic_wardrobe: {
    colors: { H: 0xf4a261 },
    rows: ['...HH...', '..H..H..', '...H....', '..HHH...', '.H...H..', 'HHHHHHH.', '........', '........'],
  },
  ic_word: {
    colors: { W: 0xf4a261 },
    rows: ['..WWWW..', '.WW..WW.', 'WW....WW', 'WWWWWWWW', 'WW....WW', 'WW....WW', '........', '........'],
  },
  ic_sparkle: {
    colors: { Y: 0xffd166, W: 0xffffff },
    rows: ['...Y....', '...Y....', '.YYWYY..', '...Y....', '...Y....', '.....Y..', '....YYY.', '.....Y..'],
  },
  ic_reset: {
    colors: { R: 0xf4a261 },
    rows: ['.RRRRR..', 'R.....R.', 'R....RRR', 'R.....R.', 'R.......', '.RRRRR..', '........', '........'],
  },
};

const OFF_MARK = 0xe63946;
const OFF_BASES = { ic_note_off: 'ic_note', ic_sound_off: 'ic_sound' };

function paint(scene, key, map, crossed) {
  const gfx = scene.make.graphics({ x: 0, y: 0, add: false });
  map.rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (map.colors[ch] === undefined) return;
      gfx.fillStyle(map.colors[ch], 1);
      gfx.fillRect(x * PX, y * PX, PX, PX);
    });
  });
  if (crossed) {
    gfx.fillStyle(OFF_MARK, 1);
    for (let i = 0; i < 8; i++) gfx.fillRect(i * PX, i * PX, PX, PX);
  }
  gfx.generateTexture(key, map.rows[0].length * PX, map.rows.length * PX);
  gfx.destroy();
}

export function buildIconTextures(scene) {
  Object.entries(MAPS).forEach(([key, map]) => paint(scene, key, map, false));
  Object.entries(OFF_BASES).forEach(([key, base]) => paint(scene, key, MAPS[base], true));
}
