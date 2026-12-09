import * as THREE from 'three';
import { findFlightPath, createFlightSpace, createFlightMotion, FLIGHT_RADIUS, FLIGHT_HEIGHT } from './flight-path.js';
import { createPursuitTracker, createApproachRecovery, santaWithinReach, SANTA_CRUISE_SPEED, SANTA_MAX_SPEED, SANTA_STOP_MAX_DISTANCE } from './pursuit.js';

export function collectFlightBoxes(host, root, center, settings = {}) {
  const boxes = [], local = new THREE.Box3(), bounds = new THREE.Box3(), matrix = new THREE.Matrix4();
  const minimum = new THREE.Vector3(center.x - 48, settings.minY ?? center.y - 4, center.z - 48);
  const maximum = new THREE.Vector3(center.x + 48, settings.outdoor ? Infinity : center.y + 12, center.z + 48);
  const region = new THREE.Box3(minimum, maximum);
  host.stage.scene.updateMatrixWorld(true);
  function append(treeId) {
    if (!bounds.isEmpty() && bounds.intersectsBox(region)) boxes.push({ x0: bounds.min.x, y0: bounds.min.y, z0: bounds.min.z, x1: bounds.max.x, y1: bounds.max.y, z1: bounds.max.z, ...(treeId && { treeId }) });
  }
  function visit(node) {
    if (!node.visible || settings.ignore?.has(node) || (settings.excludeRoot && node === root)) return;
    if (!settings.excludeRoot && node.userData.festivalSolids) {
      if (!node.visible) return;
      for (const box of node.userData.festivalSolids) boxes.push(box);
    }
    if (node === host.avatar?.root || node.userData.christmasFlightObstacle === false || node.name.startsWith('christmas:')) return;
    const geometry = node.geometry;
    if (node.isMesh && !node.isSkinnedMesh && geometry?.attributes.position && !geometry.attributes.tileLayer) {
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      const solid = materials.some(material => material && !(material.side === THREE.BackSide && !material.depthWrite) && (geometry.type === 'BoxGeometry' || (!material.transparent && material.depthWrite) || (settings.includeGlass && material.transparent && material.blending === THREE.NormalBlending && material.opacity > 0)));
      if (solid) {
        local.setFromBufferAttribute(geometry.attributes.position);
        if (node.isInstancedMesh) {
          const owners = settings.treeOwners?.get(node);
          for (let index = 0; index < node.count; index++) {
            node.getMatrixAt(index, matrix); matrix.premultiply(node.matrixWorld);
            bounds.copy(local).applyMatrix4(matrix); append(owners?.get(index));
          }
        } else { bounds.copy(local).applyMatrix4(node.matrixWorld); append(); }
      }
    }
    for (const child of node.children) visit(child);
  }
  visit(host.stage.scene);
  return boxes;
}

export function createSantaFlight(host, root, options) {
  const motion = createFlightMotion();
  const tracking = createPursuitTracker();
  const recovery = createApproachRecovery(options.magicFallback === true);
  const obstacleFreeSpace = { clear: () => true };
  const forward = new THREE.Vector3(), projected = new THREE.Vector3();
  const eye = new THREE.Vector3(), center = new THREE.Vector3();
  let space = null, destination = null, status = 'waiting', reason = 'finding-clear-route';
  let plannedX = Infinity, plannedY = Infinity, plannedZ = Infinity, plannedYaw = Infinity;
  let plannedPhase = null, lastPlan = -Infinity, route = [], diagnostics = {};
  let clock = 0, lastScan = -Infinity, dock = null, replans = 0, scans = 0;
  let spaceRevision = -1;
  let escort = false, escortFrames = 0;
  const escortTarget = { x: 0, y: 0, z: 0 };
  function dockTarget() {
    escortTarget.x = host.player.pos.x + dock.x; escortTarget.y = host.player.y + dock.y; escortTarget.z = host.player.pos.z + dock.z;
    return escortTarget;
  }
  let cameraX = Infinity, cameraY = Infinity, cameraZ = Infinity, cameraPitch = Infinity;
  const point = { x: 0, y: 0, z: 0 };
  const parcelOrigin = { x: 0, y: 0, z: 0 };
  const parcelTarget = { x: 0, y: 0, z: 0 };

  function rememberPlan(player, camera, pitch, yaw) {
    plannedX = player.pos.x; plannedY = player.y; plannedZ = player.pos.z;
    plannedYaw = yaw; cameraX = camera.position.x - player.pos.x; cameraY = camera.position.y - player.y; cameraZ = camera.position.z - player.pos.z; cameraPitch = pitch;
  }

  function parcelClear(position) {
    const player = host.player, reach = host.rig?.firstPerson ? 1.6 : 1;
    parcelOrigin.x = position.x; parcelOrigin.y = position.y + 0.7; parcelOrigin.z = position.z;
    parcelTarget.x = player.pos.x + Math.sin(player.heading) * reach; parcelTarget.y = player.y + 0.85; parcelTarget.z = player.pos.z + Math.cos(player.heading) * reach;
    return space.clear(parcelOrigin, parcelTarget, 0.28, 0.55);
  }

  function ready() {
    if (!motion.initialized || motion.blocked || !dock || plannedPhase === 'departing') return false;
    if (!santaWithinReach(host.player, motion.position)) return false;
    if (recovery.fallback) return true;
    if (!space || spaceRevision !== (root.userData.festivalRevision || 0)) return false;
    eye.set(host.player.pos.x, host.player.y + 1.62, host.player.pos.z);
    center.set(motion.position.x, motion.position.y + 0.7, motion.position.z);
    return space.clear(motion.position, motion.position) && space.clear(eye, center, 0.04, 0.04) && parcelClear(motion.position);
  }

  function visible(position, full = true, sight = true) {
    const camera = host.stage.camera;
    center.set(position.x, position.y + FLIGHT_HEIGHT * 0.5, position.z);
    projected.copy(center).project(camera);
    if (projected.z < -1 || projected.z > 1 || Math.abs(projected.x) > 0.84 || projected.y < -0.4 || projected.y > 0.84) return false;
    if (full) {
      for (let sideX = -1; sideX <= 1; sideX += 2) for (let sideZ = -1; sideZ <= 1; sideZ += 2) for (let sideY = 0; sideY <= 1; sideY++) {
        projected.set(position.x + sideX * FLIGHT_RADIUS, position.y + sideY * FLIGHT_HEIGHT, position.z + sideZ * FLIGHT_RADIUS).project(camera);
        if (projected.z < -1 || projected.z > 1 || Math.abs(projected.x) > 0.94 || projected.y < -0.5 || projected.y > 0.94) return false;
      }
    }
    if (!sight) return true;
    eye.set(host.player.pos.x, host.player.y + 1.62, host.player.pos.z);
    return space.clear(eye, center, 0.04, 0.04) && space.clear(camera.position, center, 0.04, 0.04);
  }

  function candidates(magic = false) {
    const player = host.player, found = [];
    const yaw = Math.atan2(forward.x, forward.z);
    for (const radius of [2, 3, 4, SANTA_STOP_MAX_DISTANCE]) for (const angle of [0, -0.21, 0.21, -0.42, 0.42, -0.84, 0.84, -1.2, 1.2]) for (const height of [1.4, 2.1, 2.8, 3.5, 4.2]) {
      const candidate = { x: player.pos.x + tracking.leadX + Math.sin(yaw + angle) * radius, y: player.y + height, z: player.pos.z + tracking.leadZ + Math.cos(yaw + angle) * radius };
      if (!magic && !space.clear(candidate, candidate)) continue;
      diagnostics.clear++;
      if (!visible(candidate, false, false)) continue;
      diagnostics.framed++;
      if (!magic && (!visible(candidate, false) || !parcelClear(candidate))) continue;
      diagnostics.visible++;
      projected.set(candidate.x, candidate.y + FLIGHT_HEIGHT / 2, candidate.z).project(host.stage.camera);
      candidate.score = Math.abs(projected.x) * 4 + Math.abs(projected.y - 0.2) * 2 + height * 0.08 + radius * 0.45;
      if (dock) candidate.score += 0.12 * Math.hypot(candidate.x - player.pos.x - tracking.leadX - dock.x, candidate.z - player.pos.z - tracking.leadZ - dock.z);
      found.push(candidate);
    }
    return found.sort((first, second) => first.score - second.score);
  }

  function planMagic(phase, turned) {
    const player = host.player;
    let target;
    if (phase === 'departing') target = { x: motion.position.x + Math.sin(motion.yaw) * 16, y: motion.position.y + 0.5, z: motion.position.z + Math.cos(motion.yaw) * 16 };
    else {
      target = dock && !turned ? { x: player.pos.x + dock.x + tracking.leadX, y: player.y + dock.y, z: player.pos.z + dock.z + tracking.leadZ } : null;
      if (!target || !visible(target, false, false)) target = candidates(true)[0] || { x: player.pos.x + forward.x * 5, y: player.y + 2.1, z: player.pos.z + forward.z * 5 };
      dock = { x: target.x - player.pos.x - tracking.leadX, y: target.y - player.y, z: target.z - player.pos.z - tracking.leadZ };
    }
    const start = motion.initialized ? { ...motion.position } : { x: target.x + forward.x * 12, y: target.y, z: target.z + forward.z * 12 };
    destination = target; route = [start, target];
    motion.setPath(route, obstacleFreeSpace, 4, Math.min(SANTA_MAX_SPEED, Math.max(SANTA_CRUISE_SPEED, tracking.speed + 3)));
    if (phase === 'departing') status = 'departing'; else status = 'magic-enroute';
    reason = 'three-failed-approaches'; replans++;
  }

  function plan(phase) {
    if (phase !== 'approaching' && phase !== 'offering' && phase !== 'departing') return;
    const player = host.player, camera = host.stage.camera;
    camera.updateMatrixWorld(true); camera.getWorldDirection(forward);
    const pitch = forward.y;
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(Math.sin(player.heading), 0, Math.cos(player.heading));
    forward.normalize();
    const yaw = Math.atan2(forward.x, forward.z), now = clock * 1000;
    const moved = Math.hypot(player.pos.x - plannedX, player.pos.z - plannedZ) > 0.35 || Math.abs(player.y - plannedY) > 0.3;
    const turned = Math.abs(Math.atan2(Math.sin(yaw - plannedYaw), Math.cos(yaw - plannedYaw))) > 0.4
      || Math.hypot(camera.position.x - player.pos.x - cameraX, camera.position.y - player.y - cameraY, camera.position.z - player.pos.z - cameraZ) > 0.8 || Math.abs(pitch - cameraPitch) > 0.12;
    const changed = spaceRevision !== (root.userData.festivalRevision || 0);
    if (!changed && phase === plannedPhase && now - lastPlan < 240) return;
    if (!changed && phase === 'departing' && plannedPhase === phase && !motion.blocked) return;
    lastPlan = now; plannedPhase = phase;
    if (turned || tracking.teleported || phase === 'departing') escort = false;
    if (recovery.fallback) {
      if (!escort || !visible(dockTarget(), false, false)) { escort = false; planMagic(phase, turned); }
      rememberPlan(player, camera, pitch, yaw);
      return;
    }
    if (!space || changed || tracking.teleported || now - lastScan >= 1200) {
      const boxes = collectFlightBoxes(host, root, { x: player.pos.x, y: player.y, z: player.pos.z }, { includeGlass: true });
      diagnostics = { boxes: boxes.length, clear: 0, framed: 0, visible: 0 };
      space = createFlightSpace({ grid: host.world.grid, boxes, ground: host.world.ground, viewBlock: host.world.viewBlock });
      motion.setSpace(space); lastScan = now; scans++;
      tracking.teleported = false;
      spaceRevision = root.userData.festivalRevision || 0;
    }
    if (phase !== 'departing' && ready()) {
      motion.hold(); escort = false;
      dock.x = motion.position.x - player.pos.x; dock.y = motion.position.y - player.y; dock.z = motion.position.z - player.pos.z;
      destination = motion.position; status = 'arrived'; reason = null;
      rememberPlan(player, camera, pitch, yaw);
      return;
    }
    const minY = player.y + 1.2, maxY = player.y + 4.5;
    if (escort && !motion.blocked && visible(dockTarget(), false) && space.clear(motion.position, escortTarget) && parcelClear(escortTarget)) { rememberPlan(player, camera, pitch, yaw); return; }
    const lostEscort = escort;
    escort = false;
    if (phase !== 'departing' && motion.initialized && (Math.hypot(motion.position.x - player.pos.x, motion.position.z - player.pos.z) > 48 || Math.abs(motion.position.y - player.y) > 16)) motion.reset();
    if (phase === 'departing') {
      if (!motion.initialized) return;
      for (const angle of [0, 0.8, -0.8, 1.6, -1.6, Math.PI]) {
        point.x = motion.position.x + Math.sin(motion.yaw + angle) * 16;
        point.y = Math.min(maxY, motion.position.y + 0.5); point.z = motion.position.z + Math.cos(motion.yaw + angle) * 16;
        const path = findFlightPath(motion.position, point, space, minY, maxY);
        if (path) { route = path; motion.setPath(path, space, 5, SANTA_CRUISE_SPEED); rememberPlan(player, camera, pitch, yaw); status = 'departing'; reason = null; return; }
      }
      motion.blocked = true; status = 'departing'; reason = 'holding-for-clear-exit'; return;
    }
    if (!lostEscort && !changed && motion.initialized && !moved && !turned && !motion.blocked && destination && visible(destination, false) && space.clear(motion.position, motion.position)) return;
    const stable = dock && !turned ? [{ x: player.pos.x + dock.x + tracking.leadX, y: player.y + dock.y, z: player.pos.z + dock.z + tracking.leadZ }] : [];
    let available = 0;
    for (let pass = 0; pass < 2; pass++) for (const target of (pass === 0 ? stable : candidates()).slice(0, 12)) {
      if (!space.clear(target, target) || !visible(target, false)) continue;
      available++;
      const pursuitSpeed = Math.min(SANTA_MAX_SPEED, Math.max(SANTA_CRUISE_SPEED, tracking.speed + 3));
      if (motion.initialized) {
        const path = findFlightPath(motion.position, target, space, minY, maxY);
        if (path) {
          if (!parcelClear(target)) continue;
          recovery.succeed();
          dock = { x: target.x - player.pos.x - tracking.leadX, y: target.y - player.y, z: target.z - player.pos.z - tracking.leadZ };
          destination = target; route = path; motion.setPath(path, space, Math.min(options.approach, 8), pursuitSpeed); rememberPlan(player, camera, pitch, yaw); replans++; status = 'enroute'; reason = null; return;
        }
      } else {
        for (const side of [-1, 1, 0]) {
          const start = { x: target.x + forward.x * 7 + forward.z * side * 12, y: target.y, z: target.z + forward.z * 7 - forward.x * side * 12 };
          const path = findFlightPath(start, target, space, minY, maxY);
          if (path) {
            if (!parcelClear(target)) continue;
            recovery.succeed();
            dock = { x: target.x - player.pos.x - tracking.leadX, y: target.y - player.y, z: target.z - player.pos.z - tracking.leadZ };
            destination = target; route = path; motion.setPath(path, space, options.approach, pursuitSpeed); motion.yaw = Math.atan2(path[1].x - start.x, path[1].z - start.z); rememberPlan(player, camera, pitch, yaw); replans++; status = 'enroute'; reason = null; return;
          }
        }
      }
    }
    motion.blocked = true; status = 'waiting'; reason = available ? 'route-obstructed' : 'no-visible-clear-airspace';
    if (recovery.fail(clock)) planMagic(phase, turned);
  }

  return {
    position: motion.position,
    plan,
    deliveryClear(target) {
      if (recovery.fallback) return motion.initialized && !motion.blocked;
      if (!space || !motion.initialized || motion.blocked) return false;
      parcelOrigin.x = motion.position.x; parcelOrigin.y = motion.position.y + 0.7; parcelOrigin.z = motion.position.z;
      eye.set(host.player.pos.x, host.player.y + 1.62, host.player.pos.z);
      return space.clear(parcelOrigin, target, 0.28, 0.55) && space.clear(eye, target, 0.04, 0.04);
    },
    get yaw() { return motion.yaw; },
    get fallback() { return recovery.fallback; },
    get waiting() { return status === 'waiting'; },
    get visible() { return motion.initialized && Math.hypot(motion.position.x - host.player.pos.x, motion.position.z - host.player.pos.z) <= 48 && (recovery.fallback || space?.clear(motion.position, motion.position)); },
    get ready() { return ready(); },
    update(seconds) {
      clock += Math.min(0.25, Math.max(0, seconds));
      tracking.sample(host.player.pos.x, host.player.y, host.player.pos.z, seconds);
      if (!recovery.fallback && spaceRevision !== (root.userData.festivalRevision || 0)) { escort = false; motion.blocked = true; return; }
      if (ready()) {
        motion.hold(); escort = false;
      } else if (!tracking.teleported && plannedPhase !== 'departing' && dock && motion.initialized && !motion.blocked) {
        const target = dockTarget(), gap = Math.hypot(target.x - motion.position.x, target.y - motion.position.y, target.z - motion.position.z);
        if (!escort && gap <= 2.5 && (recovery.fallback || space.clear(motion.position, target) && visible(target, false))) escort = true;
        if (escort && gap > 5) { escort = false; motion.blocked = true; }
      } else escort = false;
      if (escort) { if (motion.follow(seconds, escortTarget, tracking)) escortFrames++; else escort = false; }
      else motion.update(seconds);
      if (motion.blocked) { if (status !== 'departing') status = 'waiting'; if (!reason) reason = 'route-obstructed'; }
      else if (this.ready && status !== 'departing') status = tracking.speed > 0.3 ? 'following' : 'arrived';
    },
    reset() { motion.reset(); tracking.reset(); recovery.reset(); escort = false; escortFrames = 0; destination = null; dock = null; space = null; route = []; plannedPhase = null; plannedX = Infinity; lastPlan = -Infinity; lastScan = -Infinity; status = 'waiting'; reason = 'finding-clear-route'; },
    getState() { return { status, reason, ready: this.ready, fallback: recovery.fallback, failedAttempts: recovery.failedAttempts, waypoints: route.map(({ x, y, z }) => ({ x, y, z })), radius: FLIGHT_RADIUS, height: FLIGHT_HEIGHT, diagnostics: { ...diagnostics, replans, scans, escortFrames, playerSpeed: tracking.speed, maxSpeed: SANTA_MAX_SPEED } }; },
  };
}
