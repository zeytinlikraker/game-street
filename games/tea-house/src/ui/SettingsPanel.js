import { t } from '../i18n/index.js';
import { element } from './dom.js';
import Overlay from './Overlay.js';
import { SCENERY_OPTIONS } from '../systems/daytime.js';

const SLIDERS = ['music', 'rain', 'sfx', 'dim'];
const SWITCH = { music: 'musicOn', rain: 'sfxOn', sfx: 'sfxOn' };
const TOGGLES = ['autoInvite'];

export default class SettingsPanel extends Overlay {
  constructor(settings) {
    super(t('settings.title'));
    this.settings = settings;
    this.inputs = {};
    this.switches = {};

    const row = (key, input) => {
      this.inputs[key] = input;
      return element('label', { className: `setting setting-${input.type}` }, [
        element('span', { textContent: t(`settings.${key}`) }),
        input,
      ]);
    };
    const sliders = SLIDERS.map((key) => {
      const input = element('input', { type: 'range', min: 0, max: 100, step: 5 });
      input.addEventListener('input', () => settings.set(key, input.value / 100));
      const label = row(key, input);
      if (SWITCH[key]) {
        const on = element('input', { type: 'checkbox' });
        on.addEventListener('change', () => settings.set(SWITCH[key], on.checked));
        this.switches[key] = on;
        label.insertBefore(on, input);
      }
      return label;
    });
    const toggles = TOGGLES.map((key) => {
      const input = element('input', { type: 'checkbox' });
      input.addEventListener('change', () => settings.set(key, input.checked));
      return row(key, input);
    });

    const scenery = element('select', {}, SCENERY_OPTIONS.map((value) =>
      element('option', { value, textContent: t(`scenery.${value}`) })));
    scenery.addEventListener('change', () => settings.set('scenery', scenery.value));

    this.body.append(...sliders, ...toggles, row('scenery', scenery));
    settings.onChange(() => this.render());
    this.render();
  }

  render() {
    SLIDERS.forEach((key) => {
      this.inputs[key].value = Math.round(this.settings.get(key) * 100);
    });
    Object.entries(this.switches).forEach(([key, input]) => {
      input.checked = this.settings.get(SWITCH[key]);
    });
    this.inputs.scenery.value = this.settings.get('scenery');
    TOGGLES.forEach((key) => {
      this.inputs[key].checked = this.settings.get(key);
    });
  }
}
