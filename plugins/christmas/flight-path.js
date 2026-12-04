export const FLIGHT_RADIUS = 3.6;
export const FLIGHT_HEIGHT = 2.65;
export const SLEIGH_SCALE = 0.8;
export const SLEIGH_CENTER = 1.4;

function intersects(from, to, x0, y0, z0, x1, y1, z1) {
  let near = 0, far = 1;
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  if (dx === 0) { if (from.x < x0 || from.x > x1) return false; }
  else { const first = (x0 - from.x) / dx, second = (x1 - from.x) / dx; near = Math.max(near, Math.min(first, second)); far = Math.min(far, Math.max(first, second)); }
  if (dy === 0) { if (from.y < y0 || from.y > y1) return false; }
  else { const first = (y0 - from.y) / dy, second = (y1 - from.y) / dy; near = Math.max(near, Math.min(first, second)); far = Math.min(far, Math.max(first, second)); }
  if (dz === 0) { if (from.z < z0 || from.z > z1) return false; }
  else { const first = (z0 - from.z) / dz, second = (z1 - from.z) / dz; near = Math.max(near, Math.min(first, second)); far = Math.min(far, Math.max(first, second)); }
  return near <= far;
}

function leaving(from, to, x0, y0, z0, x1, y1, z1) {
  if (from.x < x0 || from.x > x1 || from.y < y0 || from.y > y1 || from.z < z0 || from.z > z1) return false;
  const depth = Math.min(from.x - x0, x1 - from.x, from.y - y0, y1 - from.y, from.z - z0, z1 - from.z) + 1e-7;
  return (from.x - x0 <= depth && to.x < from.x - 1e-7) || (x1 - from.x <= depth && to.x > from.x + 1e-7)
    || (from.y - y0 <= depth && to.y < from.y - 1e-7) || (y1 - from.y <= depth && to.y > from.y + 1e-7)
    || (from.z - z0 <= depth && to.z < from.z - 1e-7) || (z1 - from.z <= depth && to.z > from.z + 1e-7);
}

export function createFlightSpace({ grid, boxes = [], ground = null, viewBlock = null }) {
  const origin = { x: 0, y: 0, z: 0 }, direction = { x: 0, y: 0, z: 0 };
  const obstruction = { type: null, x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0 };
  function obstructs(from, to, x0, y0, z0, x1, y1, z1, escape) {
    return intersects(from, to, x0, y0, z0, x1, y1, z1) && !(escape && leaving(from, to, x0, y0, z0, x1, y1, z1));
  }
  function reject(type, x0, y0, z0, x1, y1, z1) {
    obstruction.type = type;
    obstruction.x0 = x0; obstruction.y0 = y0; obstruction.z0 = z0;
    obstruction.x1 = x1; obstruction.y1 = y1; obstruction.z1 = z1;
    return false;
  }
  return {
    obstruction,
    clear(from, to, radius = FLIGHT_RADIUS, height = FLIGHT_HEIGHT, escape = false) {
      obstruction.type = null;
      const x0 = Math.floor(Math.min(from.x, to.x) - radius), x1 = Math.floor(Math.max(from.x, to.x) + radius);
      const y0 = Math.floor(Math.min(from.y, to.y) - 0.2), y1 = Math.floor(Math.max(from.y, to.y) + height);
      const z0 = Math.floor(Math.min(from.z, to.z) - radius), z1 = Math.floor(Math.max(from.z, to.z) + radius);
      if (grid?.get) for (let worldZ = z0; worldZ <= z1; worldZ++) for (let level = y0; level <= y1; level++) for (let worldX = x0; worldX <= x1; worldX++) {
        if (grid.get(worldX, level, worldZ) && obstructs(from, to, worldX - radius, level - height, worldZ - radius, worldX + 1 + radius, level + 1.2, worldZ + 1 + radius, escape)) return reject('voxel', worldX, level, worldZ, worldX + 1, level + 1, worldZ + 1);
      }
      for (const box of boxes) {
        if (box.disabled) continue;
        if (box.x1 < x0 || box.x0 > x1 + 1 || box.y1 < y0 || box.y0 > y1 + 1 || box.z1 < z0 || box.z0 > z1 + 1) continue;
        if (obstructs(from, to, box.x0 - radius, box.y0 - height, box.z0 - radius, box.x1 + radius, box.y1 + 0.2, box.z1 + radius, escape)) return reject('scene', box.x0, box.y0, box.z0, box.x1, box.y1, box.z1);
      }
      if (!ground?.collides && !viewBlock) return true;
      const distance = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
      const steps = Math.max(1, Math.ceil(distance / 0.5));
      for (let sideX = -1; sideX <= 1; sideX++) for (let sideZ = -1; sideZ <= 1; sideZ++) {
        for (let band = 0; band <= 2; band++) {
          origin.x = from.x + sideX * radius; origin.y = from.y + height * band / 2; origin.z = from.z + sideZ * radius;
          if (distance > 0 && viewBlock) {
            direction.x = (to.x - from.x) / distance; direction.y = (to.y - from.y) / distance; direction.z = (to.z - from.z) / distance;
            if (viewBlock(origin, direction, distance) < distance) return reject('view', origin.x, origin.y, origin.z, to.x, to.y, to.z);
          }
          if (ground?.collides) for (let step = 0; step <= steps; step++) {
            const fraction = step / steps;
            if (ground.collides(origin.x + (to.x - from.x) * fraction, origin.y + (to.y - from.y) * fraction, origin.z + (to.z - from.z) * fraction)) return reject('terrain', origin.x, origin.y, origin.z, to.x, to.y, to.z);
          }
        }
      }
      return true;
    },
  };
}

const distance = (from, to) => Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);

export function findFlightPath(from, to, space, minY, maxY) {
  if (Math.hypot(to.x - from.x, to.z - from.z) > 48) return null;
  if (!space.clear(from, from) || !space.clear(to, to)) return null;
  if (space.clear(from, to)) return [{ ...from }, { ...to }];
  const x0 = Math.min(from.x, to.x) - 12, x1 = Math.max(from.x, to.x) + 12;
  const z0 = Math.min(from.z, to.z) - 12, z1 = Math.max(from.z, to.z) + 12;
  const nodes = new Map(), open = [];
  const key = (column, level, row) => `${column},${level},${row}`;
  const start = { ...from, column: 0, level: 0, row: 0, cost: 0, score: distance(from, to), parent: null, closed: false };
  nodes.set(key(0, 0, 0), start); open.push(start);
  let visited = 0;
  while (open.length && visited++ < 2400) {
    let best = 0;
    for (let index = 1; index < open.length; index++) if (open[index].score < open[best].score) best = index;
    const node = open.splice(best, 1)[0];
    node.closed = true;
    if (distance(node, to) < 5 && space.clear(node, to)) {
      const path = [{ ...to }];
      for (let cursor = node; cursor; cursor = cursor.parent) path.push({ x: cursor.x, y: cursor.y, z: cursor.z });
      path.reverse();
      const smooth = [path[0]];
      for (let index = 0; index < path.length - 1;) {
        let next = path.length - 1;
        while (next > index + 1 && !space.clear(path[index], path[next])) next--;
        smooth.push(path[next]); index = next;
      }
      return smooth;
    }
    for (let stepX = -1; stepX <= 1; stepX++) for (let stepZ = -1; stepZ <= 1; stepZ++) for (let stepY = -1; stepY <= 1; stepY++) {
      if ((!stepX && !stepZ && !stepY) || (stepY && (stepX || stepZ))) continue;
      const column = node.column + stepX, level = node.level + stepY, row = node.row + stepZ;
      const identity = key(column, level, row);
      let next = nodes.get(identity);
      if (next?.closed) continue;
      const x = from.x + column * 2, y = from.y + level, z = from.z + row * 2;
      if (x < x0 || x > x1 || z < z0 || z > z1 || y < minY || y > maxY) continue;
      if (!next) { next = { x, y, z, column, level, row, cost: Infinity, parent: null, closed: false }; nodes.set(identity, next); }
      const cost = node.cost + distance(node, next) + Math.abs(stepY) * 0.5;
      if (cost >= next.cost || !space.clear(node, next)) continue;
      next.cost = cost; next.score = cost + distance(next, to); next.parent = node;
      if (!open.includes(next)) open.push(next);
    }
  }
  return null;
}

export function createFlightMotion() {
  const position = { x: 0, y: 0, z: 0 }, next = { x: 0, y: 0, z: 0 };
  let path = [], cursor = 0, space = null, speed = 3;
  let velocityX = 0, velocityY = 0, velocityZ = 0;
  function turnTowards(motion, deltaX, deltaZ, seconds) {
    if (Math.hypot(deltaX, deltaZ) < 0.18 * seconds) return;
    const heading = Math.atan2(deltaX, deltaZ), turn = Math.atan2(Math.sin(heading - motion.yaw), Math.cos(heading - motion.yaw));
    motion.yaw += Math.max(-seconds * 1.8, Math.min(seconds * 1.8, turn));
  }
  return {
    position, initialized: false, arrived: false, blocked: false, yaw: 0,
    setSpace(collision) { space = collision; },
    hold() { path = []; cursor = 0; velocityX = velocityY = velocityZ = 0; this.arrived = true; this.blocked = false; },
    follow(seconds, target, tracker) {
      if (!this.initialized || this.blocked || !space) return false;
      const delta = Math.min(0.25, Math.max(0, seconds));
      const errorX = target.x - position.x, errorY = target.y - position.y, errorZ = target.z - position.z;
      const gain = tracker.speed < 0.15 && Math.hypot(errorX, errorY, errorZ) < 0.12 ? 0 : 1.8;
      const blend = 1 - Math.exp(-delta * 6);
      velocityX += (tracker.vx + gain * errorX - velocityX) * blend;
      velocityY += (gain * errorY - velocityY) * blend;
      velocityZ += (tracker.vz + gain * errorZ - velocityZ) * blend;
      const step = delta * Math.min(1, SANTA_MAX_SPEED / (Math.hypot(velocityX, velocityY, velocityZ) || 1));
      next.x = position.x + velocityX * step; next.y = position.y + velocityY * step; next.z = position.z + velocityZ * step;
      if (!space.clear(position, next)) { this.blocked = true; this.arrived = false; return false; }
      turnTowards(this, next.x - position.x, next.z - position.z, delta);
      Object.assign(position, next); return true;
    },
    setPath(points, collision, duration = 14, pursuitSpeed = null) {
      if (!points?.length) return false;
      if (!this.initialized) { Object.assign(position, points[0]); this.initialized = true; }
      path = points; cursor = 1; space = collision; this.arrived = false; this.blocked = false;
      let length = 0;
      for (let index = 1; index < path.length; index++) length += distance(path[index - 1], path[index]);
      speed = Number.isFinite(pursuitSpeed) ? Math.min(SANTA_MAX_SPEED, Math.max(1.5, pursuitSpeed)) : Math.min(SANTA_CRUISE_SPEED, Math.max(1.5, length / Math.max(2, duration)));
      return true;
    },
    update(seconds) {
      if (!this.initialized || !space || this.blocked) return;
      const delta = Math.min(0.25, Math.max(0, seconds));
      if (!delta) return;
      const startX = position.x, startY = position.y, startZ = position.z;
      let budget = delta * speed;
      while (cursor < path.length && budget > 0) {
        const target = path[cursor], length = distance(position, target);
        const fraction = length > 0 ? Math.min(1, budget / length) : 1;
        next.x = position.x + (target.x - position.x) * fraction;
        next.y = position.y + (target.y - position.y) * fraction;
        next.z = position.z + (target.z - position.z) * fraction;
        if (!space.clear(position, next)) { this.blocked = true; this.arrived = false; return; }
        position.x = next.x; position.y = next.y; position.z = next.z;
        budget -= length;
        if (fraction === 1) cursor++;
      }
      this.arrived = cursor >= path.length;
      velocityX = (position.x - startX) / delta; velocityY = (position.y - startY) / delta; velocityZ = (position.z - startZ) / delta;
      turnTowards(this, position.x - startX, position.z - startZ, delta);
    },
    reset() { path = []; cursor = 0; space = null; velocityX = velocityY = velocityZ = 0; this.initialized = false; this.arrived = false; this.blocked = false; },
  };
}
import { SANTA_CRUISE_SPEED, SANTA_MAX_SPEED } from './pursuit.js';
