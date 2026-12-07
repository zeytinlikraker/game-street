import { t } from '../i18n/index.js';

export function titleFor(care) {
  if (!care) return t('game.title');
  if (care.food < 0.25) return t('title.hungry');
  if (care.clean < 0.25) return t('title.dirty');
  return t('game.title');
}

export function watchTitle(state) {
  const update = () => {
    const title = titleFor(state.careOf());
    if (document.title !== title) document.title = title;
  };
  state.on('stats', update);
  state.on('tank', update);
  update();
}
