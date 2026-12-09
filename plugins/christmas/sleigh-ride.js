import * as THREE from 'three';
import * as layout from '@world/layout.js';
import { BoxBatch } from '@engine/world/blocks.js';
import { drawSleigh, RIDER_SEAT } from './sleigh.js';
import { collectFlightBoxes } from './flight.js';
import { createFlightSpace, FLIGHT_RADIUS, FLIGHT_HEIGHT, SLEIGH_CENTER, SLEIGH_SCALE } from './flight-path.js';
import { createGenerationSpace } from './generation-space.js';
import { createSleighPilot } from './ride-flight.js';
import { createSleighSpace } from './sleigh-space.js';
import { legacyReservations, protectedAt } from './generation.js';
import { createReindeerGait } from './reindeer-gait.js';
import { findSleighExit, createSleighReset } from './ride-exit.js';
import { createTreeLights } from './lights.js';

export function createSleighRide(host, root, detail, legacy, festival, onSummon, reducedMotion = false, animatedLights = true, addButton = options => host.ui.addCornerButton(options)) {
  const progress = () => festival.progress();
  const onPriority = value => festival.setRewardVisible(value);
  let active = false, disposed = false, summoned = false, actor = null, mesh = null, pilot = null;
  let dock = null, boarding = null, collision = null, lastScan = 0, status = 'locked', lastNotice = '';
  let panelVisible = false, focus = null, emergency = false;
  let sleighSpace = null, refreshing = false;
  let summonRejected = {};
  let gait = null, motion = 0;
  let lights = null, introduced = false, introductionUntil = 0, noticeUntil = 0;
  const resetClock = createSleighReset();
  const scanned = { x: 0, z: 0 };
  const rider = { x: 0, y: 0, z: 0, heading: 0 }, pose = { speed: 0, fly: -1, rest: 'sit' };
  const controls = { x: 0, z: 0, up: false, down: false, run: false }, held = new Set();
  const bounds = new THREE.Box3(), hit = new THREE.Vector3();
  const panel = document.createElement('section'), title = document.createElement('strong'), message = document.createElement('p');
  const action = document.createElement('button'), pad = document.createElement('div');
  panel.className = 'gui christmas-ride christmas-ui'; panel.dataset.christmasRide = ''; panel.hidden = true;
  action.type = 'button'; action.className = 'mc-button'; action.dataset.christmasRideAction = '';
  message.setAttribute('role', 'status'); panel.append(title, message, action, pad);
  const dismiss = document.createElement('button'); dismiss.type = 'button'; dismiss.className = 'mc-button christmas-ride-dismiss'; dismiss.textContent = '×';
  panel.append(dismiss);
  const closePanel = () => { introductionUntil = noticeUntil = 0; panel.hidden = true; };
  dismiss.addEventListener('click', closePanel, { signal: host.signal });
  const corner = addButton({ id: 'sleigh', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#c94b4b" d="M2 4h3v5h7V6h2v6H2z"/><path fill="#f0cc82" d="M1 13h12v-1h2v3H1zM3 11h2v3H3zm7 0h2v3h-2z"/><path fill="#fff0d4" d="M2 3h3v2H2zm10 2h2v2h-2z"/></svg>', label: { zh: '召唤圣诞雪橇', en: 'Summon Christmas sleigh' }, onClick: () => act() });
  corner.el.dataset.christmasSummon = ''; corner.el.hidden = true;
  const buttonLabels = [['left', '左转', 'Left', '←'], ['forward', '前进', 'Forward', '↑'], ['right', '右转', 'Right', '→'], ['up', '上升', 'Ascend', '+'], ['down', '下降', 'Descend', '−'], ['back', '倒退', 'Reverse', '↓']];
  const buttons = [];
  for (const [name, zh, en, glyph] of buttonLabels) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'mc-button'; button.dataset.sleighControl = name; button.textContent = glyph;
    buttons.push({ button, zh, en }); pad.append(button);
    button.addEventListener('pointerdown', event => { if (!driving()) return; event.preventDefault(); held.add(name); button.setPointerCapture(event.pointerId); }, { signal: host.signal });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) button.addEventListener(event, () => held.delete(name), { signal: host.signal });
    button.addEventListener('keydown', event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); held.add(name); } }, { signal: host.signal });
    button.addEventListener('keyup', () => held.delete(name), { signal: host.signal });
  }
  host.ui.addStyle(`
    .christmas-ride { position:fixed; z-index:31; left:auto; right:max(16px,env(safe-area-inset-right)); transform:none; bottom:max(110px,calc(env(safe-area-inset-bottom) + 100px)); width:min(300px,calc(100vw - 32px)); box-sizing:border-box; padding:12px; color:var(--ink); font:14px/1.5 var(--text); pointer-events:auto; }
    .christmas-ride[hidden],.christmas-ride [hidden] { display:none; } .christmas-ride p { margin:5px 0 10px; }
    .christmas-ride button { min-width:44px; min-height:44px; cursor:pointer; touch-action:none; }
    .christmas-ride > div { display:flex; gap:7px; flex-wrap:wrap; margin-top:10px; }
    .christmas-ride button:focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
    .christmas-ride > strong { display:block; padding-right:36px; } .christmas-ride.christmas-ui .christmas-ride-dismiss { position:absolute; right:4px; top:4px; padding:0; width:44px; min-width:44px; min-height:44px; }
    @media(max-width:600px) { .christmas-ride.christmas-ui { right:max(12px,env(safe-area-inset-right)); width:min(240px,calc(100vw - 24px)); padding:12px; } }
    body:has(.christmas-ride:not([hidden])) .christmas-delivery:has(div[hidden]) { display:none; }
  `);
  const overlay = host.ui.addOverlay(panel, { pauseWorld: false, blockShortcuts: false, close: () => { if (driving()) dismount(); else closePanel(); } });
  const driving = () => host.player.vehicle === controller;
  const blocked = () => document.hidden || !!document.querySelector('dialog[open]') || !!host.rig?.introActive;
  function scan(center = pilot?.position || { x: host.player.pos.x, y: host.player.y, z: host.player.pos.z }) {
    const boxes = collectFlightBoxes(host, root, center, { outdoor: true, minY: -Infinity, includeGlass: true, excludeRoot: true });
    boxes.push(...legacyReservations(legacy), ...(root.userData.festivalSolids || []));
    collision = createFlightSpace({ grid: host.world.grid, boxes, ground: host.world.ground, viewBlock: host.world.viewBlock });
    sleighSpace = createSleighSpace(collision); scanned.x = center.x; scanned.z = center.z; refreshing = false;
    lastScan = Date.now();
    return { layout, grid: host.world.grid, nav: host.nav, obstacles: host.world.obstacles, boxes };
  }
  function syncRider() {
    if (!actor || !pilot) return;
    actor.position.set(pilot.position.x, pilot.position.y, pilot.position.z); actor.rotation.y = pilot.heading;
    const seat = (RIDER_SEAT.z - SLEIGH_CENTER) * SLEIGH_SCALE;
    rider.x = pilot.position.x + Math.sin(pilot.heading) * seat; rider.z = pilot.position.z + Math.cos(pilot.heading) * seat;
    rider.y = pilot.position.y + RIDER_SEAT.top * SLEIGH_SCALE - 0.675; rider.heading = pilot.heading; pose.speed = 0;
  }
  function summon() {
    if (!active || disposed || !progress().complete || driving() || blocked() || host.player.mode !== 'ground') return false;
    const source = scan({ x: host.player.pos.x, y: host.player.y, z: host.player.pos.z }), space = createGenerationSpace(source);
    summonRejected = {};
    const reject = reason => { summonRejected[reason] = (summonRejected[reason] || 0) + 1; };
    const player = host.player, eye = { x: player.pos.x, y: player.y + 1.62, z: player.pos.z };
    for (const radius of [4, 6, 8, 10, 12, 14]) for (let direction = 0; direction < 24; direction++) {
      const angle = direction * Math.PI / 12, x = player.pos.x + Math.sin(angle) * radius, z = player.pos.z + Math.cos(angle) * radius;
      const y = space.floor(x, z), candidate = { x, y: y + 0.45, z };
      const volume = { x0: x - 0.9, x1: x + 0.9, z0: z - FLIGHT_RADIUS, z1: z + FLIGHT_RADIUS, y0: y, y1: y + FLIGHT_HEIGHT + 0.45 };
      const issue = Math.abs(y - player.y) > 0.2 ? 'floor' : protectedAt(volume, layout) ? 'protected' : space.issue(volume);
      if (issue) { reject(issue); continue; }
      if (!sleighSpace.clear(candidate, candidate)) { reject(`flight-${collision.obstruction.type}`); continue; }
      const stand = { x: x + 1.8, y, z: z + (RIDER_SEAT.z - SLEIGH_CENTER) * SLEIGH_SCALE };
      if (!space.stand(stand.x, stand.z, 0.6)) { reject('boarding-ground'); continue; }
      if (!space.clear(eye, { x: stand.x, y: stand.y + 1, z: stand.z })) { reject('boarding-sight'); continue; }
      const route = host.nav.findPath?.(player.pos, stand), end = route?.at(-1);
      if (!end || Math.hypot(end.x - stand.x, end.z - stand.z) > 0.2) { reject('boarding-path'); continue; }
      const santa = { x: x - 2, y, z };
      if (!space.stand(santa.x, santa.z, 0.7)) { reject('santa-ground'); continue; }
      dock = candidate; boarding = stand;
      pilot = createSleighPilot(dock, layout.ISLAND, (from, to, fromHeading, toHeading) => {
        refreshing = Math.abs(to.x - scanned.x) > 43 || Math.abs(to.z - scanned.z) > 43;
        return !refreshing && sleighSpace.clear(from, to, fromHeading, toHeading);
      });
      if (!actor) {
        actor = new THREE.Group(); actor.name = 'christmas:ride'; actor.scale.setScalar(SLEIGH_SCALE);
        const batch = new BoxBatch(host.world.tiles.layer); drawSleigh(batch, detail, false);
        mesh = batch.build(host.world.materials)[0]; mesh.castShadow = false; mesh.position.z = -SLEIGH_CENTER; actor.add(mesh); root.add(actor);
        gait = createReindeerGait(mesh, reducedMotion);
        lights = createTreeLights([mesh], animatedLights, reducedMotion);
      }
      resetClock.cancel(); introductionUntil = noticeUntil = 0; actor.visible = true; summoned = true; status = 'parked'; lastNotice = ''; syncRider();
      onSummon(santa); sync(); return true;
    }
    status = 'need-clearing'; noticeUntil = Date.now() + 4500; lastNotice = host.t('这里没有足够的安全空地。请走到开阔处再召唤。', 'There is not enough clear ground here. Move to an open clearing and try again.'); sync(); return false;
  }
  function canBoard() {
    if (!active || !summoned || !pilot || driving() || blocked() || host.player.mode !== 'ground') return false;
    if (Math.hypot(host.player.pos.x - rider.x, host.player.pos.z - rider.z) > 3 || Math.abs(host.player.y - (pilot.position.y - 0.45)) > 0.6) return false;
    return collision.clear({ x: host.player.pos.x, y: host.player.y + 0.5, z: host.player.pos.z }, { x: rider.x, y: rider.y + 0.5, z: rider.z }, 0.1, 1);
  }
  function board() {
    if (!canBoard()) return false;
    focus = document.activeElement;
    const accepted = host.player.mountVehicle(controller);
    if (accepted) { resetClock.cancel(); lastNotice = ''; status = 'flying'; sync(); }
    return accepted;
  }
  function dismount() {
    if (!driving()) return false;
    const accepted = host.player.dismountVehicle();
    if (!accepted) lastNotice = host.t('附近没有安全落脚点，请移到开阔陆地上方再下橇。', 'No safe landing nearby. Move above clear land before dismounting.');
    else if (focus?.isConnected) focus.focus();
    sync(); return accepted;
  }
  function stop() {
    pilot?.stop(); held.clear(); motion = 0; status = 'waiting-reset';
    noticeUntil = Date.now() + 3500;
    if (summoned && !disposed) resetClock.schedule(Date.now());
  }
  const controller = {
    rider, pose, stop,
    get speed() { return pilot?.speed || 0; },
    exit() {
      if (!boarding || !pilot) return null;
      const ground = createGenerationSpace(scan());
      const exit = findSleighExit(ground, collision, rider, pilot.heading);
      if (exit || !emergency) return exit;
      const dockSpace = createGenerationSpace(scan(boarding));
      return dockSpace.stand(boarding.x, boarding.z, 0.4) && Math.abs(dockSpace.floor(boarding.x, boarding.z) - boarding.y) < 0.15 ? boarding : null;
    },
    update(dt, input) {
      if (!active || disposed || blocked() || Date.now() - lastScan > 3500) { held.clear(); pilot.stop(); motion = 0; return; }
      controls.x = held.has('left') ? -1 : held.has('right') ? 1 : input.x;
      controls.z = held.has('forward') ? -1 : held.has('back') ? 1 : input.z;
      controls.up = held.has('up') || input.up; controls.down = held.has('down') || input.down; controls.run = input.run;
      const beforeX = pilot.position.x, beforeY = pilot.position.y, beforeZ = pilot.position.z;
      pilot.update(dt, controls);
      motion = Math.hypot(pilot.position.x - beforeX, pilot.position.y - beforeY, pilot.position.z - beforeZ) / Math.max(0.001, Math.min(0.05, dt));
      if (motion > 0.1) lastNotice = '';
      syncRider();
    },
  };
  function sync() {
    if (disposed) return;
    const complete = progress().complete;
    if (active && summoned && Date.now() - lastScan > 1800) scan();
    if (active && summoned && !driving() && resetClock.ready(Date.now())) {
      const ground = createGenerationSpace(scan(dock));
      const volume = { x0: dock.x - 0.9, x1: dock.x + 0.9, z0: dock.z - FLIGHT_RADIUS, z1: dock.z + FLIGHT_RADIUS, y0: dock.y - 0.45, y1: dock.y + FLIGHT_HEIGHT };
      if (!ground.issue(volume) && ground.stand(boarding.x, boarding.z, 0.4) && sleighSpace.clear(dock, dock, 0, 0)) {
        pilot.reset(); resetClock.cancel(); status = 'parked'; lastNotice = ''; syncRider();
      } else status = 'waiting-clear-dock';
    }
    if (active && complete && !introduced && !blocked() && !festival.promptVisible) { introduced = true; introductionUntil = Date.now() + 6500; }
    const priority = active && complete && !blocked() && (driving() || Date.now() < noticeUntil);
    const show = active && complete && !blocked() && (priority || (Date.now() < introductionUntil && !festival.promptVisible));
    corner.el.hidden = !active || !complete || driving() || blocked();
    corner.el.disabled = resetClock.pending && !canBoard();
    corner.setLabel(canBoard() ? { zh: '乘坐圣诞雪橇', en: 'Board Christmas sleigh' } : resetClock.pending ? { zh: '等待雪橇归位', en: 'Waiting for sleigh reset' } : { zh: '召唤圣诞雪橇', en: 'Summon Christmas sleigh' });
    panel.hidden = !show;
    if (panelVisible !== priority) { panelVisible = priority; onPriority(priority); }
    if (!show) return;
    dismiss.hidden = driving(); dismiss.setAttribute('aria-label', host.t('收起提示', 'Dismiss notice'));
    title.textContent = host.t('圣诞寻宝完成！', 'Christmas hunt complete!');
    if (!driving() && resetClock.pending) {
      message.textContent = status === 'waiting-clear-dock' ? host.t('召唤点暂被挡住，雪橇会在空地恢复后归位。', 'The original dock is blocked. The sleigh will reset when it is clear.')
        : host.t(`已下橇，雪橇将在 ${Math.ceil(resetClock.remaining(Date.now()) / 1000)} 秒后回到召唤点。`, `Dismounted. The sleigh returns to its summon point in ${Math.ceil(resetClock.remaining(Date.now()) / 1000)} seconds.`);
      action.textContent = canBoard() ? host.t('继续乘坐', 'Ride again') : host.t('等待雪橇归位', 'Waiting for reset');
    } else if (!summoned || (!driving() && !canBoard())) {
      message.textContent = lastNotice || host.t('全部礼盒已找到。召唤圣诞老人，借他的雪橇飞一圈吧！', 'All presents found. Summon Santa and borrow his sleigh!');
      action.textContent = summoned ? host.t('召回雪橇', 'Recall sleigh') : host.t('召唤圣诞老人', 'Summon Santa');
    } else if (driving()) {
      const flight = pilot.getState();
      status = flight.blocked ? 'blocked' : 'flying';
      message.textContent = lastNotice || (flight.blocked ? flight.blockReason === 'world-boundary'
        ? host.t('已到世界飞行边界，请转向返回；仍可升降。', 'World flight boundary reached. Turn back; altitude controls still work.')
        : refreshing ? host.t('正在更新前方碰撞数据，请稍候。', 'Refreshing collision data ahead. Please wait.')
        : host.t('雪橇或驯鹿靠近障碍，请倒退、转向或上升。', 'The sleigh or reindeer are near an obstacle. Reverse, turn or ascend.')
        : host.t('W/S 前后 · A/D 转向 · 空格上升 · Ctrl 下降；下橇后在附近安全地面落脚。', 'W/S move · A/D turn · Space up · Ctrl down. Dismount onto safe ground nearby.'));
      action.textContent = host.t('立即下橇', 'Dismount now');
    } else {
      message.textContent = host.t('圣诞老人留在地面散步，雪橇现在交给你驾驶。', 'Santa is taking a walk. The sleigh is yours to pilot.');
      action.textContent = host.t('乘坐雪橇', 'Board sleigh');
    }
    pad.hidden = !driving();
    action.disabled = !driving() && resetClock.pending && !canBoard();
    for (const { button, zh, en } of buttons) button.setAttribute('aria-label', host.t(zh, en));
  }
  const act = () => driving() ? dismount() : canBoard() ? board() : resetClock.pending ? false : summon();
  action.addEventListener('click', act, { signal: host.signal });
  const offKey = host.input.onKey('r', () => active && progress().complete && act());
  const offPicker = host.addPicker(ray => {
    if (!canBoard()) return null;
    bounds.min.set(rider.x - 1, rider.y - 0.3, rider.z - 1); bounds.max.set(rider.x + 1, rider.y + 1.4, rider.z + 1);
    if (!ray.intersectBox(bounds, hit)) return null;
    return { t: hit.distanceTo(ray.origin), onTap: board };
  });
  const clear = () => { held.clear(); motion = 0; if (driving()) pilot.stop(); };
  window.addEventListener('blur', clear, { signal: host.signal });
  document.addEventListener('visibilitychange', clear, { signal: host.signal });
  const offLang = host.events.on('lang', sync), timer = setInterval(sync, 300);
  function evacuate() {
    if (!driving()) return;
    emergency = true;
    if (!host.player.dismountVehicle()) host.player.teleport(layout.SPAWN.x, layout.SPAWN.z);
    emergency = false; held.clear();
    if (focus?.isConnected) focus.focus();
  }
  return {
    summon, board, dismount, returnHome: dismount,
    update(dt, clock) { if (active && actor?.visible) { if (!blocked()) gait?.update(dt, driving() ? motion : 0); lights?.update(dt, !!host.world.isNight?.(), clock); } },
    get summoned() { return summoned; },
    setActive(value) { if (!value) evacuate(); active = !!value && !disposed; if (actor) actor.visible = active && summoned; if (!active) { panel.hidden = true; corner.el.hidden = true; panelVisible = false; onPriority(false); } },
    reset() { evacuate(); resetClock.cancel(); summoned = false; introduced = false; introductionUntil = noticeUntil = 0; status = 'locked'; if (actor) actor.visible = false; pilot = null; dock = boarding = null; held.clear(); },
    getState() { return { ...progress(), summoned, riding: driving(), status, resetIn: resetClock.remaining(Date.now()), gait: gait?.getState() || null, rider: { ...rider }, summonRejected: { ...summonRejected }, dock: dock && { ...dock }, boarding: boarding && { ...boarding }, drawMeshes: mesh ? 1 : 0, instances: mesh?.count || 0, flight: pilot?.getState() || null, collision: { scanned: { ...scanned }, refreshing, obstruction: collision?.obstruction.type ? { ...collision.obstruction } : null } }; },
    dispose() { evacuate(); disposed = true; active = false; clearInterval(timer); offLang(); offKey(); offPicker(); overlay.remove(); corner.remove(); onPriority(false); actor?.removeFromParent(); mesh?.geometry.dispose(); mesh?.dispose?.(); },
  };
}
