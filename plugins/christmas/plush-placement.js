import { overlaps } from './generation-space.js';

export const PLUSH_HOLD = Object.freeze({ pitch: -0.85, roll: -0.10, scale: 0.72, palm: -0.61875, lift: 0.035 });

export function createPlushHold() {
  return { vertical: 0, horizontal: 0, pitch: PLUSH_HOLD.pitch, roll: PLUSH_HOLD.roll };
}

export function adjustPlushHold(hold, direction, screenRight = 1) {
  let vertical = hold.vertical, horizontal = hold.horizontal;
  if (direction === 'up') vertical += 0.04;
  else if (direction === 'down') vertical -= 0.04;
  else if (direction === 'left') horizontal -= 0.04 * screenRight;
  else if (direction === 'right') horizontal += 0.04 * screenRight;
  else return false;
  vertical = Math.max(-0.16, Math.min(0.16, vertical));
  horizontal = Math.max(-0.12, Math.min(0.24, horizontal));
  if (Math.abs(vertical - hold.vertical) < 1e-6 && Math.abs(horizontal - hold.horizontal) < 1e-6) return false;
  const offsetX = -PLUSH_HOLD.palm * Math.sin(PLUSH_HOLD.roll) + horizontal;
  const offsetY = PLUSH_HOLD.palm * Math.cos(PLUSH_HOLD.roll) * Math.cos(PLUSH_HOLD.pitch) + vertical;
  hold.vertical = vertical; hold.horizontal = horizontal;
  hold.roll = Math.asin(offsetX / -PLUSH_HOLD.palm);
  hold.pitch = -Math.acos(offsetY / (PLUSH_HOLD.palm * Math.cos(hold.roll)));
  return true;
}

export function findPlushDrop(space, player, solids = [], occupied = []) {
  if (!space.supported) return null;
  const eye = { x: player.x, y: player.y + 0.85, z: player.z };
  for (const radius of [0.85, 1.15, 1.5]) for (const turn of [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const yaw = player.heading + turn, x = player.x + Math.sin(yaw) * radius, z = player.z + Math.cos(yaw) * radius, y = space.floor(x, z);
    if (!Number.isFinite(y) || Math.abs(y - player.y) > 0.3) continue;
    const bounds = { x0: x - 0.23, x1: x + 0.23, y0: y, y1: y + 0.48, z0: z - 0.23, z1: z + 0.23 };
    if (space.issue(bounds, false) || solids.some(solid => !solid.disabled && overlaps(bounds, solid))) continue;
    if (occupied.some(position => Math.abs(position.y - y) < 0.5 && Math.hypot(position.x - x, position.z - z) < 0.55)) continue;
    let clear = true;
    for (const [offsetX, offsetZ] of [[0, 0], [-0.22, -0.22], [-0.22, 0.22], [0.22, -0.22], [0.22, 0.22]]) {
      if (!space.clear(eye, { x: x + offsetX, y: y + 0.25, z: z + offsetZ }, solids)) { clear = false; break; }
    }
    if (clear) return { x, y, z, yaw: player.heading };
  }
  return null;
}
