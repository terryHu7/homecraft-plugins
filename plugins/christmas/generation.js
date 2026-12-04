import { normalizeAnchor } from './placement.js';
import { festivalModel, festivalBounds } from './festival-models.js';
import { createGenerationSpace, overlaps, segmentHits, STALL_SHORE_SETBACK } from './generation-space.js';
import { findResidentPath, RESIDENT_RADIUS } from './resident-path.js';
import { COCOA_STALL } from './cocoa-model.js';
import { CANDY_CANE_SPACING } from './dimensions.js';

export function legacyReservations(plan) {
  const boxes = [];
  for (const kind of ['trees', 'gifts', 'wreaths']) for (const anchor of plan[kind] || []) {
    const radius = (kind === 'trees' ? 2.5 : 0.7) * anchor.scale;
    boxes.push({ x0: anchor.x - radius, x1: anchor.x + radius, z0: anchor.z - radius, z1: anchor.z + radius, y0: anchor.y - (kind === 'wreaths' ? radius : 0), y1: anchor.y + (kind === 'trees' ? 6.4 * anchor.scale : 1.4 * anchor.scale) });
  }
  for (const { from, to } of plan.garlands || []) boxes.push({ x0: Math.min(from.x, to.x) - 0.2, x1: Math.max(from.x, to.x) + 0.2, z0: Math.min(from.z, to.z) - 0.2, z1: Math.max(from.z, to.z) + 0.2, y0: Math.min(from.y, to.y) - 0.8, y1: Math.max(from.y, to.y) + 0.2 });
  return boxes;
}

export function protectedAt(bounds, layout) {
  const near = (x, z, radius) => Math.hypot(x - Math.max(bounds.x0, Math.min(x, bounds.x1)), z - Math.max(bounds.z0, Math.min(z, bounds.z1))) < radius;
  for (const [point, radius] of [[layout.SPAWN, 3], [layout.PORTAL, 3], [layout.MAILBOX, 1.3]]) if (point && near(point.x, point.z, radius)) return true;
  if (layout.PORTAL) {
    const portal = layout.PORTAL, cosine = Math.cos(portal.yaw || 0), sine = Math.sin(portal.yaw || 0);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const x of [bounds.x0, bounds.x1]) for (const z of [bounds.z0, bounds.z1]) {
      const localX = (x - portal.x) * cosine - (z - portal.z) * sine;
      const localZ = (x - portal.x) * sine + (z - portal.z) * cosine;
      x0 = Math.min(x0, localX); x1 = Math.max(x1, localX); z0 = Math.min(z0, localZ); z1 = Math.max(z1, localZ);
    }
    if (x0 < 1.5 && x1 > -1.5 && z0 < 3 && z1 > 0) return true;
  }
  for (const station of layout.STATIONS || []) if (Array.isArray(station.at) && Math.abs((station.floor || 0) - bounds.y0) < 2.5 && near(...station.at, 2)) return true;
  for (const zone of layout.CHRISTMAS_PROTECTED || []) if (Number.isFinite(zone.y0) && Number.isFinite(zone.y1) && overlaps(bounds, zone)) return true;
  return false;
}

const WALK_RADIUS = 0.3;
const blocked = (point, solids) => solids.some(box => !box.disabled && overlaps({ x0: point.x - WALK_RADIUS, x1: point.x + WALK_RADIUS, z0: point.z - WALK_RADIUS, z1: point.z + WALK_RADIUS, y0: point.y + 0.04, y1: point.y + 2.2 }, box));

function* traverse(nodes, start, solids, diagnostics) {
  const found = new Set();
  if (!nodes[start] || blocked(nodes[start], solids)) return found;
  const queue = [start]; found.add(start);
  for (let head = 0; head < queue.length && head < 12288; head++) {
    const point = nodes[queue[head]];
    for (const next of point.edges) {
      if (found.has(next) || blocked(nodes[next], solids)) continue;
      if (solids.some(box => !box.disabled && segmentHits({ ...point, y: point.y + 0.04 }, { ...nodes[next], y: nodes[next].y + 0.04 }, box, WALK_RADIUS, 2.16))) continue;
      found.add(next); queue.push(next);
    }
    diagnostics.expanded++;
    if ((head + 1) % 256 === 0) yield;
  }
  diagnostics.maxSearch = Math.max(diagnostics.maxSearch, queue.length);
  return found;
}

function nearest(nodes, found, x, z, y, limit = 1.5, accept = () => true) {
  let best = null, distance = limit;
  for (const index of found) {
    const node = nodes[index], delta = Math.hypot(node.x - x, node.z - z);
    if (Math.abs(node.y - y) <= 0.15 && delta < distance && accept(node)) { distance = delta; best = index; }
  }
  return best;
}

function* stallCandidates(pockets, context, space, solids, detail, reject) {
  const candidates = [], spawn = context.layout.SPAWN, model = festivalModel('cocoaStall', detail);
  for (const point of pockets) {
    yield;
    const yaw = Math.round(Math.atan2(spawn.x - point.x, spawn.z - point.z) / (Math.PI / 2)) * Math.PI / 2;
    const anchor = { x: point.x, y: point.y, z: point.z, scale: 1, yaw }, envelope = festivalBounds(model, anchor);
    if (!space.inland(envelope, STALL_SHORE_SETBACK)) { reject('near-island-edge'); continue; }
    let openRadius = 1.8;
    for (const radius of [2.5, 3.5, 5, 6.5, 8]) {
      const bounds = { x0: point.x - radius, x1: point.x + radius, y0: point.y, y1: envelope.y1, z0: point.z - radius, z1: point.z + radius };
      if (protectedAt(bounds, context.layout) || space.issue(bounds) || solids.some(box => overlaps(box, bounds))) break;
      openRadius = radius;
    }
    if (openRadius >= COCOA_STALL.clearing) candidates.push({ ...anchor, openRadius });
    else reject('insufficient-stall-clearing');
  }
  const distanceScore = point => Math.abs(Math.hypot(point.x - spawn.x, point.z - spawn.z) - 28);
  return candidates.sort((first, second) => second.openRadius - first.openRadius || distanceScore(first) - distanceScore(second) || first.x - second.x || first.z - second.z).slice(0, 128);
}

export function* planFestival(context, options, detail, legacy) {
  const space = createGenerationSpace(context), entries = [], solids = legacyReservations(legacy), serviceAreas = [];
  const result = { status: 'ready', entries, clearings: [], rejected: {}, notices: ['Decorations are distributed across verified reachable outdoor clearings; road shapes are not inferred.'], scanned: 0, expanded: 0, maxSearch: 0 };
  const reject = reason => { result.rejected[reason] = (result.rejected[reason] || 0) + 1; };
  if (!['snowmen', 'huntGifts', 'candyCanes', 'cocoaStall', 'wishMailbox'].some(kind => options[kind].enabled && options[kind].count)) return result;
  const spawn = context.layout.SPAWN;
  if (!space.supported || !spawn || !Number.isFinite(spawn.x) || !Number.isFinite(spawn.z)) { result.status = 'skipped'; reject('unsupported-ground'); return result; }
  const middle = 48;
  const width = 2 * middle + 1, nodes = new Array(width * width);
  for (let row = 0; row < width; row++) for (let column = 0; column < width; column++) {
    const x = spawn.x + column - middle, z = spawn.z + row - middle, index = column + row * width;
    if (space.stand(x, z, WALK_RADIUS)) nodes[index] = { x, y: space.floor(x, z), z, index, edges: [], boundary: column === 0 || row === 0 || column === width - 1 || row === width - 1 };
    if ((index + 1) % 64 === 0) yield;
  }
  for (let index = 0; index < nodes.length; index++) {
    const point = nodes[index];
    if (point) for (const next of [index + 1, index + width]) {
      const end = nodes[next];
      if (!end || Math.hypot(point.x - end.x, point.z - end.z) > 1.01 || Math.abs(point.y - end.y) > 0.6) continue;
      let clear = true;
      for (const fraction of [0.25, 0.5, 0.75]) if (!space.stand(point.x + (end.x - point.x) * fraction, point.z + (end.z - point.z) * fraction, WALK_RADIUS)) { clear = false; break; }
      if (clear) { point.edges.push(next); end.edges.push(index); }
    }
    if ((index + 1) % 64 === 0) yield;
  }
  const start = middle + middle * width;
  const baseline = yield* traverse(nodes, start, solids, result);
  if (!baseline.size) { result.status = 'skipped'; reject('unreachable-spawn'); return result; }
  const openGround = [...baseline].map(index => nodes[index]).filter(point => {
    const distance = Math.hypot(point.x - spawn.x, point.z - spawn.z);
    return distance >= 9 && distance <= 44;
  });
  const pockets = [];
  for (let sample = 0; sample < Math.min(320, openGround.length); sample++) {
    const point = openGround[Math.floor(sample * openGround.length / Math.min(320, openGround.length))];
    const bounds = { x0: point.x - 1.8, x1: point.x + 1.8, z0: point.z - 1.8, z1: point.z + 1.8, y0: point.y, y1: point.y + 2.6 };
    if (!protectedAt(bounds, context.layout) && !space.issue(bounds) && !solids.some(box => overlaps(box, bounds))) pockets.push(point);
    if (sample % 16 === 0) yield;
  }
  while (result.clearings.length < 4) {
    let best = null, bestScore = -Infinity;
    for (const point of pockets) {
      let separation = Infinity;
      for (const clearing of result.clearings) separation = Math.min(separation, Math.hypot(point.x - clearing.x, point.z - clearing.z));
      if (separation < 14) continue;
      const distance = Math.hypot(point.x - spawn.x, point.z - spawn.z);
      const score = result.clearings.length ? separation - Math.abs(distance - 28) * 0.12 : -Math.abs(distance - 28);
      if (score > bestScore) { best = point; bestScore = score; }
    }
    if (!best) break;
    result.clearings.push({ id: `clearing-${result.clearings.length + 1}`, x: best.x, y: best.y, z: best.z, radius: 6 });
  }
  if (!result.clearings.length && options.placement === 'auto') result.notices.push('No large outdoor clearing; checking smaller reachable spaces per model.');
  const targets = [...baseline].filter(index => nodes[index].boundary);
  for (const station of context.layout.STATIONS || []) {
    if (!Array.isArray(station.at)) continue;
    const index = nearest(nodes, baseline, ...station.at, station.floor || 0);
    if (index !== null) targets.push(index);
  }
  for (const point of [context.layout.PORTAL, context.layout.MAILBOX]) if (point) {
    const index = nearest(nodes, baseline, point.x, point.z, space.floor(point.x, point.z), 4);
    if (index !== null) targets.push(index);
  }
  for (const kind of ['cocoaStall', 'wishMailbox', 'huntGifts', 'snowmen', 'candyCanes']) {
    const feature = options[kind], limit = Math.min(feature.count, detail === 'low' ? { candyCanes: 4, snowmen: 1, huntGifts: 5, cocoaStall: 1, wishMailbox: 1 }[kind] : { candyCanes: 8, snowmen: 2, huntGifts: 5, cocoaStall: 1, wishMailbox: 1 }[kind]);
    if (!feature.enabled || !limit) continue;
    const explicit = options.placements[kind];
    const candidates = explicit.slice();
    const hunt = kind === 'huntGifts', extent = middle - 0.6;
    if (!explicit.length && options.placement === 'auto' && kind === 'cocoaStall') {
      candidates.push(...yield* stallCandidates(pockets, context, space, solids, detail, reject));
    } else if (!explicit.length && options.placement === 'auto') {
      const ordered = result.clearings.slice().sort((first, second) => entries.filter(entry => entry.clearing === first.id).length - entries.filter(entry => entry.clearing === second.id).length);
      for (let sample = 0; sample < 16; sample++) for (const clearing of ordered) {
        const radius = sample === 0 ? 0 : 2.8 + (sample % 3) * 1.6, angle = sample * Math.PI * 0.7639;
        const x = clearing.x + Math.sin(angle) * radius, z = clearing.z + Math.cos(angle) * radius;
        candidates.push({ x, z, yaw: Math.atan2(spawn.x - x, spawn.z - z) });
      }
      const remaining = 128 - candidates.length;
      for (let sample = 0; sample < Math.min(remaining, openGround.length); sample++) {
        const point = openGround[Math.floor(sample * openGround.length / Math.min(remaining, openGround.length))];
        candidates.push({ x: point.x, z: point.z, yaw: Math.atan2(spawn.x - point.x, spawn.z - point.z) });
      }
    }
    const sameKindSpacing = kind === 'candyCanes' ? CANDY_CANE_SPACING : hunt && !explicit.length ? 10 : 4;
    let count = 0;
    for (const value of candidates.slice(0, 128)) {
      yield;
      if (count >= limit) break;
      result.scanned++;
      const anchor = normalizeAnchor(value);
      if (!anchor) { reject('invalid-anchor'); continue; }
      if (anchor.y === undefined) anchor.y = space.floor(anchor.x, anchor.z);
      const bounds = festivalBounds(festivalModel(kind, detail), anchor);
      let issue = protectedAt(bounds, context.layout) ? 'protected-area' : space.issue(bounds);
      if (!issue && kind === 'cocoaStall' && !space.inland(bounds, STALL_SHORE_SETBACK)) issue = 'near-island-edge';
      if (!issue && (bounds.x0 < spawn.x - extent || bounds.x1 > spawn.x + extent || bounds.z0 < spawn.z - extent || bounds.z1 > spawn.z + extent)) issue = 'outside-local-map';
      const padded = { ...bounds, x0: bounds.x0 - 0.3, x1: bounds.x1 + 0.3, z0: bounds.z0 - 0.3, z1: bounds.z1 + 0.3 };
      if (!issue && [...solids, ...serviceAreas].some(box => overlaps(padded, box))) issue = 'overlap';
      if (!issue && entries.some(entry => Math.hypot(anchor.x - entry.x, anchor.z - entry.z) < (entry.kind === kind ? sameKindSpacing : 4))) issue = 'spacing';
      if (issue) { reject(issue); continue; }
      const reachable = yield* traverse(nodes, start, [...solids, bounds], result);
      if (targets.some(index => !reachable.has(index))) { reject('blocks-corridor'); continue; }
      const interactive = kind === 'cocoaStall' || kind === 'wishMailbox';
      const front = interactive ? (kind === 'cocoaStall' ? COCOA_STALL.front : 0.95) * anchor.scale : 0;
      const serviceContext = kind === 'cocoaStall' ? { ...context, boxes: [...(context.boxes || []), ...solids, bounds] } : null;
      const serviceSpace = serviceContext ? createGenerationSpace(serviceContext) : null;
      const standIndex = nearest(nodes, reachable, anchor.x + Math.sin(anchor.yaw) * front, anchor.z + Math.cos(anchor.yaw) * front, anchor.y, interactive ? 1.1 : kind === 'huntGifts' ? 2.000001 : 3.2,
        node => !serviceSpace || serviceSpace.stand(node.x, node.z, RESIDENT_RADIUS));
      if (standIndex === null) { reject('unreachable'); continue; }
      const stand = nodes[standIndex];
      if (!space.clear({ x: stand.x, y: stand.y + 1.62, z: stand.z }, { x: anchor.x, y: anchor.y + 0.4, z: anchor.z }, solids)) { reject('no-visible-interaction'); continue; }
      if (interactive && Math.hypot(stand.x - anchor.x, stand.z - anchor.z) > interactionReach({ kind, scale: anchor.scale })) { reject('unreachable'); continue; }
      let service = null, serviceIndex = null, serviceArea = null;
      if (kind === 'cocoaStall') {
        const rear = COCOA_STALL.rear * anchor.scale;
        serviceIndex = nearest(nodes, reachable, anchor.x - Math.sin(anchor.yaw) * rear, anchor.z - Math.cos(anchor.yaw) * rear, anchor.y, 1.4,
          node => serviceSpace.stand(node.x, node.z, RESIDENT_RADIUS) && !!findResidentPath(serviceContext, stand, node, serviceSpace));
        if (serviceIndex === null) { reject('unreachable-service'); continue; }
        const point = nodes[serviceIndex];
        service = { x: point.x, y: point.y, z: point.z };
        serviceArea = { x0: point.x - 0.9, x1: point.x + 0.9, y0: point.y, y1: point.y + 2.2, z0: point.z - 0.9, z1: point.z + 0.9 };
      }
      const id = `christmas:${kind === 'huntGifts' ? 'hunt' : kind}:${entries.length}`;
      let clearing = null, clearingDistance = Infinity;
      for (const pocket of result.clearings) {
        const distance = Math.hypot(anchor.x - pocket.x, anchor.z - pocket.z);
        if (distance < clearingDistance) { clearing = pocket.id; clearingDistance = distance; }
      }
      const entry = { ...anchor, kind, id, clearing, bounds, stand: { x: stand.x, y: stand.y, z: stand.z } };
      if (kind === 'cocoaStall' && value.openRadius !== undefined) entry.openRadius = value.openRadius;
      if (service) { entry.service = service; serviceAreas.push(serviceArea); targets.push(serviceIndex); }
      entries.push(entry); solids.push(bounds); targets.push(standIndex); count++;
    }
  }
  return result;
}

export const HUNT_REACH = 2.5;

export function interactionReach(entry) {
  return entry.kind === 'cocoaStall' ? Math.max(HUNT_REACH, COCOA_STALL.front * entry.scale + 1.1) : HUNT_REACH;
}

export function canOpenHunt(entry, player, space, solids = []) {
  if (entry.claimed || !space.supported || Math.abs(player.y - entry.y) > 0.25 || Math.hypot(player.x - entry.x, player.z - entry.z) > interactionReach(entry)) return false;
  if (!space.stand(player.x, player.z, 0.3) || Math.abs(space.floor(player.x, player.z) - player.y) > 0.25) return false;
  return space.clear({ x: player.x, y: player.y + 1.62, z: player.z }, { x: entry.x, y: entry.y + 0.4, z: entry.z }, solids.filter(box => box !== entry.bounds));
}
