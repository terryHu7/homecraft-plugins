export function registerFestivalUI(host) {
  return host.ui.addStyle(`
    .christmas-ui.christmas-hunt,.christmas-ui.christmas-ride,.christmas-ui.christmas-delivery,.christmas-ui.christmas-card,.christmas-ui.christmas-wardrobe,.christmas-ui.christmas-plush-prompt,.christmas-ui.christmas-plush-controls,.christmas-ui.christmas-menu {
      --christmas-cream:#fff1d0; --christmas-gold:#e2bd72; --christmas-pine:#123d32;
      color:var(--christmas-cream); border:4px solid transparent; border-image:none; border-radius:10px;
      background:linear-gradient(145deg,#205342,#102f2a) padding-box,repeating-linear-gradient(135deg,#b94045 0 9px,#fff0d2 9px 18px) border-box;
      box-shadow:0 10px 28px #081c2499,inset 0 0 0 1px #dfbd7755; text-shadow:none;
      padding:18px; overflow:auto; max-height:calc(100dvh - 150px); scrollbar-color:#cda65f #143a30;
    }
    .christmas-ui.christmas-card { padding:24px; max-height:calc(100dvh - 40px); }
    .christmas-ui.christmas-plush-controls,.christmas-ui.christmas-plush-prompt { padding:8px; border-width:2px; }
    .christmas-ui.christmas-card::backdrop { background:#051a1bc9; }
    .christmas-ui > strong,.christmas-ui.christmas-card h2 { display:block; color:#ffe0a1; font-size:17px; line-height:1.5; letter-spacing:.025em; padding-bottom:10px; border-bottom:1px solid #d7b87655; }
    .christmas-ui > strong::before,.christmas-ui.christmas-card h2::before { content:'🎄'; display:inline-block; margin-right:8px; }
    .christmas-ui[data-kind="huntGifts"] > strong::before { content:'🎁'; }
    .christmas-ui[data-kind="cocoaStall"] > strong::before,.christmas-ui[data-kind="cocoaStall"] h2::before { content:'☕'; }
    .christmas-ui[data-kind="wishMailbox"] > strong::before,.christmas-ui[data-kind="wishMailbox"] h2::before { content:'✉'; color:#f5d08a; }
    .christmas-ui.christmas-ride > strong::before { content:'🛷'; }
    .christmas-ui.christmas-card h2 { margin:0 42px 16px 0; font-size:22px; }
    .christmas-ui.christmas-hunt p,.christmas-ui.christmas-ride p,.christmas-ui.christmas-delivery p { margin:10px 0 14px; color:#f3e9d6; line-height:1.6; }
    .christmas-ui .mc-button {
      min-height:44px; min-width:44px; padding:8px 14px; border:2px solid #e5bc76; border-image:none; border-radius:5px;
      background:linear-gradient(#b64048,#8b2632); color:#fff4df; font:600 14px/1.3 var(--text); text-shadow:none;
      box-shadow:inset 0 1px #f2b0a455,0 3px 0 #071f1d88; cursor:pointer;
    }
    .christmas-ui .mc-button:hover { background:linear-gradient(#c84d55,#a3313c); color:#fff9e9; }
    .christmas-ui .mc-button:active { background:#812631; box-shadow:inset 0 2px 4px #3e152a55; }
    .christmas-ui .mc-button:focus-visible,.christmas-ui textarea:focus-visible { outline:3px solid #ffe6a4; outline-offset:3px; }
    .christmas-ui .mc-button:disabled { opacity:.65; cursor:default; background:#315448; }
    .christmas-ui.christmas-hunt > button,.christmas-ui.christmas-ride > button { width:100%; }
    .christmas-ui.christmas-ride > div { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; margin-top:12px; }
    .christmas-ui.christmas-ride [data-sleigh-control] { padding:8px 0; font-size:20px; background:#234e40; border-color:#af9360; }
    .christmas-ui.christmas-ride [data-sleigh-control]:active { background:#8d333b; }
    .christmas-ui.christmas-delivery > div { display:flex; gap:8px; flex-wrap:wrap; }
    .christmas-ui [data-christmas-decline],.christmas-ui.christmas-card .christmas-card-close { background:#234e40; }
    .christmas-ui.christmas-ride .christmas-ride-dismiss { background:#234e40; color:var(--christmas-cream); border-color:var(--christmas-gold); font-size:24px; line-height:1; }
    .christmas-ui.christmas-ride .christmas-ride-dismiss:hover { background:#32624f; color:#ffe0a1; }
    .christmas-ui.christmas-ride .christmas-ride-dismiss:active { background:#123d32; color:#ffe0a1; }
    .christmas-ui.christmas-card textarea { border:2px solid #c9aa74; border-radius:5px; background:#fff3dc; color:#243a32; padding:12px; }
    .christmas-ui.christmas-card label { color:#f8e4bb; }
    .christmas-ui.christmas-card [role="status"] { color:#ffe0a1; }
    .christmas-ui.christmas-card .christmas-card-close { padding:4px; margin:0; }
    .christmas-ui[hidden],.christmas-ui [hidden] { display:none; }
    @media(max-width:380px) { .christmas-ui.christmas-card { padding:18px; } }
    @media(max-height:500px) { .christmas-ui.christmas-hunt,.christmas-ui.christmas-ride,.christmas-ui.christmas-delivery { bottom:max(70px,env(safe-area-inset-bottom)); max-height:calc(100dvh - 90px); padding:12px; } }
  `);
}
