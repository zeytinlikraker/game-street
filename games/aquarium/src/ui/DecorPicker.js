import { el } from './dom.js';
import { decorFor } from '../data/decor.js';
import { t } from '../i18n/index.js';

export function openDecorPicker({ overlay, state, tankId, slot, previews, onPick }) {
  const current = state.decorOf(tankId)[slot];
  const card = (id) =>
    el(
      'button',
      { class: `decor-card${id === current ? ' current' : ''}`, type: 'button', onClick: () => onPick(id) },
      id ? el('img', { class: 'decor-preview', src: previews[id], alt: '' }) : el('span', { class: 'decor-none' }, '×'),
      el('span', { class: 'decor-name' }, id ? t(`decor.${id}.name`) : t('ui.empty')),
    );
  const panel = el(
    'div',
    { class: 'panel decor-picker' },
    el('h2', {}, t('ui.slotTitle', { n: slot + 1 })),
    el('div', { class: 'decor-grid' }, card(null), ...decorFor(tankId).map(card)),
    el('button', { type: 'button', onClick: () => overlay.close() }, t('ui.close')),
  );
  overlay.show(panel, { closable: true });
}
