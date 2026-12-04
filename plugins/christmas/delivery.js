import * as THREE from 'three';
import { BoxBatch } from '@engine/world/blocks.js';
import { createDeliveryState } from './delivery-state.js';
import { drawSleigh, drawDeliveryGift } from './sleigh.js';
import { createSantaFlight } from './flight.js';
import { SLEIGH_SCALE, SLEIGH_CENTER } from './flight-path.js';
import { createReindeerGait } from './reindeer-gait.js';
import { createTreeLights } from './lights.js';

export function createDelivery(host, root, options, detail, reducedMotion, onClaim, onVisibility = () => {}) {
  const state = createDeliveryState(options.visit);
  const flight = createSantaFlight(host, root, options.visit);
  const meshes = [];
  const gaits = [];
  let lights = null;
  let sleigh = null;
  let gift = null;
  let active = false;
  let disposed = false;
  let clock = 0;
  let wasFlying = false;
  let uiState = -1;
  const parcelTarget = new THREE.Vector3();
  function targetParcel() {
    const player = host.player, reach = host.rig?.firstPerson ? 1.6 : 1;
    parcelTarget.set(player.pos.x + Math.sin(player.heading) * reach, player.y + 0.85, player.pos.z + Math.cos(player.heading) * reach);
    return parcelTarget;
  }
  const panel = document.createElement('section');
  panel.className = 'christmas-delivery christmas-ui';
  panel.hidden = true;
  panel.setAttribute('aria-live', 'polite');
  panel.setAttribute('aria-label', host.t('圣诞来访', 'Christmas visit'));
  const title = document.createElement('strong');
  const message = document.createElement('p');
  const actions = document.createElement('div');
  const acceptButton = document.createElement('button');
  acceptButton.type = 'button';
  acceptButton.className = 'mc-button get';
  acceptButton.dataset.christmasAccept = '';
  const laterButton = document.createElement('button');
  laterButton.type = 'button';
  laterButton.className = 'mc-button';
  laterButton.dataset.christmasDecline = '';
  actions.append(acceptButton, laterButton);
  panel.append(title, message, actions);
  host.ui.addStyle(`
    .christmas-delivery { position:fixed; z-index:31; bottom:max(112px,calc(env(safe-area-inset-bottom) + 100px)); left:50%; transform:translateX(-50%); box-sizing:border-box; width:min(360px,calc(100vw - 32px)); padding:14px; border:4px solid transparent; border-image:var(--mc-frame) 4 fill / 4px; color:var(--ink); font:14px/1.5 var(--text); pointer-events:auto; }
    .christmas-delivery[hidden] { display:none; }
    .christmas-delivery [hidden] { display:none; }
    .christmas-delivery strong { font-size:16px; }
    .christmas-delivery p { margin:6px 0 12px; }
    .christmas-delivery div { display:flex; gap:10px; flex-wrap:wrap; }
    .christmas-delivery button { min-height:44px; cursor:pointer; }
    .christmas-delivery button:focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
    @media(max-width:720px) { .christmas-delivery { padding:10px; font-size:13px; } }
  `);

  function night() { return typeof host.world.isNight === 'function' && host.world.isNight(); }
  function code() {
    if (!active || !night() || disposed) return 0;
    if (state.phase === 'approaching') return flight.waiting ? 6 : 1;
    if (state.phase === 'offering') return state.canClaim ? 3 : flight.waiting ? 6 : 2;
    if (state.phase === 'departing' && state.elapsed < 3) return state.claimed ? 4 : 5;
    return 0;
  }
  function sync(force = false) {
    const next = code();
    if (!force && next === uiState) return;
    uiState = next;
    panel.hidden = next === 0;
    onVisibility(next === 3);
    actions.hidden = next !== 3;
    title.textContent = host.t(next === 4 ? '圣诞快乐！' : '圣诞老人带着惊喜来了', next === 4 ? 'Merry Christmas!' : 'Santa is here with a surprise');
    message.textContent = next === 1 ? host.t('看看前方，驯鹿雪橇正绕开障碍飞来！', 'Look ahead! The reindeer sleigh is finding a clear route to you!')
      : next === 2 ? host.t('圣诞礼物正在送到你身旁……', 'Your Christmas present is on its way down…')
      : next === 3 ? host.t('收下礼物，获得圣诞帽和圣诞服。点击下方按钮或按 G 领取。', 'Accept your present to wear a Santa hat and Christmas outfit. Tap below or press G.')
      : next === 4 ? host.t('礼物已收下，圣诞装扮已解锁。圣诞老人向你挥别！', 'Present received! Your Christmas outfit is unlocked. Santa is waving goodbye!')
      : next === 6 ? host.t('圣诞老人正在寻找安全航线，可以走到开阔处迎接他。', 'Santa is finding a safe route. Try meeting him in an open clearing.')
      : host.t('没关系，圣诞老人将在下一晚再来。', 'No problem. Santa can return on another night.');
    acceptButton.textContent = host.t('收下圣诞礼物', 'Accept present');
    laterButton.textContent = host.t('下次再收', 'Another night');
    panel.setAttribute('aria-label', host.t('圣诞来访', 'Christmas visit'));
  }
  function accept() {
    if (!active || !night() || disposed || !gift?.visible || !flight.ready || gift.position.distanceToSquared(targetParcel()) > 0.36 || !flight.deliveryClear(parcelTarget) || !state.accept()) return false;
    gift.visible = false;
    onClaim();
    sync();
    return true;
  }
  function decline() {
    if (!active || disposed || !state.decline()) return false;
    if (gift) gift.visible = false;
    sync();
    return true;
  }
  host.ui.addOverlay(panel, { isOpen: () => !panel.hidden, close: decline, pauseWorld: false, blockShortcuts: false });
  host.events.on('lang', () => sync(true));
  acceptButton.addEventListener('click', accept, { signal: host.signal });
  laterButton.addEventListener('click', decline, { signal: host.signal });
  host.input.onKey('g', accept);
  const plannerTimer = setInterval(() => {
    if (!disposed && active && night()) { flight.plan(state.phase); sync(); }
  }, 250);

  function create() {
    if (sleigh) return;
    sleigh = new THREE.Group();
    sleigh.name = 'christmas:sleigh';
    sleigh.scale.setScalar(SLEIGH_SCALE);
    gift = new THREE.Group();
    gift.name = 'christmas:gift';
    const skyBatch = new BoxBatch(host.world.tiles.layer);
    const giftBatch = new BoxBatch(host.world.tiles.layer);
    drawSleigh(skyBatch, detail);
    drawDeliveryGift(giftBatch);
    for (const mesh of skyBatch.build(host.world.materials)) { mesh.castShadow = false; mesh.position.z = -SLEIGH_CENTER; mesh.updateMatrix(); sleigh.add(mesh); meshes.push(mesh); gaits.push(createReindeerGait(mesh, reducedMotion)); }
    for (const mesh of giftBatch.build(host.world.materials)) { mesh.castShadow = false; gift.add(mesh); meshes.push(mesh); }
    lights = createTreeLights(meshes, options.animatedLights, reducedMotion);
    root.add(sleigh, gift);
  }
  function update(seconds, lightClock) {
    if (disposed) return;
    const delta = Math.min(0.25, Math.max(0, Number.isFinite(seconds) ? seconds : 0));
    const isNight = night();
    const beforeX = flight.position.x, beforeY = flight.position.y, beforeZ = flight.position.z;
    if (active && isNight) flight.update(delta);
    targetParcel();
    const deliveryReady = flight.ready && flight.deliveryClear(parcelTarget);
    state.update(delta, isNight, active, deliveryReady);
    const flying = active && isNight && state.phase !== 'idle' && state.phase !== 'complete';
    if (flying && flight.visible) {
      create();
      clock += delta;
      const progress = state.progress;
      const ease = progress * progress * (3 - 2 * progress);
      sleigh.position.set(flight.position.x, flight.position.y + (reducedMotion ? 0 : Math.sin(clock * 1.4) * 0.08), flight.position.z);
      sleigh.rotation.y = flight.yaw;
      sleigh.visible = true;
      const speed = Math.hypot(flight.position.x - beforeX, flight.position.y - beforeY, flight.position.z - beforeZ) / Math.max(0.001, delta);
      for (const gait of gaits) gait.update(delta, speed);
      lights?.update(delta, isNight, lightClock);
      gift.visible = state.phase === 'offering' && deliveryReady;
      if (gift.visible) {
        gift.position.set(sleigh.position.x + (parcelTarget.x - sleigh.position.x) * ease, sleigh.position.y + 0.7 + (parcelTarget.y - sleigh.position.y - 0.7) * ease + (state.canClaim && !reducedMotion ? Math.sin(clock * 2) * 0.05 : 0), sleigh.position.z + (parcelTarget.z - sleigh.position.z) * ease);
        gift.rotation.y = reducedMotion ? 0 : clock * 0.55;
      }
    } else {
      if (sleigh) sleigh.visible = false;
      if (gift) gift.visible = false;
    }
    if (!flying && wasFlying) flight.reset();
    wasFlying = flying;
    sync();
  }
  return {
    update,
    get visible() { return active && !!sleigh?.visible; },
    accept,
    decline,
    setActive(value) { active = value; update(0); },
    reset() { state.reset(); update(0); },
    getState() { return { phase: state.phase, claimed: state.claimed, canClaim: active && night() && flight.ready && state.canClaim, progress: state.progress, drawMeshes: meshes.length, instances: meshes.reduce((sum, mesh) => sum + mesh.count, 0), position: sleigh ? { x: sleigh.position.x, y: sleigh.position.y, z: sleigh.position.z } : null, flight: flight.getState() }; },
    dispose() {
      disposed = true; active = false; panel.hidden = true;
      clearInterval(plannerTimer);
      flight.reset();
      sleigh?.removeFromParent(); gift?.removeFromParent();
      for (const mesh of meshes) { mesh.geometry.dispose(); mesh.dispose?.(); }
      meshes.length = 0;
    },
  };
}
