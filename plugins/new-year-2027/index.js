import * as THREE from 'three';
import * as layout from '@world/layout.js';
import { decorate } from './decor.js';
import { createFireworks } from './fireworks.js';
import { createReports } from './sound.js';
import { createControls, watchLabel } from './controls.js';

const CSS = `
  .ny-view #corner button:not(.ny-show,#soundButton),
  .ny-view :is(#minimap,#prompt,#aim,#crosshair,#hotbar,#flightPad,#tooltip,#phone) { display:none!important; }
  .ny-view #world canvas { cursor:crosshair!important; }
  #ny-clock { position:fixed; bottom:max(36px, calc(20px + env(safe-area-inset-bottom))); left:50%; transform:translateX(-50%); text-align:center; color:#fff5d8; text-shadow:0 2px 3px #050e1b,0 1px 12px #0b1229; pointer-events:none; white-space:nowrap; z-index:12; }
  #ny-clock strong { font:700 clamp(18px,2vw,28px)/1.45 var(--text); font-variant-numeric:tabular-nums; letter-spacing:.055em; }
  body:not(.ny-view) #ny-clock.final { bottom: max(112px, 18vh); }
  #ny-clock.final strong { font-size:clamp(28px,5vw,58px); color:#ffe3a0; }
  @media(max-width:400px) {
    #ny-clock strong { font-size:4.4vw; }
  }
`;

const BACK_LABEL = { zh: '返回小岛', en: 'Return to the island' };
const pad = n => String(n).padStart(2, '0');

function resolveYear(options) {
  const raw = options?.year ?? '2027';
  const cleaned = String(raw).trim();
  return /^\d{1,6}$/.test(cleaned) ? cleaned : '2027';
}

function resolveTarget(options, year) {
  if (typeof options?.target === 'string' && options.target.trim()) {
    const parsed = Date.parse(options.target);
    if (Number.isFinite(parsed)) return parsed;
  }
  const num = Number.parseInt(year, 10);
  if (Number.isFinite(num) && num >= 1970 && num <= 9999) {
    return new Date(num, 0, 1, 0, 0, 0).getTime();
  }
  return Date.parse('2027-01-01T00:00:00');
}

function resolveView(options) {
  const custom = options?.view;
  if (custom && Array.isArray(custom.pos) && Array.isArray(custom.look)) {
    return {
      pos: custom.pos,
      portrait: Array.isArray(custom.portrait) ? custom.portrait : [custom.pos[0] * 0.4, custom.pos[1] * 1.3, custom.pos[2] * 1.45],
      look: custom.look,
    };
  }
  if (layout.HOUSE) {
    return { pos: [10, 16, 74], portrait: [4, 21, 108], look: [0.5, 14, 0] };
  }
  return { pos: [8, 14, 62], portrait: [4, 18, 92], look: [0, 14, 0] };
}

export default {
  build(ctx, options = {}) {
    return decorate(ctx, options, layout);
  },

  setup(host, options = {}) {
    const { stage, rig, world, ui, signal } = host;
    const { camera, renderer } = stage;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const year = resolveYear(options);
    const midnight = resolveTarget(options, year);
    const view = resolveView(options);
    const startInShow = options.startInShow === true;
    const autoNightShow = options.autoNightShow !== false;
    const fwBounds = options.fireworks && typeof options.fireworks === 'object' ? options.fireworks : {};
    const fieldZ = Number.isFinite(fwBounds.z) ? fwBounds.z : -20;
    const halfWidth = Number.isFinite(fwBounds.width) ? Math.max(20, fwBounds.width / 2) : 59;
    const minY = Number.isFinite(fwBounds.minY) ? fwBounds.minY : 24;
    const maxY = Number.isFinite(fwBounds.maxY) ? fwBounds.maxY : 43;
    const portraitMaxY = Number.isFinite(fwBounds.portraitMaxY) ? fwBounds.portraitMaxY : 64;

    // Only override INTRO when the site exports it and opens directly in show mode.
    const hasIntro = layout.INTRO && typeof layout.INTRO === 'object';
    const originalIntro = hasIntro ? { ...layout.INTRO } : null;
    if (hasIntro && startInShow) {
      Object.assign(layout.INTRO, view);
      host.onDispose(() => Object.assign(layout.INTRO, originalIntro));
    }

    // Thin clouds slightly during snow-covered nights so distant launches stay crisp.
    const clearSky = { cloud: 0.13, snow: 0.06, wind: 0.18 };
    function winterSky() {
      if (host.getWeatherMode() === 'snow' && stage.getMoodName() === 'night') {
        stage.setWeather(clearSky);
      }
    }
    winterSky();
    host.events.on('weather', winterSky);
    host.events.on('mood', winterSky);

    const sky = stage.sky;
    const renderSky = sky?.onBeforeRender;
    if (sky && typeof renderSky === 'function') {
      sky.onBeforeRender = function () {
        renderSky.apply(this, arguments);
        if (host.getWeatherMode() === 'snow' && stage.getMoodName() === 'night') {
          const u = sky.material?.uniforms;
          if (u?.uTop?.value) u.uTop.value.setHex(0x050a21);
          if (u?.uHorizon?.value) u.uHorizon.value.setHex(0x23395d);
        }
      };
      host.onDispose(() => {
        sky.onBeforeRender = renderSky;
        host.setWeatherMode(host.getWeatherMode());
      });
    }

    let watching = false;
    let returnTime = 0;
    let previousTime;
    let previousWeather;
    let portrait = camera.aspect < 0.8;
    let lastSecond = Infinity;
    let openingTime = 0;
    let extended = !startInShow;

    const reports = createReports(host);
    const fireworks = createFireworks(stage, host.quality.mobile, shell => {
      if (watching || camera.position.y >= 10 || camera.position.z > 16) reports(shell);
    }, { launchZ: fieldZ });
    host.onDispose(fireworks.dispose);

    ui.addStyle(CSS);
    const button = createControls(ui, toggle, year);
    const clock = document.createElement('div');
    clock.id = 'ny-clock';
    const line = document.createElement('strong');
    clock.append(line);
    clock.hidden = true;
    ui.mount(clock);
    ui.addOverlay(null, { isOpen: () => watching, close: leave });

    function frame() {
      portrait = camera.aspect < 0.8;
      rig.showcase(portrait ? view.portrait : view.pos, view.look);
    }

    function enter() {
      if (watching) return;
      if (host.portal?.busy) return;
      previousTime = host.getTimeMode();
      previousWeather = host.getWeatherMode();
      if (previousTime !== 'night') host.setTimeMode('night');
      if (previousWeather !== 'snow') host.setWeatherMode('snow');
      watching = true;
      returnTime = 0;
      frame();
      const remaining = (midnight - Date.now()) / 1000;
      if (remaining < 1.5 && remaining > -3) fireworks.finale(remaining);
      else fireworks.replay();
      document.body.classList.add('ny-view');
      button.setPressed(true);
      button.setLabel(BACK_LABEL);
      syncClock();
    }

    function leave() {
      if (!watching) return;
      watching = false;
      returnTime = 1.1;
      rig.skipIntro();
      document.body.classList.remove('ny-view');
      button.setPressed(false);
      button.setLabel(watchLabel);
      clock.hidden = true;
      if (previousWeather !== undefined && previousWeather !== 'snow') host.setWeatherMode(previousWeather);
      if (previousTime !== undefined && previousTime !== 'night') host.setTimeMode(previousTime);
    }

    function toggle() {
      if (watching) leave();
      else enter();
    }

    host.onDispose(leave);

    // Project taps onto the launch plane behind the main landmark.
    const target = new THREE.Vector3();
    renderer.domElement.addEventListener('pointerdown', event => {
      if (!watching || event.button !== 0) return;
      const box = renderer.domElement.getBoundingClientRect();
      target.set(
        2 * (event.clientX - box.left) / box.width - 1,
        1 - 2 * (event.clientY - box.top) / box.height,
        0.5,
      ).unproject(camera).sub(camera.position);
      if (target.z >= -0.001) return;
      target.multiplyScalar((fieldZ - camera.position.z) / target.z).add(camera.position);
      fireworks.launch(
        THREE.MathUtils.clamp(target.x, -halfWidth, halfWidth),
        THREE.MathUtils.clamp(target.y, minY, portrait ? portraitMaxY : maxY),
      );
    }, { signal });

    function syncClock() {
      const left = Math.ceil((midnight - Date.now()) / 1000);
      if (lastSecond > 1 && left === 1) fireworks.finale((midnight - Date.now()) / 1000);
      else if (lastSecond > 1 && left === 0) fireworks.finale(0);
      lastSecond = left;
      const final = left <= 10 && left > -8;
      clock.hidden = !watching && !final;
      if (clock.hidden) return;
      clock.classList.toggle('final', final);
      if (left <= 0) {
        line.textContent = host.t(`${year}，新年快乐！`, `Happy New Year ${year}!`);
      } else if (final) {
        line.textContent = String(left);
      } else {
        const days = Math.floor(left / 86400);
        const time = `${pad(Math.floor(left / 3600) % 24)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`;
        const day = days ? host.t(`${days} 天 `, `${days}d `) : '';
        line.textContent = host.t('跨年倒计时 · ', 'New Year Countdown · ') + day + time;
      }
    }

    host.events.on('lang', syncClock);
    host.expose({
      watch: enter,
      leave,
      toggle,
      launch: fireworks.launch,
      replay: fireworks.replay,
      finale: fireworks.finale,
      isWatching: () => watching,
    });

    if (startInShow) enter();

    const canHideRoof = Boolean(world.groups?.roof);
    const canHideWallS = Boolean(world.groups?.wallS);

    return {
      update(dt) {
        if (!extended) {
          openingTime += dt;
          if (!rig.introActive) extended = true;
          else if (openingTime >= 1.02) {
            extended = true;
            const initial = camera.aspect < 0.8 ? view.portrait : view.pos;
            if (camera.position.z > initial[2] * 0.93) {
              rig.startIntro(host.player, camera.position.toArray(), view.look);
            }
          }
        }
        if (watching) {
          if (portrait !== (camera.aspect < 0.8)) frame();
          if (!rig.showcaseActive) leave();
        }
        if ((watching || returnTime > 0) && (canHideRoof || canHideWallS)) {
          const p = camera.position;
          if (p.z > 17 || p.y > 10) {
            if (canHideRoof) world.setHidden('roof', false);
            if (canHideWallS) world.setHidden('wallS', false);
          }
          if (returnTime > 0) returnTime -= dt;
        }
        if (Math.ceil((midnight - Date.now()) / 1000) !== lastSecond) syncClock();
        const visible = watching || (autoNightShow && !reduced?.matches && stage.night > 0.5);
        fireworks.update(dt, visible);
      },
    };
  },
};
