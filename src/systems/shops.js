export function gameForFacade(games, facadeId) {
  return games.find((g) => g.facade === facadeId) || null;
}

// Game urls are relative to the street page, so they keep working under any sub-path.
export function gameLink(game, lang) {
  return lang ? `${game.url}?lang=${encodeURIComponent(lang)}` : game.url;
}

export function isTap(pointer, threshold) {
  return Math.hypot(pointer.upX - pointer.downX, pointer.upY - pointer.downY) < threshold;
}
