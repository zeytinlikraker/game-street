import { el } from './dom.js';
import { TANK_IDS } from '../data/tanks.js';
import { t } from '../i18n/index.js';

export function openTankPicker({ overlay, state, previews, onPick }) {
  const closable = Boolean(state.current);
  const cards = TANK_IDS.map((id) => {
    const current = id === state.current;
    return el(
      'button',
      { class: `tank-card${current ? ' current' : ''}`, type: 'button', onClick: () => onPick(id) },
      el('img', { class: 'tank-preview', src: previews[id], alt: '' }),
      el('span', { class: 'tank-name' }, t(`tank.${id}.name`)),
      el('span', { class: 'tank-desc' }, t(`tank.${id}.desc`)),
      current ? el('span', { class: 'tank-tag' }, t('ui.current')) : null,
    );
  });
  const panel = el(
    'div',
    { class: 'panel tank-picker' },
    el('h2', {}, t('ui.chooseTank')),
    el('p', { class: 'hint' }, t(closable ? 'ui.changeTankHint' : 'ui.chooseTankHint')),
    el('div', { class: 'tank-grid' }, ...cards),
    closable ? el('button', { type: 'button', onClick: () => overlay.close() }, t('ui.close')) : null,
  );
  overlay.show(panel, { closable });
}
