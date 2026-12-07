import { t } from '../i18n/index.js';
import { element } from './dom.js';

const open = new Set();

export default class Overlay {
  constructor(title, parent = document.getElementById('game-wrapper')) {
    this.body = element('div', { className: 'panel-body' });
    const close = element('button', { type: 'button', textContent: t('ui.close') });
    close.addEventListener('click', () => this.close());

    this.root = element('div', { className: 'overlay', hidden: true }, [
      element('div', { className: 'panel' }, [element('h2', { textContent: title }), this.body, close]),
    ]);
    this.root.addEventListener('pointerdown', (event) => {
      if (event.target === this.root) this.close();
    });
    parent.append(this.root);
  }

  get visible() {
    return !this.root.hidden;
  }

  toggle() {
    if (this.visible) {
      this.close();
      return;
    }
    open.forEach((other) => other.close());
    this.render?.();
    this.root.hidden = false;
    open.add(this);
  }

  close() {
    if (!this.visible) return;
    document.activeElement?.blur();
    this.root.hidden = true;
    open.delete(this);
  }
}
