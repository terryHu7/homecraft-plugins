import { REWARD_NAMES } from './hunt-rewards.js';

const artwork = {
  santa: '<path fill="#b83c49" d="M9 3h9v3h3v6H6V7h3zM6 22h18v16H6zM3 24h4v10H3zm21 0h4v10h-4z"/><path fill="#fff0d7" d="M5 11h18v4H5zm16-5h5v5h-5zM7 17h4v5h8v-5h4v9h-5v3h-6v-3H7zM6 36h18v4H6z"/><path fill="#eab99c" d="M9 15h12v6H9z"/><path fill="#263e35" d="M10 16h2v3h-2zm7 0h2v3h-2zM6 32h18v4H6zM6 40h7v5H6zm12 0h7v5h-7z"/><path fill="#edca77" d="M13 32h5v4h-5z"/>',
  reindeer: '<path fill="#96603e" d="M8 6h3v10H8zm-5 0h3v5h5v3H3zm18 0h3v10h-3zm3 2h5v3h-5zM8 17h16v15H8zM6 31h19v10H6zM7 40h5v5H7zm13 0h5v5h-5z"/><path fill="#d5a573" d="M4 16h5v7H4zm20 0h5v7h-5zM11 26h11v8H11zM12 34h9v7h-9z"/><path fill="#263e35" d="M11 21h3v3h-3zm8 0h3v3h-3zM7 43h5v3H7zm13 0h5v3h-5z"/><path fill="#d84b55" d="M13 27h7v5h-7zM6 33h19v4H6z"/><path fill="#edca77" d="M14 34h4v4h-4z"/>',
  tree: '<path fill="#e7bd6b" d="M14 2h4v5h5v4h-5v5h-4v-5H9V7h5z"/><path fill="#296146" d="M13 14h6v5h4v6h-3v3h7v6h-4v3h8v6H1v-6h8v-3H5v-6h7v-3H9v-6h4z"/><path fill="#fff0d7" d="M9 23h14v3H9zM5 32h22v3H5zM1 40h30v3H1z"/><path fill="#d94b58" d="M14 19h4v4h-4zM8 28h4v4H8zm12 8h4v4h-4z"/><path fill="#e7bd6b" d="M18 28h4v4h-4zm-9 8h4v4H9z"/><path fill="#79543a" d="M12 43h8v4h-8z"/>',
  snowman: '<path fill="#fff0d7" d="M9 14h14v12H9zM6 26h20v19H6z"/><path fill="#263e35" d="M6 11h20v4H6zM10 2h12v10H10zM11 17h3v3h-3zm8 0h3v3h-3zM14 31h4v4h-4zm0 8h4v4h-4z"/><path fill="#d84b55" d="M10 7h12v4H10zM6 25h20v5H6zm15 4h5v9h-5z"/><path fill="#dc9147" d="M15 21h10v3H15z"/>',
};

export function giftRewardArt(reward) {
  const drawing = artwork[reward];
  return drawing ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 48" shape-rendering="crispEdges" aria-hidden="true">${drawing}</svg>` : '';
}

export function createGiftGreeting(host) {
  const dialog = document.createElement('dialog');
  dialog.className = 'christmas-greeting';
  dialog.setAttribute('aria-labelledby', 'christmas-greeting-title');
  dialog.innerHTML = '<div class="christmas-unwrapping"><div class="christmas-gift-box" aria-hidden="true"><i class="christmas-gift-lid"></i><i class="christmas-gift-base"></i></div><article class="christmas-greeting-paper"><span class="christmas-greeting-kicker"></span><h2 id="christmas-greeting-title"></h2><div class="christmas-greeting-art"></div><p class="christmas-greeting-wish"></p><strong class="christmas-greeting-reward"></strong><p class="christmas-greeting-note"></p><button type="button" class="christmas-greeting-close"></button></article></div>';
  const paper = dialog.querySelector('article'), close = dialog.querySelector('button');
  let current = null, previousFocus = null;
  const overlay = host.ui.addOverlay(dialog, { isOpen: () => dialog.open, close: () => dialog.close(), pauseWorld: true, blockShortcuts: true });
  const removeStyle = host.ui.addStyle(`
    .christmas-greeting { padding:0; border:0; width:min(400px,calc(100vw - 36px)); max-width:none; max-height:calc(100dvh - 36px); overflow:auto; background:transparent; color:#234435; font:15px/1.65 var(--text); }
    .christmas-greeting::backdrop { background:#081f2bc4; }
    .christmas-unwrapping { position:relative; padding:24px 6px 50px; perspective:1000px; isolation:isolate; }
    .christmas-greeting-paper { position:relative; z-index:1; box-sizing:border-box; padding:24px 26px 20px; border:2px solid #dfbd77; border-radius:8px; background:linear-gradient(135deg,#fff7e7,#efe2c5); box-shadow:0 12px 25px #071c2455,inset 0 0 0 5px #fff8e9; text-align:center; transform-origin:50% 90%; animation:christmas-card-rise 1.15s cubic-bezier(.18,.8,.3,1) both; }
    .christmas-greeting-paper::before { content:''; position:absolute; z-index:2; inset:0; pointer-events:none; border:2px solid #e2bd72; border-radius:6px; box-sizing:border-box; background:repeating-linear-gradient(135deg,#204e3e 0 12px,#285b46 12px 24px); transform-origin:left center; backface-visibility:hidden; animation:christmas-card-unfold 1.65s ease-in-out both; }
    .christmas-greeting-kicker { color:#9c3c46; font-size:11px; font-weight:700; letter-spacing:.18em; }
    .christmas-greeting h2 { margin:5px 0 10px; color:#234435; font-size:24px; line-height:1.3; }
    .christmas-greeting-art { display:grid; place-items:center; height:98px; width:98px; margin:12px auto; border-radius:50%; background:#dae3cd; box-shadow:0 0 0 1px #d1b77b; }
    .christmas-greeting-art:empty { display:none; }
    .christmas-greeting-art svg { width:56px; height:84px; filter:drop-shadow(2px 3px #284c3522); image-rendering:pixelated; }
    .christmas-greeting-wish { margin:14px 0; padding:12px 0; border-block:1px solid #c9b98b; font-size:16px; }
    .christmas-greeting-reward { display:block; color:#a03946; font-size:15px; }
    .christmas-greeting-note { margin:6px 0 18px; font-size:12px; color:#53604a; }
    .christmas-greeting-close { min-height:44px; min-width:140px; padding:8px 20px; border:1px solid #b98b51; border-radius:5px; background:#983b47; color:#fff3db; font:600 14px/1.4 var(--text); cursor:pointer; }
    .christmas-greeting-close:hover { background:#79313c; }
    .christmas-greeting-close:focus-visible { outline:3px solid #d39b43; outline-offset:3px; }
    .christmas-gift-box { position:absolute; z-index:3; bottom:22px; left:50%; width:120px; height:94px; margin-left:-60px; pointer-events:none; animation:christmas-box-away 1.7s ease both; }
    .christmas-gift-base { position:absolute; inset:25px 4px 0; border-radius:3px; background:linear-gradient(90deg,#a63a47 0 43%,#e7bd6b 43% 57%,#b74450 57%); box-shadow:inset 0 6px #76293677,0 5px 12px #071c2444; }
    .christmas-gift-lid { position:absolute; z-index:1; inset:8px -1px auto; height:24px; border-radius:3px; background:linear-gradient(90deg,#b74450 0 43%,#ffe0a1 43% 57%,#c9505a 57%); transform-origin:15% 60%; animation:christmas-lid-open 1.2s ease both; }
    .christmas-gift-lid::before { content:'✦'; position:absolute; left:48px; top:-27px; color:#e7bd6b; font-size:30px; line-height:1; }
    @keyframes christmas-card-rise { 0%,20% { opacity:0; transform:translateY(130px) scale(.16); } 48% { opacity:1; transform:translateY(-16px) scale(.7); } 100% { opacity:1; transform:none; } }
    @keyframes christmas-lid-open { 0%,12% { transform:none; } 40% { transform:translate(-14px,-70px) rotate(-22deg); } 100% { transform:translate(-70px,-125px) rotate(-42deg); opacity:0; } }
    @keyframes christmas-card-unfold { 0%,55% { transform:rotateY(0); opacity:1; } 95% { transform:rotateY(-125deg); opacity:1; } 100% { transform:rotateY(-125deg); opacity:0; } }
    @keyframes christmas-box-away { 0%,45% { opacity:1; transform:none; } 100% { opacity:0; transform:translateY(32px) scale(.7); } }
    @media(max-height:600px) { .christmas-unwrapping { padding-block:6px 12px; } .christmas-greeting-paper { padding:14px 20px; } .christmas-greeting-art { width:70px; height:70px; margin:6px auto; } .christmas-greeting-art svg { height:60px; width:40px; } .christmas-greeting-wish { margin:8px 0; padding:8px 0; } }
    @media(prefers-reduced-motion:reduce) { .christmas-greeting-paper,.christmas-gift-box,.christmas-gift-lid,.christmas-greeting-paper::before { animation:none; } .christmas-gift-box,.christmas-greeting-paper::before { display:none; } }
  `);
  function sync() {
    if (!current) return;
    const { index, reward, opened, total } = current;
    const wishes = [host.t('愿你的每一次出发都有温暖相伴。', 'May warmth follow every new journey.'), host.t('愿平安和快乐，住进你的每一天。', 'May peace and joy find you every day.'), host.t('愿你在这个冬天，遇见许多小美好。', 'May this winter bring many little wonders.')];
    dialog.dataset.reward = reward || 'wish';
    paper.querySelector('.christmas-greeting-kicker').textContent = host.t(`圣诞寻宝 · ${opened} / ${total}`, `CHRISTMAS HUNT · ${opened} / ${total}`);
    paper.querySelector('h2').textContent = host.t('一封圣诞贺卡', 'A Christmas wish');
    paper.querySelector('.christmas-greeting-art').innerHTML = giftRewardArt(reward);
    paper.querySelector('.christmas-greeting-wish').textContent = wishes[index % wishes.length];
    paper.querySelector('.christmas-greeting-reward').textContent = reward ? host.t(`获得${REWARD_NAMES[reward][0]}`, `You found: ${REWARD_NAMES[reward][1]}`) : host.t('送给特别的你', 'Just for you');
    paper.querySelector('.christmas-greeting-note').textContent = reward === 'snowman' ? host.t('已解锁雪人套装，可在圣诞换装中穿上。', 'Snowman outfit unlocked. Equip it in the Christmas wardrobe.') : reward ? host.t('玩偶留在礼盒原处，靠近后可以拿起拍照。', 'Your plush is where the gift stood. Pick it up for a photo.') : host.t('愿这个冬天，处处都有惊喜。', 'May this winter be full of little surprises.');
    close.textContent = host.t('收下这份祝福', 'Keep this Christmas wish');
  }
  close.addEventListener('click', () => dialog.close(), { signal: host.signal });
  dialog.addEventListener('close', () => {
    const target = previousFocus?.isConnected && previousFocus.getClientRects().length ? previousFocus : document.querySelector('#corner [data-plugin="christmas"]');
    target?.focus({ preventScroll: true });
  }, { signal: host.signal });
  const offLang = host.events.on('lang', sync);
  return {
    open(value) { if (dialog.open) return false; current = value; previousFocus = document.activeElement; sync(); dialog.showModal(); close.focus({ preventScroll: true }); return true; },
    close() { if (dialog.open) dialog.close(); },
    getState: () => ({ open: dialog.open, reward: current?.reward || null }),
    dispose() { if (dialog.open) dialog.close(); offLang(); overlay.remove(); removeStyle(); current = null; },
  };
}
