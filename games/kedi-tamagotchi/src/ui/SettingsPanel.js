import { el } from './dom.js';
import { t } from '../i18n/index.js';

const SLIDERS = [
  ['music', 'musicOn'],
  ['sfx', 'sfxOn'],
];

export default class SettingsPanel {
  constructor(settings, overlay) {
    this.settings = settings;
    this.overlay = overlay;
  }

  open() {
    const { settings } = this;
    const rows = SLIDERS.map(([key, switchKey]) =>
      el(
        'label',
        { class: 'setting setting-range' },
        el('span', {}, t(`settings.${key}`)),
        el('input', {
          type: 'checkbox',
          checked: settings.get(switchKey),
          onchange: (event) => settings.set(switchKey, event.target.checked),
        }),
        el('input', {
          type: 'range',
          min: 0,
          max: 100,
          step: 5,
          value: Math.round(settings.get(key) * 100),
          oninput: (event) => settings.set(key, Number(event.target.value) / 100),
        }),
      ),
    );
    const panel = el(
      'div',
      { class: 'panel' },
      el('h2', {}, t('settings.title')),
      rows,
      el('button', { onclick: () => this.overlay.hide() }, t('settings.close')),
    );
    this.overlay.show(panel);
  }
}
