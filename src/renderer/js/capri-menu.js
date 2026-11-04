// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Her own right-click menu, drawn like her panels: "Menú principal" (everything in her menu, the same options as the
// tray icon's, browsed inside this box) and "Ocultar a Capri". While it's open, a click anywhere else closes it.

const WORDS = {
  es: { main: 'Menú principal', hide: 'Ocultar a Capri', quit: 'Cerrar Capri', back: 'Atrás' },
  en: { main: 'Main menu', hide: 'Hide Capri', quit: 'Close Capri', back: 'Back' },
  fr: { main: 'Menu principal', hide: 'Cacher Capri', quit: 'Fermer Capri', back: 'Retour' },
  pt: { main: 'Menu principal', hide: 'Esconder a Capri', quit: 'Fechar a Capri', back: 'Voltar' },
  ru: { main: 'Главное меню', hide: 'Спрятать Капри', quit: 'Закрыть Капри', back: 'Назад' },
};

export class CapriMenu {
  constructor({ host, lang }) {
    this.host = host;
    this.lang = lang || (() => 'es');
    this.el = document.createElement('div');
    this.el.className = 'cmenu';
    this.el.hidden = true;
    this.el.setAttribute('role', 'menu');
    document.body.append(this.el);
    this.at = { x: 0, y: 0 };
    this.trail = []; // the submenus you went into, to go back
    // a click outside closes it (her window takes the whole screen's clicks while it's open)
    window.addEventListener('mousedown', (e) => {
      if (!this.el.hidden && !this.el.contains(e.target)) this.close();
    }, true);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.el.hidden) this.close();
    });
  }

  get w() {
    const l = this.lang();
    return WORDS[l] || WORDS.es;
  }

  get open() {
    return !this.el.hidden;
  }

  rect() {
    return this.el.hidden ? null : this.el.getBoundingClientRect();
  }

  show(x, y) {
    this.at = { x, y };
    this.trail = [];
    this.render([
      { id: 'main', label: this.w.main, icon: '☰' },
      { id: 'hide', label: this.w.hide, icon: '◌' },
      { type: 'separator' },
      { id: 'quit', label: this.w.quit, icon: '✕', danger: true },
    ], { top: true });
  }

  close() {
    this.el.hidden = true;
    this.el.replaceChildren();
    this.trail = [];
    this.onChange?.();
  }

  async main(items) {
    const tree = items || (await this.host.menuItems());
    this.tree = tree;
    this.trail = [];
    this.render(tree);
  }

  // the items under the submenus in `trail`
  current() {
    let list = this.tree || [];
    for (const id of this.trail) list = list.find((i) => i.id === id)?.submenu || [];
    return list;
  }

  render(items, { top = false } = {}) {
    const box = document.createElement('div');
    box.className = 'cmenu__plate';
    if (!top) {
      const head = document.createElement('div');
      head.className = 'cmenu__head';
      head.textContent = 'CAPRI';
      box.append(head);
    }
    if (this.trail.length) {
      box.append(this.row({ label: this.w.back, icon: '‹', back: true }, () => {
        this.trail.pop();
        this.render(this.current());
      }));
    }
    for (const item of items) {
      if (item.type === 'separator') {
        if (box.lastChild && !box.lastChild.classList.contains('cmenu__sep')) {
          const sep = document.createElement('div');
          sep.className = 'cmenu__sep';
          box.append(sep);
        }
        continue;
      }
      box.append(this.row(item, () => this.pick(item, top)));
    }
    this.el.replaceChildren(box);
    this.el.hidden = false;
    this.place();
    this.onChange?.();
  }

  row(item, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cmenu__item';
    b.setAttribute('role', item.type === 'checkbox' ? 'menuitemcheckbox' : item.type === 'radio' ? 'menuitemradio' : 'menuitem');
    if (item.enabled === false) b.disabled = true;
    const mark = document.createElement('span');
    mark.className = 'cmenu__mark';
    if (item.type === 'checkbox' || item.type === 'radio') {
      mark.classList.add(item.type === 'radio' ? 'is-radio' : 'is-check');
      if (item.checked) mark.classList.add('is-on');
      b.setAttribute('aria-checked', String(Boolean(item.checked)));
    } else {
      mark.textContent = item.icon || '';
    }
    const label = document.createElement('span');
    label.className = 'cmenu__label';
    label.textContent = item.label || '';
    b.append(mark, label);
    if (item.submenu) {
      const more = document.createElement('span');
      more.className = 'cmenu__more';
      more.textContent = '›';
      b.append(more);
    } else if (item.accelerator) {
      const key = document.createElement('span');
      key.className = 'cmenu__key';
      key.textContent = item.accelerator.replace('CommandOrControl', 'Ctrl').replace('Control', 'Ctrl');
      b.append(key);
    }
    if (item.back) b.classList.add('is-back');
    if (item.danger) b.classList.add('is-danger');
    b.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  async pick(item, top) {
    if (top) {
      if (item.id === 'hide') {
        this.close();
        this.host.hideCapri();
      } else if (item.id === 'quit') {
        this.close();
        this.host.quitCapri();
      } else {
        await this.main();
      }
      return;
    }
    if (item.submenu) {
      this.trail.push(item.id);
      this.render(this.current());
      return;
    }
    const toggle = item.type === 'checkbox' || item.type === 'radio';
    await this.host.menuClick(item.id);
    if (!toggle) return this.close();
    // a switch: stays open, showing its new state
    const trail = [...this.trail];
    this.tree = await this.host.menuItems();
    this.trail = trail;
    this.render(this.current());
    return undefined;
  }

  // beside the pointer, kept on the screen
  place() {
    const r = this.el.getBoundingClientRect();
    const pad = 8;
    let x = this.at.x + 6;
    let y = this.at.y + 6;
    if (x + r.width > window.innerWidth - pad) x = Math.max(pad, this.at.x - r.width - 6);
    if (y + r.height > window.innerHeight - pad) y = Math.max(pad, window.innerHeight - r.height - pad);
    this.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
}
