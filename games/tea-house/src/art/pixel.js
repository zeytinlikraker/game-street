export const WIDTH = 360;
export const HEIGHT = 480;
export const PX = 2;
export const ART_WIDTH = WIDTH / PX;
export const ART_HEIGHT = HEIGHT / PX;

function createPainter(ctx) {
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * PX, y * PX, w * PX, h * PX);
  };

  const clear = (x, y, w, h) => ctx.clearRect(x * PX, y * PX, w * PX, h * PX);

  const dither = (x, y, w, h, color) => {
    for (let j = 0; j < h; j++) {
      for (let i = (x + y + j) % 2; i < w; i += 2) rect(x + i, y + j, 1, 1, color);
    }
  };

  const shape = (pixels, fill, outline) => {
    if (outline) {
      for (const [x, y] of pixels.values()) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!pixels.has(`${x + dx},${y + dy}`)) rect(x + dx, y + dy, 1, 1, outline);
        }
      }
    }
    for (const [x, y] of pixels.values()) rect(x, y, 1, 1, fill);
  };

  return { rect, clear, dither, shape };
}

export function drawMap({ rect }, rows, colors, offsetX = 0, offsetY = 0) {
  rows.forEach((row, y) => {
    [...row].forEach((key, x) => {
      if (colors[key]) rect(offsetX + x, offsetY + y, 1, 1, colors[key]);
    });
  });
}

export function ellipsePixels(cx, cy, rx, ry, maxY = Infinity, pixels = new Map()) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const inside = ((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1;
      if (inside && y <= maxY) pixels.set(`${x},${y}`, [x, y]);
    }
  }
  return pixels;
}

export function makeTexture(scene, key, width, height, draw) {
  const texture = scene.textures.createCanvas(key, width * PX, height * PX);
  const painter = createPainter(texture.getContext());
  draw(painter);
  texture.refresh();
  return { texture, painter };
}
