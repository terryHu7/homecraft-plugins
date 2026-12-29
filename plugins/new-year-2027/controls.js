const CLOSE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke="#fff3cf" stroke-width="2.5" d="M5 5l14 14M5 19L19 5"/></svg>';
const CSS = `
  #corner .ny-show { position:relative; }
  #corner .ny-show[aria-pressed="false"] span { display:none; }
  #corner .ny-show[aria-pressed="false"]::before {
    content:"🎆"; font:normal clamp(23px,6.5vw,28px)/1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;
    transform:translateY(-3px);
  }
  #corner .ny-show[aria-pressed="false"]::after {
    content:attr(data-year); position:absolute; left:50%; bottom:-5px; transform:translateX(-50%); padding:1px 4px;
    color:#ffe2a0; background:#172338; box-shadow:0 0 0 1.5px var(--line);
    font:750 11px/1.1 var(--text); font-variant-numeric:tabular-nums; pointer-events:none;
  }
  @media(max-width:720px), (max-height:520px) {
    #corner .ny-show { order:8; }
    #corner:has(.ny-show) { row-gap:12px; }
  }
  @media(max-width:360px) {
    #corner:has(.ny-show) { column-gap:5px; }
    #corner:has(.ny-show) button { width:clamp(34px, calc((100vw - 102px) / 6), 40px); }
  }
`;

export const watchLabel = { zh: '看跨年烟花', en: 'Watch the fireworks' };

export function createControls(ui, onToggle, year) {
  ui.addStyle(CSS);
  const button = ui.addCornerButton({
    id: 'show',
    icon: CLOSE_ICON,
    label: watchLabel,
    onClick: onToggle,
  });
  button.el.classList.add('ny-show');
  button.el.dataset.year = year;
  return button;
}
