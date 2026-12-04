export function createThemeMenu(host, icon, onToggle) {
  let active = false, disposed = false;
  const items = new Map();
  const panel = document.createElement('section');
  panel.id = 'christmas-theme-menu'; panel.className = 'christmas-menu christmas-ui'; panel.hidden = true;
  panel.setAttribute('role', 'menu');
  const title = document.createElement('strong');
  panel.append(title);
  const corner = host.ui.addCornerButton({ id: 'toggle', icon, label: { zh: '圣诞装饰', en: 'Christmas decorations' }, onClick: () => {
    if (disposed) return;
    if (!panel.hidden) { close(); return; }
    sync(); position(); panel.hidden = false; corner.el.setAttribute('aria-expanded', 'true');
    available()[0]?.focus();
  } });
  corner.el.setAttribute('aria-haspopup', 'menu'); corner.el.setAttribute('aria-controls', panel.id); corner.el.setAttribute('aria-expanded', 'false');
  const overlay = host.ui.addOverlay(panel, { pauseWorld: false, blockShortcuts: true, close: () => close() });
  host.ui.addStyle(`
    .christmas-ui.christmas-menu { position:fixed; z-index:50; width:min(260px,calc(100vw - 16px)); box-sizing:border-box; pointer-events:auto; padding:12px; max-height:calc(100dvh - 24px); overflow:auto; font:14px/1.5 var(--text); }
    .christmas-menu > button { display:flex; align-items:center; gap:10px; width:100%; margin-top:8px; text-align:left; }
    .christmas-menu > button > svg { width:24px; height:24px; flex-shrink:0; image-rendering:pixelated; }
    .christmas-menu > button[data-christmas-menu-item="theme"] { margin-top:12px; }
  `);
  const toggle = addItem({ id: 'theme', label: '', onClick: () => onToggle(!active) });
  function available() { return [...panel.querySelectorAll('[data-christmas-menu-item]')].filter(button => !button.hidden && !button.disabled); }
  function close(restoreFocus = true) {
    const wasOpen = !panel.hidden;
    panel.hidden = true; corner.el.setAttribute('aria-expanded', 'false');
    if (wasOpen && restoreFocus && !disposed && corner.el.isConnected && corner.el.style.display !== 'none') corner.el.focus();
  }
  function position() {
    const bounds = corner.el.getBoundingClientRect(), width = Math.min(260, window.innerWidth - 16);
    const top = Math.min(bounds.bottom + 8, window.innerHeight - 56);
    panel.style.left = `${Math.max(8, Math.min(bounds.right - width, window.innerWidth - width - 8))}px`;
    panel.style.top = `${top}px`; panel.style.maxHeight = `${Math.max(44, window.innerHeight - top - 8)}px`;
  }
  function localize(label) { return typeof label === 'string' ? label : host.t(label.zh, label.en); }
  function addItem({ id, icon: glyph, label, onClick }) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'mc-button';
    button.dataset.christmasMenuItem = id; button.setAttribute('role', 'menuitem');
    if (glyph?.startsWith('<svg')) button.innerHTML = glyph;
    const text = document.createElement('span'); button.append(text);
    const item = { el: button, label, text }; items.set(id, item);
    if (id === 'theme') panel.append(button); else panel.insertBefore(button, toggle.el);
    const setLabel = value => { item.label = value; text.textContent = localize(value); button.setAttribute('aria-label', text.textContent); };
    setLabel(label);
    button.addEventListener('click', () => { if (disposed || button.disabled) return; close(); onClick?.(); }, { signal: host.signal });
    return { el: button, setLabel, focus() { corner.el.focus(); }, setPressed(value) { button.setAttribute('aria-pressed', String(!!value)); }, remove() { items.delete(id); button.remove(); } };
  }
  function sync() {
    title.textContent = host.t('圣诞主题', 'Christmas theme'); panel.setAttribute('aria-label', title.textContent);
    toggle.setLabel(active ? { zh: '关闭圣诞主题', en: 'Turn off Christmas theme' } : { zh: '开启圣诞主题', en: 'Turn on Christmas theme' });
    for (const item of items.values()) { item.text.textContent = localize(item.label); item.el.setAttribute('aria-label', item.text.textContent); }
  }
  panel.addEventListener('keydown', event => {
    const buttons = available(), index = buttons.indexOf(document.activeElement);
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % buttons.length;
    else if (event.key === 'ArrowUp') next = (index + buttons.length - 1) % buttons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
    else return;
    event.preventDefault(); event.stopPropagation(); buttons[next]?.focus();
  }, { signal: host.signal });
  document.addEventListener('pointerdown', event => { if (!panel.hidden && !panel.contains(event.target) && !corner.el.contains(event.target)) close(false); }, { signal: host.signal });
  document.addEventListener('focusin', event => { if (!panel.hidden && !panel.contains(event.target) && !corner.el.contains(event.target)) close(false); }, { signal: host.signal });
  window.addEventListener('resize', () => { if (!panel.hidden) position(); }, { signal: host.signal });
  const offLang = host.events.on('lang', sync);
  sync();
  return {
    addItem,
    setActive(value, visible = true) { const changed = active !== !!value; active = !!value; corner.setPressed(active); corner.el.style.display = visible ? '' : 'none'; if (changed || !visible) close(false); sync(); },
    dispose() { disposed = true; close(false); offLang(); overlay.remove(); corner.remove(); items.clear(); },
  };
}
