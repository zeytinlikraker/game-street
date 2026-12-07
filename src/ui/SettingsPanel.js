import { el } from './dom.js';
import { t, LANGS, onLangChange } from '../i18n/index.js';
import { TIMES } from '../core/Settings.js';

const LANG_NAMES = { en: 'English', tr: 'Türkçe' };
const SLIDERS = ['music', 'rain', 'sfx'];
const SWITCH = { music: 'musicOn', rain: 'sfxOn', sfx: 'sfxOn' };

export default class SettingsPanel {
  constructor(settings, overlay) {
    this.settings = settings;
    this.overlay = overlay;
    onLangChange(() => {
      if (this.overlay.isOpen && this.active) this.open();
    });
  }

  open() {
    this.active = true;
    const { settings } = this;

    const language = el(
      'select',
      { onchange: (e) => settings.set('lang', e.target.value) },
      LANGS.map((lang) => el('option', { value: lang, selected: lang === settings.lang }, LANG_NAMES[lang])),
    );

    const sliders = SLIDERS.map((key) =>
      el(
        'label',
        { class: 'setting setting-range' },
        el('span', {}, t(`settings.${key}`)),
        el('input', {
          type: 'checkbox',
          checked: settings.get(SWITCH[key]),
          onchange: (e) => settings.set(SWITCH[key], e.target.checked),
        }),
        el('input', {
          type: 'range',
          min: 0,
          max: 100,
          step: 5,
          value: Math.round(settings.get(key) * 100),
          oninput: (e) => settings.set(key, Number(e.target.value) / 100),
        }),
      ),
    );

    const time = el(
      'select',
      { onchange: (e) => settings.set('time', e.target.value) },
      TIMES.map((mode) => el('option', { value: mode, selected: mode === settings.get('time') }, t(`time.${mode}`))),
    );

    const panel = el(
      'div',
      { class: 'panel' },
      el('h2', {}, t('settings.title')),
      el('label', { class: 'setting' }, el('span', {}, t('settings.language')), language),
      sliders,
      el('label', { class: 'setting' }, el('span', {}, t('settings.time')), time),
      el('button', { onclick: () => this.close() }, t('settings.close')),
    );
    this.overlay.show(panel);
  }

  close() {
    this.active = false;
    this.overlay.hide();
  }
}
