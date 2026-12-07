// Single way every game returns to Game Street (games/<id>/index.html -> ../../index.html).
const HOME = new URL('../index.html', import.meta.url).href;

export function goHome() {
  window.location.href = HOME;
}
