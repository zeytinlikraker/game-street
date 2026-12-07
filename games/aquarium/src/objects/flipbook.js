export function flipbook(scene, image, frames, offset = 0) {
  let i = 0;
  let stopped = false;
  let timer = null;
  const step = () => {
    if (stopped || !image.active) return;
    const [key, ms] = frames[i];
    image.setTexture(key);
    i = (i + 1) % frames.length;
    timer = scene.time.delayedCall(ms, step);
  };
  timer = scene.time.delayedCall(offset, step);
  return () => {
    stopped = true;
    timer?.remove();
  };
}
