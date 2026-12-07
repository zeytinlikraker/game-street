export const WIDTH = 360;
export const HEIGHT = 480;
export const PX = 2;
export const ART_WIDTH = WIDTH / PX;
export const ART_HEIGHT = HEIGHT / PX;

export function createPainter(ctx) {
  const rect = (x, y, w, h, color, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x * PX, y * PX, w * PX, h * PX);
    ctx.globalAlpha = 1;
  };

  const dither = (x, y, w, h, color) => {
    for (let j = 0; j < h; j++) {
      for (let i = (x + y + j) % 2; i < w; i += 2) rect(x + i, y + j, 1, 1, color);
    }
  };

  return { rect, dither };
}

export function canvasTexture(scene, key, artWidth, artHeight, draw) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const texture = scene.textures.createCanvas(key, artWidth * PX, artHeight * PX);
  draw(createPainter(texture.getContext()), texture.getContext());
  texture.refresh();
  return texture;
}
