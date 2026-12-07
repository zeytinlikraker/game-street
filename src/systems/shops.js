export function gameForFacade(games, facadeId) {
  return games.find((g) => g.facade === facadeId) || null;
}

export function gameLink(game, lang) {
  const url = new URL(game.url);
  if (lang) url.searchParams.set('lang', lang);
  return url.href;
}

export function isTap(pointer, threshold) {
  return Math.hypot(pointer.upX - pointer.downX, pointer.upY - pointer.downY) < threshold;
}
