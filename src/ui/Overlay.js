import { el } from './dom.js';

export default class Overlay {
  constructor(parent) {
    this.root = el('div', { class: 'overlay', hidden: true });
    parent.append(this.root);
    this.root.addEventListener('pointerdown', (event) => {
      if (event.target === this.root) this.hide();
    });
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.hide();
    });
  }

  get isOpen() {
    return !this.root.hidden;
  }

  show(node) {
    this.root.replaceChildren(node);
    this.root.hidden = false;
  }

  hide() {
    this.root.hidden = true;
    this.root.replaceChildren();
  }
}
