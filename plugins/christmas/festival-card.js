import { createWishSession } from './wishes.js';

export function createFestivalCard(host) {
  const session = createWishSession();
  const dialog = document.createElement('dialog');
  dialog.className = 'gui christmas-card christmas-ui'; dialog.dataset.christmasCard = '';
  const heading = document.createElement('h2'), close = document.createElement('button'), message = document.createElement('p');
  const form = document.createElement('form'), label = document.createElement('label'), input = document.createElement('textarea');
  const save = document.createElement('button'), forget = document.createElement('button'), status = document.createElement('p');
  let kind = '', saved = false, previousFocus = null;
  heading.id = 'christmas-card-title'; dialog.setAttribute('aria-labelledby', heading.id);
  close.type = forget.type = 'button'; save.type = 'submit';
  close.className = save.className = forget.className = 'mc-button';
  close.textContent = '×'; close.classList.add('christmas-card-close');
  input.id = 'christmas-wish-text'; input.maxLength = 280; input.rows = 4; input.autocomplete = 'off';
  label.htmlFor = input.id; status.setAttribute('role', 'status');
  form.append(label, input, save, forget, status); dialog.append(heading, close, message, form);
  host.ui.addStyle(`
    .christmas-card { width:min(430px,calc(100vw - 40px)); max-height:calc(100dvh - 40px); box-sizing:border-box; padding:24px; color:var(--ink); font:16px/1.6 var(--text); overflow:auto; }
    .christmas-card::backdrop { background:rgba(8,12,16,.65); }
    .christmas-card h2 { margin:0 40px 16px 0; font-size:22px; } .christmas-card-close { position:absolute; right:12px; top:12px; }
    .christmas-card .mc-button { min-width:44px; min-height:44px; cursor:pointer; margin-right:10px; }
    .christmas-card label,.christmas-card textarea { display:block; width:100%; box-sizing:border-box; }
    .christmas-card textarea { margin:8px 0 16px; padding:10px; resize:vertical; background:var(--slot); color:var(--ink); font:16px/1.5 var(--text); border:2px solid var(--line); }
    .christmas-card [hidden] { display:none; } .christmas-card :focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
  `);
  const overlay = host.ui.addOverlay(dialog, { isOpen: () => dialog.open, close: () => dialog.close(), pauseWorld: true, blockShortcuts: true });
  function sync() {
    dialog.dataset.kind = kind;
    const wishing = kind === 'wishMailbox';
    heading.textContent = wishing ? host.t('圣诞许愿信箱', 'Christmas wish mailbox') : host.t('暖暖热可可', 'A cup of Christmas warmth');
    message.textContent = wishing ? host.t('愿望只留在当前页面，不发送、不上传；刷新后消失。', 'Your wish stays on this page only. Nothing is sent or uploaded; reloading clears it.')
      : host.t('送你一杯热可可。愿这个冬天，有人惦记你的冷暖，也愿你的每一天都有小小的甜。', 'A warm cocoa for you. May someone care for you this winter, and may every day bring a little sweetness.');
    close.setAttribute('aria-label', host.t('关闭', 'Close')); form.hidden = !wishing;
    label.textContent = host.t('写下一个愿望（最多 280 字）', 'Write a wish (up to 280 characters)');
    save.textContent = host.t('留在此页', 'Keep on this page'); forget.textContent = host.t('清空愿望', 'Clear wish');
    status.textContent = saved ? host.t('愿望已留在此页，愿你心想事成。', 'Your wish is here. May it come true.') : '';
  }
  close.addEventListener('click', () => dialog.close(), { signal: host.signal });
  dialog.addEventListener('close', () => { if (previousFocus?.isConnected) previousFocus.focus(); }, { signal: host.signal });
  form.addEventListener('submit', event => {
    event.preventDefault();
    saved = session.save(input.value);
    sync();
    if (!saved) { status.textContent = host.t('请先写下你的愿望。', 'Please write your wish first.'); input.focus(); }
  }, { signal: host.signal });
  forget.addEventListener('click', () => { session.clear(); input.value = ''; saved = false; sync(); input.focus(); }, { signal: host.signal });
  const offLang = host.events.on('lang', sync);
  return {
    open(nextKind) { kind = nextKind; saved = !!session.read(); input.value = session.read(); previousFocus = document.activeElement; sync(); dialog.showModal(); (form.hidden ? close : input).focus(); },
    close() { if (dialog.open) dialog.close(); },
    reset() { session.clear(); input.value = ''; saved = false; if (dialog.open) dialog.close(); },
    getState() { return { open: dialog.open, kind, hasWish: !!session.read() }; },
    dispose() { session.clear(); input.value = ''; if (dialog.open) dialog.close(); offLang(); overlay.remove(); },
  };
}
