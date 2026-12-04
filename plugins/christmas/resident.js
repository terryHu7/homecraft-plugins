import * as THREE from 'three';
import * as layout from '@world/layout.js';
import { BoxBatch } from '@engine/world/blocks.js';
import { drawSanta, SANTA_HIP, SANTA_SHOULDER, RESIDENT_HEIGHT } from './santa-model.js';
import { findResidentPath, RESIDENT_RADIUS } from './resident-path.js';
import { collectFlightBoxes } from './flight.js';
import { createFlightSpace } from './flight-path.js';
import { createGenerationSpace } from './generation-space.js';
import { legacyReservations } from './generation.js';
import { isStallCustomer } from './resident-service.js';

export function createSantaResident(host, root, detail, legacy, ready) {
  let active = false, disposed = false, actor = null, mesh = null, collision = null;
  let route = [], cursor = 0, nextPlan = 0, clock = 0, status = 'waiting-for-safe-ground';
  const bindings = [], position = { x: 0, y: 0, z: 0 }, next = { x: 0, y: 0, z: 0 }, from = { x: 0, y: 0, z: 0 };
  const matrix = new THREE.Matrix4(), rotation = new THREE.Matrix4(), translation = new THREE.Matrix4();
  const directions = [[4, 0], [3, 3], [0, 4], [-3, 3], [-4, 0], [-3, -3], [0, -4], [3, -3], [2, 0], [0, 2], [-2, 0], [0, -2]];
  let choice = 0, posed = false;
  let roaming = false, home = null;
  let stall = null, customer = false, serviceRequested = false, customerUntil = 0;
  const night = () => !!host.world.isNight?.();

  function build() {
    actor = new THREE.Group(); actor.name = 'christmas:resident';
    const batch = new BoxBatch(host.world.tiles.layer);
    drawSanta(batch, detail, false, false);
    mesh = batch.build(host.world.materials)[0];
    mesh.castShadow = false; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (const [index, tag] of mesh.userData.tags.entries()) if (tag?.startsWith('santa:leg:') || tag?.startsWith('santa:arm:')) {
      const local = new THREE.Matrix4(); mesh.getMatrixAt(index, local);
      bindings.push({ index, local, sign: Number(tag.split(':')[2]), pivot: tag.startsWith('santa:leg:') ? SANTA_HIP : SANTA_SHOULDER, arm: tag.startsWith('santa:arm:') });
    }
    actor.add(mesh); root.add(actor);
  }

  function allowed(x, z) {
    if (Math.hypot(x - host.player.pos.x, z - host.player.pos.z) < 1.5) return false;
    for (const point of [layout.PORTAL, layout.MAILBOX]) if (point && Math.hypot(x - point.x, z - point.z) < 3) return false;
    return !(layout.STATIONS || []).some(station => station.at && Math.hypot(x - station.at[0], z - station.at[1]) < 1.5);
  }

  function plan() {
    if (disposed || !active || (night() && !roaming) || host.rig?.introActive || !ready() || Date.now() < nextPlan) return;
    nextPlan = Date.now() + 4000;
    stall = roaming ? null : (root.userData.festivalEntries || []).find(entry => entry.kind === 'cocoaStall' && entry.service) || null;
    const anchor = home || stall?.service || layout.SPAWN;
    const center = actor ? position : anchor;
    if (!Number.isFinite(center.x) || !Number.isFinite(center.z)) return;
    const boxes = collectFlightBoxes(host, root, center, { includeGlass: true, excludeRoot: true });
    boxes.push(...legacyReservations(legacy), ...(root.userData.festivalSolids || []));
    const context = { layout, grid: host.world.grid, nav: host.nav, boxes, obstacles: host.world.obstacles };
    const space = createGenerationSpace(context);
    if (!space.supported) { status = 'unsupported-ground'; return; }
    collision = createFlightSpace({ grid: host.world.grid, boxes, ground: host.world.ground, viewBlock: host.world.viewBlock });
    if (!actor && stall && space.stand(stall.service.x, stall.service.z, RESIDENT_RADIUS)) {
      Object.assign(position, stall.service); build();
      actor.position.set(position.x, position.y, position.z); actor.rotation.y = stall.yaw; status = 'idle';
    }
    if (!actor) {
      const starts = [center, ...(root.userData.festivalEntries || []).map(entry => entry.stand)];
      for (const start of starts) {
        if (Math.hypot(start.x - center.x, start.z - center.z) > 14 || !space.stand(start.x, start.z, RESIDENT_RADIUS)) continue;
        for (const [stepX, stepZ] of directions) {
          const target = { x: start.x + stepX, z: start.z + stepZ };
          if (!allowed(target.x, target.z) || Math.hypot(target.x - center.x, target.z - center.z) > 14) continue;
          const path = findResidentPath(context, start, target, space);
          if (!path) continue;
          Object.assign(position, path.at(-1)); build();
          actor.position.set(position.x, position.y, position.z); status = 'idle'; break;
        }
        if (actor) break;
      }
      if (!actor) return;
    }
    if (!space.stand(position.x, position.z, RESIDENT_RADIUS)) { route = []; status = 'ground-changed'; actor.visible = false; return; }
    if (stall && serviceRequested) {
      nextPlan = Date.now() + 1000;
      if (Math.hypot(position.x - stall.service.x, position.z - stall.service.z) < 0.08) {
        route.length = 0; cursor = 0; status = 'serving'; actor.visible = true; return;
      }
      if (cursor < route.length) return;
      const path = findResidentPath(context, position, stall.service, space);
      if (path) { route = path; cursor = 1; status = 'returning-to-stall'; actor.visible = true; }
      else status = 'waiting-for-customer-path';
      return;
    }
    if (cursor < route.length) return;
    for (let offset = 0; offset < 4; offset++) {
      const [stepX, stepZ] = directions[choice++ % directions.length], target = { x: position.x + stepX, z: position.z + stepZ };
      if (Math.hypot(target.x - anchor.x, target.z - anchor.z) > (stall ? 5 : 14) || !allowed(target.x, target.z)) continue;
      const path = findResidentPath(context, position, target, space);
      if (!path || path.length < 2) continue;
      if (stall && !findResidentPath(context, target, stall.service, space)) continue;
      route = path; cursor = 1; status = 'walking'; actor.visible = true; return;
    }
    status = 'idle'; actor.visible = true;
  }

  const timer = setInterval(plan, 150);
  return {
    setActive(value) {
      active = !!value && !disposed;
      if (actor) actor.visible = active && (roaming || !night());
      customer = false; serviceRequested = false; customerUntil = 0; route.length = 0; cursor = 0;
      if (active) nextPlan = 0;
    },
    setRoaming(anchor) {
      roaming = !!anchor; home = anchor ? { x: anchor.x, y: anchor.y, z: anchor.z } : null;
      stall = null; customer = false; serviceRequested = false; customerUntil = 0;
      route = []; cursor = 0; nextPlan = 0;
      if (!home && actor) { actor.removeFromParent(); mesh.geometry.dispose(); mesh.dispose?.(); actor = null; mesh = null; bindings.length = 0; }
      if (actor && home) { Object.assign(position, home); actor.position.set(position.x, position.y, position.z); }
      plan();
    },
    update(seconds) {
      if (!actor || !active || disposed) return;
      if (night() && !roaming) { actor.visible = false; status = 'night-identity'; nextPlan = 0; return; }
      customer = !roaming && isStallCustomer(stall, host.player);
      if (customer) customerUntil = Date.now() + 2000;
      const requested = !!stall && Date.now() < customerUntil;
      if (requested !== serviceRequested) {
        serviceRequested = requested; route.length = 0; cursor = 0; nextPlan = 0;
        status = requested ? 'returning-to-stall' : 'idle';
      }
      actor.visible = status !== 'ground-changed';
      if (!actor.visible) return;
      const delta = Math.min(0.1, Math.max(0, seconds)), target = route[cursor];
      let moving = false;
      if (target && collision) {
        const distance = Math.hypot(target.x - position.x, target.z - position.z), fraction = distance ? Math.min(1, delta * (serviceRequested ? 2.4 : 1.05) / distance) : 1;
        next.x = position.x + (target.x - position.x) * fraction; next.z = position.z + (target.z - position.z) * fraction;
        next.y = host.nav.heightAt(next.x, next.z);
        from.x = position.x; from.y = position.y + 0.25; from.z = position.z;
        let safe = host.nav.canStand(next.x, next.z) && Math.abs(next.y - position.y) <= 0.15 && Math.hypot(next.x - host.player.pos.x, next.z - host.player.pos.z) >= 1.25;
        for (let sideX = -1; sideX <= 1 && safe; sideX += 2) for (let sideZ = -1; sideZ <= 1 && safe; sideZ += 2) safe = host.nav.canStand(next.x + sideX * RESIDENT_RADIUS, next.z + sideZ * RESIDENT_RADIUS) && !!host.world.grid.get(Math.floor(next.x + sideX * RESIDENT_RADIUS), Math.floor(next.y - 0.05), Math.floor(next.z + sideZ * RESIDENT_RADIUS));
        next.y += 0.25;
        if (safe && collision.clear(from, next, RESIDENT_RADIUS, RESIDENT_HEIGHT - 0.25)) {
          const yaw = Math.atan2(next.x - position.x, next.z - position.z), turn = Math.atan2(Math.sin(yaw - actor.rotation.y), Math.cos(yaw - actor.rotation.y));
          actor.rotation.y += Math.max(-delta * 2.5, Math.min(delta * 2.5, turn));
          position.x = next.x; position.y = next.y - 0.25; position.z = next.z;
          actor.position.set(position.x, position.y, position.z); moving = true; status = serviceRequested ? 'returning-to-stall' : 'walking';
          if (fraction === 1 && ++cursor >= route.length) status = serviceRequested ? 'serving' : 'idle';
        } else { route.length = 0; cursor = 0; status = 'waiting-for-clear-path'; nextPlan = Math.min(nextPlan, Date.now() + 500); }
      }
      if (status === 'serving') {
        const yaw = Math.atan2(host.player.pos.x - position.x, host.player.pos.z - position.z);
        const turn = Math.atan2(Math.sin(yaw - actor.rotation.y), Math.cos(yaw - actor.rotation.y));
        actor.rotation.y += Math.max(-delta * 5, Math.min(delta * 5, turn));
      }
      if (!moving && posed) return;
      clock += delta;
      for (const binding of bindings) {
        const angle = moving ? Math.sin(clock * 6) * 0.38 * binding.sign * (binding.arm ? -0.7 : 1) : 0;
        matrix.makeTranslation(0, binding.pivot, 0).multiply(rotation.makeRotationX(angle)).multiply(translation.makeTranslation(0, -binding.pivot, 0)).multiply(binding.local);
        mesh.setMatrixAt(binding.index, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true; posed = !moving;
    },
    getState() { return { visible: !!actor?.visible && active && (roaming || !night()), roaming, status, stall: stall?.id || null, customer, service: stall ? { ...stall.service } : null, drawMeshes: mesh ? 1 : 0, instances: mesh?.count || 0, position: actor ? { ...position } : null }; },
    dispose() { disposed = true; active = false; clearInterval(timer); actor?.removeFromParent(); mesh?.geometry.dispose(); mesh?.dispose?.(); bindings.length = 0; route = []; },
  };
}
