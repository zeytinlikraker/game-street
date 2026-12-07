import { el } from './dom.js';
import { SPECIES, SPECIES_IDS, TANK_CAPACITY } from '../data/species.js';
import { capacityUsed } from '../core/GameState.js';
import { t } from '../i18n/index.js';

export function openFishPanel({ overlay, state, tankId, previews }) {
  const segments = Array.from({ length: TANK_CAPACITY }, () => el('span', { class: 'cap-seg' }));
  const note = el('span', { class: 'cap-note' });
  const total = el(
    'div',
    { class: 'fish-total' },
    el('div', { class: 'cap-head' }, el('span', {}, t('ui.tankCapacity')), note),
    el('div', { class: 'cap-bar' }, segments),
  );
  const rows = SPECIES_IDS.filter((id) => SPECIES[id].tanks.includes(tankId)).map((id) => {
    const qty = el('span', { class: 'fish-qty' });
    const minus = el('button', { class: 'fish-step', type: 'button', onClick: () => change(() => state.removeFish(tankId, id)) }, '−');
    const plus = el('button', { class: 'fish-step', type: 'button', onClick: () => change(() => state.addFish(tankId, id)) }, '+');
    const row = el(
      'div',
      { class: 'fish-row' },
      el('img', { class: 'fish-preview', src: previews[id], alt: '' }),
      el('span', { class: 'fish-name' }, t(`fish.${id}.name`)),
      minus,
      qty,
      plus,
    );
    return { id, row, qty, minus, plus };
  });

  function refresh() {
    const used = capacityUsed(state.fishOf(tankId));
    note.textContent = used >= TANK_CAPACITY ? t('ui.fishFull') : '';
    segments.forEach((seg, i) => seg.classList.toggle('filled', i < used));
    for (const { id, qty, minus, plus } of rows) {
      const count = state.countOf(id, tankId);
      qty.textContent = count;
      minus.disabled = count === 0;
      plus.disabled = used + SPECIES[id].capacity > TANK_CAPACITY;
    }
  }

  function change(action) {
    action();
    refresh();
  }

  const panel = el(
    'div',
    { class: 'panel fish-panel' },
    el('h2', {}, t('ui.fishTitle')),
    total,
    el('div', { class: 'fish-list' }, rows.map((r) => r.row)),
    el('button', { type: 'button', onClick: () => overlay.close() }, t('ui.close')),
  );
  refresh();
  overlay.show(panel, { closable: true });
}
