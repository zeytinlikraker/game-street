import { el } from './dom.js';
import { SCENE_TIMES } from '../core/Settings.js';
import { t } from '../i18n/index.js';

export function openSettingsPanel({ overlay, settings }) {
  const percent = (value) => `${Math.round(value * 100)}%`;
  const slider = (key, label, switchKey) => {
    const value = el('span', {}, percent(settings.get(key)));
    const input = el('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(settings.get(key) * 100) });
    input.addEventListener('input', () => {
      settings.set(key, Number(input.value) / 100);
      value.textContent = percent(settings.get(key));
    });
    const head = [el('span', {}, t(label))];
    if (switchKey) {
      const on = el('input', { type: 'checkbox' });
      on.checked = settings.get(switchKey);
      on.addEventListener('change', () => settings.set(switchKey, on.checked));
      head.unshift(on);
    }
    return el('label', { class: 'setting' }, el('span', { class: 'setting-head' }, ...head, value), input);
  };

  const choices = SCENE_TIMES.map((time) => {
    const button = el('button', { type: 'button', onClick: () => pick(time) }, t(`time.${time}`));
    return { time, button };
  });
  function pick(time) {
    settings.set('time', time);
    choices.forEach((c) => c.button.classList.toggle('current', c.time === settings.get('time')));
  }

  const panel = el(
    'div',
    { class: 'panel settings-panel' },
    el('h2', {}, t('ui.settings')),
    slider('music', 'ui.music', 'musicOn'),
    slider('sfx', 'ui.sfx', 'sfxOn'),
    slider('dim', 'ui.dim'),
    el(
      'div',
      { class: 'setting' },
      el('span', { class: 'setting-head' }, el('span', {}, t('ui.sceneTime'))),
      el('div', { class: 'time-choices' }, choices.map((c) => c.button)),
      el('p', { class: 'hint' }, t('ui.sceneTimeHint')),
    ),
    el('button', { type: 'button', onClick: () => overlay.close() }, t('ui.close')),
  );
  choices.forEach((c) => c.button.classList.toggle('current', c.time === settings.get('time')));
  overlay.show(panel, { closable: true });
}
