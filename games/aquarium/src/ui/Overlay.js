export default class Overlay {
  constructor(parent) {
    this.root = document.createElement('div');
    this.root.className = 'overlay';
    this.root.hidden = true;
    parent.append(this.root);
    this.closable = false;
    this.onClose = null;
    this.root.addEventListener('pointerdown', (event) => {
      if (event.target === this.root && this.closable) this.close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.isOpen && this.closable) this.close();
    });
  }

  get isOpen() {
    return !this.root.hidden;
  }

  show(panel, { closable = true, onClose = null } = {}) {
    this.root.replaceChildren(panel);
    this.closable = closable;
    this.onClose = onClose;
    this.root.hidden = false;
  }

  close() {
    const callback = this.onClose;
    this.hide();
    callback?.();
  }

  hide() {
    this.root.hidden = true;
    this.root.replaceChildren();
    this.onClose = null;
  }
}
