import * as THREE from 'three';
import * as layout from '@world/layout.js';
import { BoxBatch } from '@engine/world/blocks.js';
import { collectFlightBoxes } from './flight.js';
import { createGenerationSpace, STALL_SHORE_SETBACK } from './generation-space.js';
import { planFestival, legacyReservations, canOpenHunt, interactionReach } from './generation.js';
import { drawFestival } from './festival-models.js';
import { festivalContext } from './generation-context.js';
import { createFestivalCard } from './festival-card.js';
import { huntProgress } from './ride-state.js';
import { createHuntRewards } from './hunt-rewards.js';
import { assignLanternColors } from './lantern-colors.js';
import { createGiftGreeting } from './gift-greeting.js';

export function createFestival(host, root, options, detail, legacy, onBuilt, onReward = () => {}) {
  let active = false, disposed = false, job = null, timer = null, iterator = null;
  let warming = false;
  let result = { status: 'planning', entries: [], rejected: {}, notices: [], scanned: 0, expanded: 0, maxSearch: 0 };
  let nearby = null, lastMessage = '', messageUntil = 0;
  let deliveryVisible = false;
  let rewardVisible = false;
  let promptSpace = null, refreshSpaceAt = 0;
  let planningMs = 0;
  let rewards = createHuntRewards([]);
  const slots = new Map(), point = new THREE.Vector3(), hidden = new Float32Array(16);
  const baseline = legacyReservations(legacy);
  const card = createFestivalCard(host);
  const greeting = createGiftGreeting(host);
  const interactive = entry => ['huntGifts', 'cocoaStall', 'wishMailbox'].includes(entry.kind);
  const panel = document.createElement('section');
  panel.className = 'christmas-hunt christmas-ui'; panel.hidden = true; panel.setAttribute('aria-live', 'polite');
  const title = document.createElement('strong'), message = document.createElement('p'), button = document.createElement('button');
  button.type = 'button'; button.className = 'mc-button get'; button.dataset.christmasHunt = '';
  panel.append(title, message, button);
  host.ui.addStyle(`
    .christmas-hunt { position:fixed; z-index:30; left:50%; transform:translateX(-50%); bottom:max(112px,calc(env(safe-area-inset-bottom) + 100px)); width:min(340px,calc(100vw - 32px)); box-sizing:border-box; padding:12px; border:4px solid transparent; border-image:var(--mc-frame) 4 fill / 4px; color:var(--ink); font:14px/1.45 var(--text); pointer-events:auto; }
    .christmas-hunt[hidden] { display:none; } .christmas-hunt p { margin:6px 0 10px; } .christmas-hunt button { min-height:44px; cursor:pointer; }
    .christmas-hunt button:focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
    body:has(.christmas-hunt:not([hidden])) .christmas-delivery:has(div[hidden]) { display:none; }
  `);
  const overlay = host.ui.addOverlay(panel, { pauseWorld: false, blockShortcuts: false, close: () => { panel.hidden = true; messageUntil = 0; nearby = null; } });
  const offLang = host.events.on('lang', () => sync());

  function context(center, ignore) {
    const player = host.player;
    return { layout, grid: host.world.grid, nav: host.nav, obstacles: host.world.obstacles, boxes: collectFlightBoxes(host, root, center || { x: player.pos.x, y: player.y, z: player.pos.z }, { outdoor: true, includeGlass: true, excludeRoot: true, ignore }) };
  }
  function available(entry, preview = false) {
    if (!active || disposed || !root.visible || entry.claimed || host.rig?.introActive) return false;
    const player = { x: host.player.pos.x, y: host.player.y, z: host.player.pos.z };
    if (Math.hypot(player.x - entry.x, player.z - entry.z) > interactionReach(entry) || Math.abs(player.y - entry.y) > 0.25) return false;
    if (preview && (!promptSpace || Date.now() >= refreshSpaceAt)) {
      promptSpace = createGenerationSpace(context()); refreshSpaceAt = Date.now() + 1200;
    }
    const space = preview ? promptSpace : createGenerationSpace(context());
    return canOpenHunt(entry, player, space, [...baseline, ...result.entries.map(item => item.bounds)]);
  }
  function showGift(entry, show) {
    entry.claimed = !show; entry.bounds.disabled = !show;
    for (const slot of slots.get(entry.id) || []) {
      slot.mesh.instanceMatrix.array.set(show ? slot.original : hidden, slot.index * 16);
      slot.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  function claim(id) {
    const entry = result.entries.find(item => item.id === id && interactive(item));
    if (!entry || deliveryVisible || greeting.getState().open || !available(entry)) return false;
    if (entry.kind !== 'huntGifts') { panel.hidden = true; card.open(entry.kind); return true; }
    showGift(entry, false);
    const reward = rewards.claim(entry.id);
    if (reward) onReward(reward, entry);
    const gifts = result.entries.filter(item => item.kind === 'huntGifts');
    messageUntil = 0; nearby = null;
    greeting.open({ index: gifts.indexOf(entry), reward, opened: gifts.filter(item => item.claimed).length, total: gifts.length });
    sync(); return true;
  }
  button.addEventListener('click', () => nearby && claim(nearby.id), { signal: host.signal });
  const offPicker = host.addPicker(ray => {
    if (!active || disposed || !root.visible) return null;
    let best = null;
    for (const entry of result.entries) {
      if (!interactive(entry) || entry.claimed || Math.hypot(host.player.pos.x - entry.x, host.player.pos.z - entry.z) > interactionReach(entry)) continue;
      const bounds = entry.bounds;
      const box = new THREE.Box3(new THREE.Vector3(bounds.x0, bounds.y0, bounds.z0), new THREE.Vector3(bounds.x1, bounds.y1, bounds.z1));
      if (!ray.intersectBox(box, point)) continue;
      const distance = point.distanceTo(ray.origin);
      if (!best || distance < best.t) best = { t: distance, onTap: () => claim(entry.id) };
    }
    return best;
  });

  function sync() {
    if (!active || disposed || !root.visible || host.rig?.introActive || deliveryVisible || rewardVisible || card.getState().open || greeting.getState().open) { panel.hidden = true; return; }
    nearby = null;
    let nearest = Infinity;
    for (const entry of result.entries) {
      if (!interactive(entry) || entry.claimed) continue;
      const distance = Math.hypot(host.player.pos.x - entry.x, host.player.pos.z - entry.z);
      if (distance <= nearest && available(entry, true)) { nearby = entry; nearest = distance; }
    }
    const gifts = result.entries.filter(entry => entry.kind === 'huntGifts');
    const count = gifts.filter(entry => entry.claimed).length;
    panel.dataset.kind = nearby?.kind || 'huntGifts';
    title.textContent = host.t(`圣诞寻宝 · ${count} / ${gifts.length}`, `Christmas hunt · ${count} / ${gifts.length}`);
    message.textContent = nearby ? host.t('找到一个圣诞礼物！主动拆开，收下一份祝福。', 'A Christmas present! Open it to discover a warm wish.') : lastMessage;
    button.textContent = host.t('拆开寻宝礼物', 'Open treasure present'); button.hidden = !nearby;
    if (nearby?.kind === 'cocoaStall') {
      title.textContent = host.t('圣诞热可可摊', 'Christmas cocoa stall');
      message.textContent = host.t('热可可、饼干，还有一份暖暖的祝福。', 'Warm cocoa, cookies, and a Christmas wish.');
      button.textContent = host.t('收下一句祝福', 'Read a warm wish');
    } else if (nearby?.kind === 'wishMailbox') {
      title.textContent = host.t('圣诞许愿信箱', 'Christmas wish mailbox');
      message.textContent = host.t('写一个只属于当前页面的小愿望。', 'Leave a little wish on this page only.');
      button.textContent = host.t('写下愿望', 'Write a wish');
    }
    panel.hidden = !nearby && Date.now() >= messageUntil;
  }

  function commit(value) {
    result = value;
    if (disposed || !active) return;
    const finalSpace = createGenerationSpace(festivalContext(host, root, layout));
    result.entries = result.entries.filter(entry => {
      if (!finalSpace.issue(entry.bounds) && (entry.kind !== 'cocoaStall' || finalSpace.inland(entry.bounds, STALL_SHORE_SETBACK))) return true;
      result.rejected['changed-before-commit'] = (result.rejected['changed-before-commit'] || 0) + 1;
      return false;
    });
    const gifts = result.entries.filter(entry => entry.kind === 'huntGifts');
    if (gifts.length > 0 && gifts.length < 4) {
      result.entries = result.entries.filter(entry => entry.kind !== 'huntGifts');
      result.rejected['insufficient-safe-gifts'] = gifts.length;
      result.notices.push('The hunt needs four safe gift sites; provide at least four verified huntGifts anchors.');
    } else if (gifts.length > 4 && Math.random() < 0.5) {
      result.entries = result.entries.filter(entry => entry !== gifts[gifts.length - 1]);
    }
    assignLanternColors(result.entries);
    rewards = createHuntRewards(result.entries.filter(entry => entry.kind === 'huntGifts').map(entry => entry.id));
    result.planningMs = planningMs;
    const batch = new BoxBatch(host.world.tiles.layer);
    drawFestival(batch, result.entries, detail);
    const meshes = result.entries.length ? batch.build(host.world.materials) : [];
    root.userData.festivalSolids = result.entries.map(entry => entry.bounds);
    root.userData.festivalEntries = result.entries;
    root.userData.festivalClearings = result.clearings;
    root.userData.festivalRevision = (root.userData.festivalRevision || 0) + 1;
    for (const mesh of meshes) {
      mesh.castShadow = false; mesh.name = 'christmas:festival';
      for (const [index, tag] of (mesh.userData.tags || []).entries()) if (tag?.startsWith('christmas:hunt:')) {
        if (!slots.has(tag)) slots.set(tag, []);
        slots.get(tag).push({ mesh, index, original: mesh.instanceMatrix.array.slice(index * 16, index * 16 + 16) });
      }
      root.add(mesh);
    }
    onBuilt(meshes);
    sync();
  }
  function step() {
    job = null;
    if (!active || disposed || warming) return;
    try {
      if (!iterator) {
        const source = festivalContext(host, root, layout);
        iterator = planFestival(source, options, detail, legacy);
      }
      const started = performance.now();
      const next = iterator.next();
      planningMs += performance.now() - started;
      if (next.done) { commit(next.value); return; }
      job = setTimeout(step, 0);
    } catch (error) {
      result.status = 'skipped'; result.rejected['unknown-collision'] = 1;
      console.warn('Christmas expansion skipped:', error);
    }
  }
  timer = setInterval(sync, 300);
  return {
    claim,
    progress() { return huntProgress(result.entries); },
    setRewardVisible(value) { rewardVisible = !!value; if (value) panel.hidden = true; },
    get promptVisible() { return !panel.hidden || card.getState().open || greeting.getState().open; },
    setDeliveryVisible(value) { deliveryVisible = value; if (value) panel.hidden = true; },
    warmup(value) {
      warming = !!value;
      if (result.status !== 'planning' || disposed) return;
      clearTimeout(job); job = null;
      iterator?.return(); iterator = null;
      if (!warming && active) job = setTimeout(step, 0);
    },
    setActive(value) {
      active = !!value && !disposed;
      if (!active) { clearTimeout(job); job = null; nearby = null; promptSpace = null; panel.hidden = true; card.close(); greeting.close(); }
      else if (!warming && result.status === 'planning' && job === null) job = setTimeout(step, 0);
      else sync();
    },
    reset() { for (const entry of result.entries) if (entry.kind === 'huntGifts') showGift(entry, true); rewards.reset(); messageUntil = 0; nearby = null; panel.hidden = true; card.reset(); greeting.close(); },
    getState() { return { ...result, hunt: huntProgress(result.entries), rewards: rewards.getState(), card: card.getState(), greeting: greeting.getState(), entries: result.entries.map(entry => ({ ...entry, bounds: { ...entry.bounds }, stand: { ...entry.stand }, claimed: !!entry.claimed })) }; },
    dispose() { disposed = true; active = false; clearTimeout(job); clearInterval(timer); iterator?.return(); offPicker(); offLang(); overlay.remove(); card.dispose(); greeting.dispose(); slots.clear(); root.userData.festivalSolids = []; },
  };
}
