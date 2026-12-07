import { PALETTE as C } from './palette.js';
import { makeTexture, drawMap } from './pixel.js';
import { INGREDIENTS } from '../data/ingredients.js';

const COLORS = {
  k: C.catLine, w: '#f4ecdb', c: C.cream, g: '#7fb67a', G: '#527d55', y: '#e6cf6a', Y: '#bf9f43',
  b: '#a8623a', B: '#744029', o: '#d99a35', O: '#a96f24', t: '#8a4a2e', p: '#a58fc0', P: '#76619a',
  r: '#d9808f', R: '#a9556a', a: '#c9594f', A: '#8f3a3a', i: '#cfe4ee', I: '#7fa8bf', v: '#6a4434', n: '#d9ad62',
  N: '#a97c3f', m: '#9dbb55', M: '#647f34', q: '#c96a40', e: '#d8c98a', E: '#a8955c',
};

const ICONS = {
  black_tea: ['.......', '....tt.', '..tttt.', '.ttkt..', '.tktt..', '.kt....', 'k......'],
  green_tea: ['.......', '....gg.', '..gggg.', '.ggGg..', '.gGgg..', '.Gg....', 'G......'],
  mint: ['...g...', '..ggg..', 'gg.G.gg', 'gggGggg', '.ggGgg.', '...G...', '...G...'],
  lemon: ['..YYY..', '.YyyyY.', 'YywywyY', 'Yyywyyy', 'YywywyY', '.YyyyY.', '..YYY..'],
  cinnamon: ['.....bb', '....bbB', '.bbbbB.', 'bbBbB..', '.bBB...', 'bbB....', 'bB.....'],
  chamomile: ['..w.w..', '.wwwww.', 'wwyyyww', '.wyYyw.', 'wwyyyww', '.wwwww.', '..w.w..'],
  honey: ['...o...', '...o...', '..ooo..', '.ooooo.', '.owooo.', '.oooOo.', '..OOO..'],
  milk: ['..ccc..', '..www..', '.wwwww.', '.wcccw.', '.wcccw.', '.wwwww.', '.wwwww.'],
  rooibos: ['.q...q.', '..q.qB.', '.qBqq..', '...qBq.', '.qqB.q.', 'qB..qB.', '...q...'],
  white_tea: ['.....e.', '....ee.', '.e.eeE.', 'ee.eE..', 'eEeE...', '.eE....', '.E.....'],
  oolong: ['..GGG..', '.G...G.', 'G..gg.G', 'G.g..gG', 'G.ggg.G', '.G...G.', '..GGG..'],
  matcha: ['.......', '...m...', '..mmm..', '.mmmMm.', 'wwwwwww', '.wwwww.', '..www..'],
  lavender: ['...p...', '..pPp..', '...p...', '..PpP..', '.p.G.p.', '..gGg..', '...G...'],
  ginger: ['...nn..', '..nnN..', 'nn.nn..', 'nnnnnn.', '.Nnnnnn', '..nnNnn', '...NN..'],
  apple: ['...G...', '.gg....', '.aa.aa.', 'aawaaaa', 'aaaaaaA', '.aaaaA.', '..A.A..'],
  rose: ['..rrr..', '.rRRRr.', 'rRrrRr.', '.rRRr..', '..rrG..', '.gg.G..', '....G..'],
  jasmine: ['.ww.ww.', 'wwwwwww', '.wwywww', '..yyy..', '.wwywww', 'wwwwwww', '.ww.ww.'],
  ice: ['.IIII..', '.IiwiI.', '.IwiiI.', '.IIIIII', '...IiwI', '...IiiI', '...IIII'],
  vanilla: ['.....v.', '....vv.', '.w.vv..', 'wywv...', '.vv....', 'vv.....', 'v......'],
  cream: ['...w...', '..www..', '..cww..', '.wwwww.', '.cwwww.', 'wwwwwww', '.ccccc.'],
};

const TINS = {
  black_tea: { body: '#8a5258', shade: '#6e404a' },
  green_tea: { body: '#6f8a66', shade: '#546b50' },
  rooibos: { body: '#a9604a', shade: '#85483a' },
  white_tea: { body: '#a8a294', shade: '#857f74' },
  oolong: { body: '#76668a', shade: '#5a4d6c' },
  matcha: { body: '#879a54', shade: '#68793f' },
};

function box({ rect }, x, y, w, h, fill) {
  rect(x + 1, y, w - 2, h, C.catLine);
  rect(x, y + 1, w, h - 2, C.catLine);
  rect(x + 1, y + 1, w - 2, h - 2, fill);
}

function drawTin(painter, id) {
  const { rect } = painter;
  const { body, shade } = TINS[id];
  box(painter, 1, 3, 13, 15, body);
  rect(11, 4, 2, 13, shade);
  box(painter, 2, 0, 11, 5, shade);
  rect(3, 1, 9, 1, body);
  rect(3, 7, 9, 9, C.cream);
  drawMap(painter, ICONS[id], COLORS, 4, 8);
}

function drawJar(painter, id) {
  const { rect } = painter;
  box(painter, 1, 3, 13, 15, '#71858c');
  rect(2, 15, 11, 2, '#5d7078');
  drawMap(painter, ICONS[id], COLORS, 4, 8);
  rect(3, 5, 1, 9, '#a9bfc2');
  box(painter, 3, 0, 9, 5, C.woodHi);
  rect(4, 3, 7, 1, C.woodDark);
}

function drawHoneyPot(painter) {
  const { rect } = painter;
  box(painter, 0, 6, 15, 12, '#c98a32');
  rect(11, 8, 3, 8, '#a96f24');
  rect(2, 8, 1, 7, '#ecbc68');
  box(painter, 2, 2, 11, 5, C.curtain);
  rect(3, 5, 9, 1, C.cream);
  rect(4, 9, 7, 7, C.cream);
  drawMap(painter, ICONS.honey, COLORS, 4, 9);
}

function drawBottle(painter) {
  const { rect } = painter;
  box(painter, 4, 2, 7, 6, '#eadfca');
  box(painter, 2, 6, 11, 12, '#eadfca');
  rect(5, 6, 5, 2, '#eadfca');
  box(painter, 4, 0, 7, 3, C.teapot);
  rect(3, 9, 9, 6, C.teapotLight);
  rect(5, 10, 5, 4, '#f4ecdb');
  rect(10, 15, 2, 2, '#c9bda8');
}

function drawIceBucket(painter) {
  const { rect } = painter;
  rect(3, 4, 4, 4, COLORS.I);
  rect(4, 5, 2, 2, COLORS.i);
  rect(8, 3, 4, 5, COLORS.I);
  rect(9, 4, 2, 3, COLORS.i);
  box(painter, 1, 7, 13, 11, '#8f9ca8');
  rect(11, 8, 2, 9, '#6f7c88');
  rect(2, 8, 11, 1, '#b8c4cc');
  rect(4, 9, 7, 7, C.cream);
  drawMap(painter, ICONS.ice, COLORS, 4, 9);
}

function drawPitcher(painter) {
  const { rect } = painter;
  box(painter, 3, 3, 8, 4, '#d99aa0');
  rect(1, 3, 3, 2, C.catLine);
  box(painter, 1, 6, 12, 12, '#d99aa0');
  rect(13, 8, 2, 1, C.catLine);
  rect(14, 9, 1, 5, C.catLine);
  rect(13, 14, 2, 1, C.catLine);
  rect(10, 7, 2, 10, '#b8737e');
  rect(3, 8, 8, 9, '#f4ecdb');
  drawMap(painter, ICONS.cream, { ...COLORS, w: '#d9c8a9', c: '#a9988a' }, 3, 9);
}

function drawVanillaVial(painter) {
  const { rect } = painter;
  box(painter, 5, 3, 5, 4, '#8a5a40');
  box(painter, 2, 6, 11, 12, '#8a5a40');
  rect(5, 6, 5, 2, '#8a5a40');
  box(painter, 4, 0, 7, 3, '#d9ab55');
  rect(3, 9, 9, 8, C.cream);
  drawMap(painter, ICONS.vanilla, COLORS, 4, 9);
}

const SPECIAL = {
  honey: drawHoneyPot, milk: drawBottle, ice: drawIceBucket, cream: drawPitcher, vanilla: drawVanillaVial,
};

export function buildIngredientTextures(scene) {
  for (const { id, type } of INGREDIENTS) {
    makeTexture(scene, `jar_${id}`, 15, 18, (painter) => {
      if (type === 'base') drawTin(painter, id);
      else if (SPECIAL[id]) SPECIAL[id](painter);
      else drawJar(painter, id);
    });
    makeTexture(scene, `icon_${id}`, 7, 7, (painter) => drawMap(painter, ICONS[id], COLORS));
  }
}
