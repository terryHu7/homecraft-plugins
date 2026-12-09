const santaHat = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16" shape-rendering="crispEdges"><path fill="#872c3b" d="M5 7h15v6H3V9h2z"/><path fill="#d94b58" d="M9 1h7v2h4v3h2v4h-5V7H7V4h2zM5 7h12v4H5z"/><path fill="#ef7c80" d="M9 3h3v5H7V6h2z"/><path fill="#fff3da" d="M2 10h19v4H2zM19 6h4v5h-4z"/><path fill="#dccdb1" d="M3 14h17v1H3zM20 10h3v2h-3z"/></svg>`;
const santaDoll = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 32" shape-rendering="crispEdges"><path fill="#a33243" d="M7 5V3h4V1h5v3h3v6H5V7h2zM6 18h12v10H6zM3 19h3v7H3zm15 0h3v7h-3z"/><path fill="#df5860" d="M8 5h7v3H6V7h2zM7 18h4v8H7z"/><path fill="#fff3da" d="M4 9h16v3H4zm14-4h4v4h-4zM5 14h3v4h8v-4h3v6h-3v2H8v-2H5zM6 26h12v3H6zM2 25h4v3H2zm16 0h4v3h-4z"/><path fill="#e9b594" d="M7 12h10v5H7z"/><path fill="#273d36" d="M8 13h2v2H8zm6 0h2v2h-2zM5 29h6v3H5zm8 0h6v3h-6zM6 23h12v3H6z"/><path fill="#e7bd6b" d="M10 23h4v3h-4z"/><path fill="#f18e88" d="M10 16h4v2h-4z"/></svg>`;
const phoneWallpaper = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 216 462" shape-rendering="crispEdges"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#173d38"/><stop offset="1" stop-color="#306856"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h216v462H0z"/><g fill="#f9e8c5" opacity=".65"><path d="M23 60h2v2h-2zm156 20h3v3h-3zM46 145h2v2h-2zm151 35h2v2h-2zM15 265h2v2h-2zm163 39h2v2h-2zM53 338h3v3h-3zm-27 51h2v2h-2zM94 315h2v2h-2z"/></g><path fill="#a8c5ae" d="M0 422h25v-4h40v5h39v-4h38v-4h42v5h32v42H0z"/><path fill="#f8edda" d="M0 434h39v-4h39v5h46v-6h46v-3h46v36H0z"/><path fill="#745139" d="M143 393h10v39h-10z"/><path fill="#153e32" d="M144 320h8v11h8v12h9v12h-7v5h16v13h-8v5h18v15h-12v5h22v17H99v-17h22v-5h-12v-15h18v-5h-8v-13h16v-5h-7v-12h9v-12h7z"/><path fill="#346b50" d="M144 341h8v15h9v9h-26v-9h9zM135 376h27v10h-27zm-15 26h55v7h-55z"/><path fill="#f8edda" d="M137 341h15v4h8v4h-23zM119 371h16v4h27v4h16v4h-59zM109 396h23v4h43v4h13v5h-79z"/><path fill="#f0c76f" d="M146 310h4v5h5v4h-5v5h-4v-5h-5v-4h5zM132 365h4v4h-4zm34 23h4v4h-4z"/><path fill="#e17774" d="M152 351h4v4h-4zm-11 38h4v4h-4zm36 18h4v4h-4z"/><path fill="#ba4a53" d="M41 414h26v25H41zm126 9h22v18h-22z"/><path fill="#dab56d" d="M51 414h5v25h-5zm-10 8h26v5H41zm134 1h5v18h-5z"/><path fill="#315c48" d="M69 423h23v18H69z"/><path fill="#ead2a1" d="M78 423h5v18h-5zm-9 5h23v4H69z"/></svg>`;
const spriteUrl = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

export function createHudTheme(host) {
  const marker = document.createElement('span');
  marker.dataset.christmasHudTheme = ''; marker.hidden = true; marker.style.display = 'none'; marker.setAttribute('aria-hidden', 'true');
  const unmount = host.ui.mount(marker);
  const removeStyle = host.ui.addStyle(`
    body:has([data-christmas-hud-theme]:not([hidden])) :is(#corner button,#portalButton,.hc-controls .hc-control,#prompt,#shootButton,#flightPad button) {
      color:#fff1d4; background:linear-gradient(155deg,#295e49,#123d32); border-radius:4px;
      box-shadow:0 0 0 2px #e2bd72,inset 1px 1px 0 #f8e1ae77,inset -2px -3px 0 #071f2488,0 4px 0 #102d2a66;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #corner button { position:relative; }
    body:has([data-christmas-hud-theme]:not([hidden])) #corner button:nth-child(even) { background:linear-gradient(155deg,#b74450,#812b3b); }
    body:has([data-christmas-hud-theme]:not([hidden])) :is(#corner button,.hc-controls .hc-control,#prompt,#shootButton,#flightPad button):hover {
      background:linear-gradient(155deg,#3d795c,#205541);
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #corner button:is([aria-pressed="true"],[aria-expanded="true"]) {
      background:linear-gradient(155deg,#ae3d4b,#77283b); box-shadow:0 0 0 2px #ffe0a1,inset 0 0 0 2px #f4ce8c99,0 0 10px #e2bd7244;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) :is(#corner button,.hc-controls .hc-control) { isolation:isolate; }
    body:has([data-christmas-hud-theme]:not([hidden])) :is(#corner button,.hc-controls .hc-control)::before {
      content:''; position:absolute; pointer-events:none; height:5px; top:-2px; left:2px; right:2px;
      background:#fff5df; clip-path:polygon(0 0,100% 0,100% 60%,85% 60%,85% 100%,68% 100%,68% 55%,36% 55%,36% 100%,16% 100%,16% 65%,0 65%);
    }
    body:has([data-christmas-hud-theme]:not([hidden])) .hc-controls .hc-control { position:relative; }
    body:has([data-christmas-hud-theme]:not([hidden])) #minimap {
      overflow:visible;
      box-shadow:0 0 0 2px #fff1d4,0 0 0 5px #b54149,0 0 0 7px #214c3d,0 6px 18px #081c2477;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #minimap canvas { border-radius:inherit; }
    body:has([data-christmas-hud-theme]:not([hidden])) #minimap::after {
      content:''; position:absolute; inset:0; border:3px solid #e2bd72; border-radius:inherit; pointer-events:none;
      background:linear-gradient(#fff5df,#fff5df) left top / 100% 4px no-repeat; box-shadow:inset 0 0 0 1px #173f34;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #minimap::before {
      content:''; position:absolute; z-index:1; right:16px; bottom:calc(100% + 2px); width:36px; height:48px;
      background:${spriteUrl(santaDoll)} center / contain no-repeat; image-rendering:pixelated; pointer-events:none;
      filter:drop-shadow(1px 2px 0 #173f3477);
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #minimap :is(.zoom button,.expand,.badge) {
      color:#fff1d4; background-color:#173f34; box-shadow:inset 0 0 0 1px #e2bd72;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #hotbar {
      border:4px solid transparent; border-image:none; border-radius:6px;
      background:linear-gradient(#173f34,#102f2a) padding-box,repeating-linear-gradient(135deg,#b94045 0 8px,#fff0d2 8px 16px) border-box;
      box-shadow:0 0 0 1px #e2bd72,0 5px 12px #081c2477;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #hotbar button {
      background:linear-gradient(#2a5847,#173c34); border-radius:2px; box-shadow:inset 1px 1px #e2bd7266,inset -1px -2px #071f24aa;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #hotbar button:hover { background:linear-gradient(#42765a,#28533e); }
    body:has([data-christmas-hud-theme]:not([hidden])) #hotbar button.on {
      background:linear-gradient(#b74450,#812b3b); box-shadow:inset 0 0 0 2px #ffe0a1;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #hotbar button[data-station="about"]::after {
      content:''; position:absolute; z-index:1; top:-1px; left:50%; width:30px; height:20px; transform:translateX(-50%);
      background:${spriteUrl(santaHat)} center / contain no-repeat; image-rendering:pixelated; pointer-events:none;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #prompt {
      border-radius:5px; background:linear-gradient(110deg,#8c2f3b 0 6px,#173f34 6px); color:#fff1d4;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #prompt kbd {
      color:#ffe0a1; background:#8c2f3b; box-shadow:inset 1px 1px #e2bd72,inset -1px -2px #521f2c,0 0 0 1px #e2bd72;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone {
      background:linear-gradient(145deg,#a6404b,#542c35 36%,#173f34 72%,#426c51);
      box-shadow:0 0 0 2px #d8b777,inset 0 0 0 1.5px #fff1d455,inset 0 0 0 4px #17312b,0 22px 44px #081c2473;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .screen {
      --ink:#fff1d4; --ink-soft:#e5dcc6; color:#fff1d4;
      background:#173f34 ${spriteUrl(phoneWallpaper)} center / cover no-repeat;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .home { text-shadow:0 1px 3px #0b2926; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .tile {
      position:relative; outline:1px solid #e2bd72; outline-offset:2px;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .apps .tile::after {
      content:''; position:absolute; top:-3px; left:6px; right:6px; height:5px; background:#fff3df; pointer-events:none;
      clip-path:polygon(0 0,100% 0,100% 60%,80% 60%,80% 100%,66% 100%,66% 60%,34% 60%,34% 100%,20% 100%,20% 60%,0 60%);
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .card {
      --ink:#254638; --ink-soft:#59644d; color:#254638;
      background:linear-gradient(155deg,#fff6e6,#eee3c8); box-shadow:inset 0 0 0 3px #e2bd7277;
    }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone :is(.back,.write) { background:#dce3ce; color:#254638; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .go { background:#973747; color:#fff4df; box-shadow:0 0 0 1px #c99e5c; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .go:hover { background:#78303e; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone :is(.travel-content input,.travel-stop) { background:#fff6e5; border-color:#c9b57d; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .travel-filters button { background:#dce3ce; color:#254638; border-color:#b9a879; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .travel-filters button[aria-pressed="true"] { background:#973747; color:#fff4df; border-color:#bd945b; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone .in-app :is(.status,.bar) { --ink:#254638; color:#254638; }
    body:has([data-christmas-hud-theme]:not([hidden])) #phone :is(button,a):focus-visible { outline:2px solid #c58c3b; outline-offset:3px; }
    body:has([data-christmas-hud-theme]:not([hidden])) :is(#corner button,.hc-controls .hc-control,#hotbar button,#prompt,#flightPad button):focus-visible {
      outline:3px solid #ffe0a1; outline-offset:4px;
    }
    @media (pointer:coarse) {
      body:has([data-christmas-hud-theme]:not([hidden])) #corner button { min-width:44px; min-height:44px; }
    }
    @media (max-width:720px),(max-height:520px) {
      body:has([data-christmas-hud-theme]:not([hidden])) #hotbar button[data-station="about"]::after { top:-4px; }
      body:has([data-christmas-hud-theme]:not([hidden])) #minimap::before { right:12px; width:30px; height:40px; }
    }
    body.photo-mode .christmas-menu { visibility:hidden; pointer-events:none; }
  `);
  return {
    setActive(value) { marker.hidden = !value; },
    dispose() { marker.hidden = true; unmount(); removeStyle(); },
  };
}
