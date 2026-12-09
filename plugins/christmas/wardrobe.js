import { createSantaParts } from './outfit.js';

const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#c84949" d="M5 2h6l4 4-3 3-1-1v7H5V8L4 9 1 6z"/><path fill="#fff1d8" d="M6 2h4v2H6zm1 3h2v9H7z"/><path fill="#dfb765" d="M5 10h6v2H5z"/></svg>';

export function createWardrobe(host, wearables, addButton = options => host.ui.addCornerButton(options)) {
  const unlocked = new Set(['original']);
  let active = false, manual = false, selection = { outfit: 'original', clothing: true, hat: true };
  const supported = !!wearables && createSantaParts(host.characters?.player).length > 0;
  const panel = document.createElement('section');
  panel.className = 'christmas-wardrobe christmas-ui'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
  const title = document.createElement('strong'), hint = document.createElement('p'), choices = document.createElement('div');
  const close = document.createElement('button'); close.type = 'button'; close.className = 'mc-button';
  const radios = [];
  for (const [id, zh, en] of [['original', '原皮肤', 'Original'], ['santa', '圣诞套装', 'Santa'], ['snowman', '雪人套装', 'Snowman']]) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'mc-button'; button.dataset.christmasOutfit = id;
    button.addEventListener('click', () => select({ ...selection, outfit: id }), { signal: host.signal });
    choices.append(button); radios.push({ id, zh, en, button });
  }
  const toggles = [];
  for (const [id, zh, en] of [['clothing', '穿衣服', 'Clothing'], ['hat', '戴帽子', 'Hat']]) {
    const label = document.createElement('label'), input = document.createElement('input'), text = document.createElement('span');
    input.type = 'checkbox'; input.dataset.christmasWear = id; input.checked = true;
    input.addEventListener('change', () => select({ ...selection, [id]: input.checked }), { signal: host.signal });
    label.append(input, text); toggles.push({ id, zh, en, input, text, label });
  }
  panel.append(title, choices, ...toggles.map(toggle => toggle.label), hint, close);
  host.ui.addStyle(`
    .christmas-wardrobe { position:fixed; z-index:45; left:50%; top:50%; transform:translate(-50%,-50%); width:min(340px,calc(100vw - 32px)); max-height:75dvh; overflow:auto; padding:16px; box-sizing:border-box; pointer-events:auto; font:14px/1.5 var(--text); }
    .christmas-wardrobe[hidden] { display:none; } .christmas-wardrobe > div { display:flex; flex-wrap:wrap; gap:6px; margin:12px 0; }
    .christmas-wardrobe button,.christmas-wardrobe label { min-height:44px; } .christmas-wardrobe label { display:inline-flex; align-items:center; gap:6px; margin-right:12px; }
    .christmas-wardrobe button[aria-pressed="true"] { outline:2px solid #efd59b; outline-offset:1px; } .christmas-wardrobe input { width:20px; height:20px; accent-color:#c84949; }
  `);
  const dismiss = () => { panel.hidden = true; if (corner?.focus) corner.focus(); else corner?.el.focus(); };
  const overlay = host.ui.addOverlay(panel, { pauseWorld: true, blockShortcuts: true, close: dismiss });
  const corner = addButton({ id: 'wardrobe', icon, label: { zh: '圣诞换装', en: 'Christmas wardrobe' }, onClick: () => {
    if (!active || !supported) return;
    panel.hidden = !panel.hidden; sync();
    if (!panel.hidden) radios.find(item => item.id === selection.outfit)?.button.focus();
  } });
  corner.el.dataset.christmasWardrobe = '';
  close.addEventListener('click', dismiss, { signal: host.signal });
  function sync() {
    title.textContent = host.t('圣诞衣橱', 'Christmas wardrobe'); panel.setAttribute('aria-label', title.textContent);
    hint.textContent = host.t('收下圣诞老人的礼物解锁圣诞装；寻宝解锁雪人装。拍照试穿结束后恢复这里的选择。', 'Santa’s gift unlocks his suit; the hunt unlocks Snowman. Camera try-on restores this selection when closed.');
    close.textContent = host.t('完成', 'Done');
    for (const item of radios) {
      item.button.textContent = host.t(item.zh, item.en) + (unlocked.has(item.id) ? '' : host.t(' · 未解锁', ' · Locked'));
      item.button.disabled = !unlocked.has(item.id); item.button.setAttribute('aria-pressed', String(selection.outfit === item.id));
    }
    for (const item of toggles) { item.text.textContent = host.t(item.zh, item.en); item.input.checked = selection[item.id]; item.input.disabled = selection.outfit === 'original'; }
  }
  function select(value) {
    if (!active || !supported || !unlocked.has(value?.outfit)) return false;
    manual = true; selection = { outfit: value.outfit, clothing: value.clothing !== false, hat: value.hat !== false };
    wearables.setWorldSelection(selection); sync(); return true;
  }
  const offLang = host.events.on('lang', sync);
  sync(); corner.el.hidden = true;
  return {
    select,
    unlock(id) {
      if (!['snowman', 'santa'].includes(id)) return;
      unlocked.add(id);
      if (id === 'santa' && !manual) selection.outfit = 'santa';
      sync();
    },
    setActive(value) { active = !!value; corner.el.hidden = !active || !supported; if (!active) panel.hidden = true; },
    reset() { unlocked.clear(); unlocked.add('original'); manual = false; selection = { outfit: 'original', clothing: true, hat: true }; wearables?.setWorldSelection(null); panel.hidden = true; sync(); },
    getState: () => ({ supported, unlocked: [...unlocked], selection: { ...selection }, open: !panel.hidden }),
    dispose() { offLang(); overlay.remove(); corner.remove(); wearables?.setWorldSelection(null); },
  };
}
