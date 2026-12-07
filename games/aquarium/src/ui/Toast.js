import { el } from './dom.js';

const SHOW_MS = 7000;

export default class Toast {
  constructor(parent) {
    this.node = el('div', { class: 'toast', hidden: true });
    this.node.addEventListener('pointerdown', () => this.hide());
    parent.append(this.node);
    this.timer = null;
  }

  show(text) {
    this.node.textContent = text;
    this.node.hidden = false;
    requestAnimationFrame(() => this.node.classList.add('visible'));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), SHOW_MS);
  }

  hide() {
    clearTimeout(this.timer);
    this.node.classList.remove('visible');
    this.timer = setTimeout(() => {
      this.node.hidden = true;
    }, 600);
  }
}
