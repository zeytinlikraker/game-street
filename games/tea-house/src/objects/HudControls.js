import { PALETTE as C, toNumber } from '../art/palette.js';
import { PX, WIDTH, HEIGHT } from '../art/pixel.js';
import { goHome } from '../../../../shared/back.js';

export default class HudControls {
  constructor(scene, settings, { notebook, shop, settingsPanel }) {
    const button = (x, texture, onClick) => {
      const back = scene.add.rectangle(x * PX, 10 * PX, 15 * PX, 13 * PX, toNumber(C.frame))
        .setStrokeStyle(PX, toNumber(C.catLine)).setDepth(30);
      const icon = scene.add.image(x * PX, 10 * PX, texture).setDepth(31);
      back.setInteractive({ useHandCursor: true })
        .on('pointerover', () => back.setFillStyle(toNumber(C.frameLight)))
        .on('pointerout', () => back.setFillStyle(toNumber(C.frame)))
        .on('pointerdown', onClick);
      return icon;
    };

    const isMuted = () => !settings.get('musicOn') && !settings.get('sfxOn');
    const toggleMute = () => {
      const on = isMuted();
      settings.set('musicOn', on);
      settings.set('sfxOn', on);
    };
    const sound = button(148, 'sound_on', toggleMute);
    button(128, 'home', goHome);
    button(168, 'gear', () => settingsPanel.toggle());
    button(40, 'book', () => notebook.toggle());
    button(56, 'shop', () => shop.toggle());

    const shade = scene.add.rectangle(0, 0, WIDTH, HEIGHT, 0x000000).setOrigin(0).setDepth(100);
    const apply = () => {
      sound.setTexture(isMuted() ? 'sound_off' : 'sound_on');
      shade.setAlpha(settings.get('dim') * 0.65);
    };
    settings.onChange(apply);
    apply();

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        [notebook, shop, settingsPanel].forEach((panel) => panel.close());
        return;
      }
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.target.type === 'text') return;
      if (event.key.toLowerCase() === 'm') toggleMute();
    });
  }
}
