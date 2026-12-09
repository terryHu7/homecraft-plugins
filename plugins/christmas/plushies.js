import * as THREE from 'three';
import * as layout from '@world/layout.js';
import { BoxBatch } from '@engine/world/blocks.js';
import { drawPlush } from './plush-models.js';
import { REWARD_NAMES } from './hunt-rewards.js';
import { festivalContext } from './generation-context.js';
import { createGenerationSpace } from './generation-space.js';
import { PLUSH_HOLD, createPlushHold, adjustPlushHold, findPlushDrop } from './plush-placement.js';

const kinds = ['reindeer', 'santa', 'tree'];

export function createPlushies(host, root, busy = () => false) {
  const character = host.characters?.player;
  const hand = character?.getAnchor('hand.left.grip'), body = character?.getAnchor('body');
  const supported = character?.profile === 'homecraft:humanoid-v1' && !!hand && !!body && character.hasPose('arm.left');
  const items = kinds.map(kind => ({ kind, origin: null, position: null, slots: [] }));
  let active = false, held = null, near = null, mesh = null;
  let hold = createPlushHold(), poseLease = null, handLease = null;
  const poseValues = { x: 0, z: 0 };
  let space = null, refreshAt = 0;
  let dirty = true;
  let cameraRelease = null;
  const photoState = () => host.photo?.getState() || { open: false, capturing: false };
  const releaseView = () => { cameraRelease?.(); cameraRelease = null; };
  const bodyMatrix = new THREE.Matrix4(), handMatrix = new THREE.Matrix4(), inverse = new THREE.Matrix4();
  const matrix = new THREE.Matrix4(), transform = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const palm = new THREE.Vector3(), up = new THREE.Vector3(), box = new THREE.Box3(), hit = new THREE.Vector3();
  const size = new THREE.Vector3().setScalar(PLUSH_HOLD.scale);
  const panel = document.createElement('section'), pickup = document.createElement('button');
  panel.className = 'christmas-plush-prompt christmas-ui'; panel.hidden = true;
  pickup.className = 'mc-button'; pickup.type = 'button'; pickup.dataset.christmasPickup = ''; panel.append(pickup);
  host.ui.addStyle(`.christmas-plush-prompt { position:fixed; z-index:30; bottom:max(112px,calc(env(safe-area-inset-bottom) + 100px)); left:50%; transform:translateX(-50%); width:max-content; max-width:calc(100vw - 32px); padding:7px; box-sizing:border-box; pointer-events:auto; } .christmas-plush-prompt[hidden] { display:none; } .christmas-plush-prompt button { min-height:44px; white-space:normal; }`);
  const overlay = host.ui.addOverlay(panel, { pauseWorld: false, blockShortcuts: false, close: () => { panel.hidden = true; } });
  const controls = document.createElement('section'), title = document.createElement('h3'), moves = document.createElement('div'), turns = document.createElement('div'), notice = document.createElement('p');
  controls.className = 'christmas-plush-controls christmas-ui'; controls.hidden = true;
  moves.className = 'christmas-plush-moves'; turns.className = 'christmas-plush-turns';
  notice.setAttribute('role', 'status');
  const labels = [];
  for (const [id, zh, en, glyph] of [['up', '举高玩偶', 'Raise plush', '↑'], ['left', '向画面左侧调整玩偶', 'Move plush left in view', '←'], ['down', '放低玩偶', 'Lower plush', '↓'], ['right', '向画面右侧调整玩偶', 'Move plush right in view', '→'], ['turn-left', '向左转身', 'Turn left', '↶'], ['turn-right', '向右转身', 'Turn right', '↷'], ['drop', '放下', 'Put down', null]]) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'mc-button'; button.dataset.christmasPlushControl = id;
    if (id === 'drop') button.dataset.christmasPlushReturn = '';
    button.addEventListener('click', () => { if (id === 'drop') release(); else steer(id); button.blur(); }, { signal: host.signal });
    (['up', 'left', 'down', 'right'].includes(id) ? moves : turns).append(button);
    labels.push({ button, zh, en, glyph });
  }
  const frame = document.createElement('button'); frame.type = 'button'; frame.className = 'mc-button christmas-plush-frame'; frame.dataset.christmasPlushFrame = '';
  frame.addEventListener('click', () => {
    if (!active || !held || blocked() || !photoState().open) return;
    const player = host.player, heading = player.heading;
    releaseView();
    cameraRelease = host.photo.acquireCamera({ position: [player.pos.x + Math.sin(heading) * 2.8, player.y + 1.65, player.pos.z + Math.cos(heading) * 2.8], look: [player.pos.x, player.y + 1.06, player.pos.z] });
  }, { signal: host.signal });
  controls.append(title, moves, turns, frame, notice);
  host.ui.addStyle(`
    .christmas-plush-controls { position:fixed; left:max(12px,env(safe-area-inset-left)); bottom:max(112px,calc(env(safe-area-inset-bottom) + 100px)); z-index:32; width:164px; padding:8px; box-sizing:border-box; pointer-events:auto; }
    .christmas-plush-controls[hidden] { display:none; } .christmas-plush-controls > div { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; }
    .christmas-plush-controls:not([data-photo-open="true"]) :is(h3,.christmas-plush-moves,[data-christmas-plush-control="turn-left"],[data-christmas-plush-control="turn-right"]) { display:none; }
    .christmas-plush-controls:not([data-photo-open="true"]) .christmas-plush-turns { grid-template-columns:1fr; margin-top:0; }
    .christmas-plush-controls h3 { margin:0 0 6px; color:#fff4df; font:600 12px/1.4 var(--text); text-align:center; }
    .christmas-plush-controls .mc-button { min-width:44px; min-height:44px; padding:4px; font-size:16px; touch-action:manipulation; }
    .christmas-plush-moves [data-christmas-plush-control="up"] { grid-column:2; } .christmas-plush-moves [data-christmas-plush-control="left"] { grid-column:1; }
    .christmas-plush-turns { margin-top:6px; } .christmas-plush-turns [data-christmas-plush-control="drop"] { font-size:12px; }
    .christmas-plush-controls .christmas-plush-frame { display:none; width:100%; margin-top:6px; font-size:12px; } .christmas-plush-controls[data-photo-open="true"] .christmas-plush-frame { display:block; }
    .christmas-plush-controls p { margin:6px 0 0; color:#fff4df; font:12px/1.4 var(--text); } .christmas-plush-controls p:empty { display:none; }
    .christmas-plush-controls[data-photo-open="true"] { z-index:91; bottom:max(152px,calc(env(safe-area-inset-bottom) + 140px)); max-height:calc(100dvh - 232px); overflow-y:auto; }
  `);
  const controlOverlay = host.ui.addOverlay(controls, { pauseWorld: false, blockShortcuts: false, isOpen: () => false });
  const blocked = () => document.hidden || !!document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden])');
  function steer(direction) {
    const player = host.player;
    if (!active || !held || !photoState().open || blocked() || player.mode !== 'ground' || player.vehicle || player.resting || host.rig?.introActive) return false;
    notice.textContent = '';
    if (direction === 'turn-left' || direction === 'turn-right') {
      const heading = player.heading + (direction === 'turn-left' ? Math.PI / 12 : -Math.PI / 12);
      const changed = player.teleport(player.pos.x, player.pos.z, { look: [player.pos.x + Math.sin(heading), player.pos.z + Math.cos(heading)] });
      update(); return changed;
    }
    if (!body.readMatrix(bodyMatrix)) return false;
    const basis = bodyMatrix.elements, camera = host.stage.camera.matrixWorld.elements;
    const screenRight = basis[0] * camera[0] + basis[1] * camera[1] + basis[2] * camera[2] < 0 ? -1 : 1;
    if (!adjustPlushHold(hold, direction, screenRight)) return false;
    update(); return true;
  }
  function acquireHold() {
    if (!supported) return false;
    if (!poseLease) poseLease = character.acquirePose('arm.left');
    if (!poseLease) return false;
    if (!handLease) handLease = character.wearables.equip({ id: 'christmas:plush', slots: ['hand.left'] });
    return true;
  }
  function restorePose() { poseLease?.reset(); }
  function releaseHold() {
    poseLease?.release(); handLease?.release(); poseLease = null; handLease = null;
  }
  function release() {
    if (!active || !held || blocked() || host.player.mode !== 'ground' || host.player.vehicle) return false;
    const player = host.player;
    space = createGenerationSpace(festivalContext(host, root, layout)); refreshAt = Date.now() + 1200;
    const position = findPlushDrop(space, { x: player.pos.x, y: player.y, z: player.pos.z, heading: player.heading }, root.userData.festivalSolids || [], items.filter(item => item !== held && item.position).map(item => item.position));
    if (!position) { notice.textContent = host.t('附近没有安全落点，请移到空地再放下。', 'Move to clear ground before putting the plush down.'); return false; }
    releaseView();
    held.position = position; held = null; near = null; dirty = true; releaseHold(); update(); sync(); return true;
  }
  function available(item, fresh = false) {
    if (!active || !supported || !item.position || item === held || host.player.mode !== 'ground' || host.player.vehicle || host.rig?.introActive || blocked()) return false;
    const player = host.player, origin = item.position;
    if (Math.hypot(player.pos.x - origin.x, player.pos.z - origin.z) > 2.5 || Math.abs(player.y - origin.y) > 0.25) return false;
    if (fresh || !space || Date.now() >= refreshAt) { space = createGenerationSpace(festivalContext(host, root, layout)); refreshAt = Date.now() + 1200; }
    return space.stand(player.pos.x, player.pos.z, 0.3) && space.clear({ x: player.pos.x, y: player.y + 1.5, z: player.pos.z }, { x: origin.x, y: origin.y + 0.3, z: origin.z }, root.userData.festivalSolids || []);
  }
  function take(kind) {
    const item = items.find(item => item.kind === kind);
    if (!item || !available(item, true) || !acquireHold()) return false;
    if (held) held.position = { ...item.position };
    else hold = createPlushHold();
    restorePose(); held = item; near = null; notice.textContent = ''; panel.hidden = true; update(); sync(); return true;
  }
  pickup.addEventListener('click', () => near && take(near.kind), { signal: host.signal });
  function build() {
    if (mesh) return;
    const batch = new BoxBatch(host.world.tiles.layer);
    for (const kind of kinds) drawPlush(batch, kind);
    mesh = batch.build(host.world.materials)[0]; mesh.name = 'christmas:plushies'; mesh.castShadow = false; mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (const [index, tag] of mesh.userData.tags.entries()) {
      const item = items.find(item => tag === `christmas:plush:${item.kind}`);
      if (item) { const local = new THREE.Matrix4(); mesh.getMatrixAt(index, local); item.slots.push({ index, local }); }
    }
    root.add(mesh);
  }
  function update() {
    if (!mesh) return;
    mesh.visible = active;
    if (!active || (!held && !dirty)) return;
    let holding = held && handLease?.active && poseLease?.active && hand.isVisible() && !host.player.swimming;
    if (holding) {
      poseValues.x = hold.pitch; poseValues.z = hold.roll;
      holding = poseLease.apply(poseValues) && hand.readMatrix(handMatrix) && body.readMatrix(bodyMatrix);
      if (holding) {
        palm.setFromMatrixPosition(handMatrix);
        up.setFromMatrixColumn(bodyMatrix, 1).multiplyScalar(PLUSH_HOLD.lift); palm.add(up);
      }
    }
    if (!holding) restorePose();
    root.updateWorldMatrix(true, false); inverse.copy(root.matrixWorld).invert();
    for (const item of items) {
      if (!item.position || (item === held && !holding)) transform.copy(hidden);
      else if (item === held) transform.copy(bodyMatrix).scale(size).setPosition(palm);
      else transform.makeRotationY(item.position.yaw).scale(size).setPosition(item.position.x, item.position.y, item.position.z);
      transform.premultiply(inverse);
      for (const slot of item.slots) mesh.setMatrixAt(slot.index, matrix.multiplyMatrices(transform, slot.local));
    }
    mesh.instanceMatrix.needsUpdate = true;
    dirty = false;
  }
  function sync() {
    if (active && held && !poseLease) acquireHold();
    const photo = photoState();
    controls.dataset.photoOpen = String(photo.open);
    title.textContent = host.t('玩偶位置微调', 'Adjust plush position');
    frame.textContent = host.t('人物 + 玩偶合影', 'Frame with plush');
    controls.hidden = photo.capturing || !active || !held || host.player.mode !== 'ground' || !!host.player.vehicle || !!host.rig?.introActive || blocked();
    for (const label of labels) { label.button.textContent = label.glyph || host.t(label.zh, label.en); label.button.setAttribute('aria-label', host.t(label.zh, label.en)); label.button.title = host.t(label.zh, label.en); }
    near = active && !held && !busy() ? items.find(item => available(item)) : null;
    panel.hidden = !near || photo.open || photo.capturing;
    if (near) pickup.textContent = host.t(`${held ? '换拿' : '拿起'}${REWARD_NAMES[near.kind][0]} · 拍照`, `${held ? 'Switch to' : 'Pick up'} ${REWARD_NAMES[near.kind][1]}`);
  }
  const offPicker = host.addPicker(ray => {
    for (const item of items) {
      if (!available(item)) continue;
      const origin = item.position;
      box.min.set(origin.x - 0.23, origin.y, origin.z - 0.23); box.max.set(origin.x + 0.23, origin.y + 0.48, origin.z + 0.23);
      if (ray.intersectBox(box, hit)) return { t: hit.distanceTo(ray.origin), onTap: () => take(item.kind) };
    }
    return null;
  });
  const timer = setInterval(sync, 300), offLang = host.events.on('lang', sync);
  const offPhoto = host.photo ? ['open', 'close', 'captureStart', 'captureEnd', 'dispose'].map(event => host.photo.on(event, sync)) : [];
  return {
    take, release, update, steer,
    spawn(kind, entry) {
      const item = items.find(item => item.kind === kind);
      if (!item || item.origin) return false;
      item.origin = { x: entry.x, y: entry.y, z: entry.z, yaw: entry.yaw || 0, gift: entry.id };
      item.position = { ...item.origin };
      dirty = true;
      build(); update(); return true;
    },
    setActive(value) { active = !!value; dirty = true; if (!active) { releaseView(); releaseHold(); } else if (held) acquireHold(); update(); sync(); },
    reset() { releaseView(); held = null; dirty = true; for (const item of items) { item.origin = null; item.position = null; } releaseHold(); update(); sync(); },
    getState: () => ({ supported, held: held?.kind || null, hold: held ? { ...hold } : null, items: items.filter(item => item.origin).map(item => ({ kind: item.kind, origin: { ...item.origin }, position: item === held ? { x: palm.x, y: palm.y, z: palm.z, yaw: host.player.heading } : { ...item.position }, held: held === item })), drawMeshes: mesh ? 1 : 0, instances: mesh?.count || 0 }),
    dispose() { active = false; releaseView(); releaseHold(); clearInterval(timer); offLang(); for (const off of offPhoto) off(); offPicker(); overlay.remove(); controlOverlay.remove(); mesh?.removeFromParent(); mesh?.geometry.dispose(); mesh?.dispose?.(); },
  };
}
