export const SLEIGH_RESET_DELAY = 10000;

export function findSleighExit(space, collision, rider, heading) {
  if (!space.supported) return null;
  for (const radius of [1.4, 2, 3, 4, 6]) for (const turn of [Math.PI / 2, -Math.PI / 2, 0, Math.PI, Math.PI / 4, -Math.PI / 4, Math.PI * 0.75, -Math.PI * 0.75]) {
    const x = rider.x + Math.sin(heading + turn) * radius, z = rider.z + Math.cos(heading + turn) * radius, y = space.floor(x, z);
    if (!Number.isFinite(y) || y > rider.y + 0.8 || !space.stand(x, z, 0.4)) continue;
    const above = { x, y: Math.max(y, rider.y) + 0.25, z }, ground = { x, y: y + 0.25, z };
    if (!collision.clear({ x: rider.x, y: rider.y + 0.25, z: rider.z }, above, 0.35, 1.8) || !collision.clear(above, ground, 0.35, 1.8)) continue;
    return { x, y, z };
  }
  return null;
}

export function createSleighReset(delay = SLEIGH_RESET_DELAY) {
  let due = null;
  return {
    schedule(now) { due = now + delay; },
    cancel() { due = null; },
    ready(now) { return due !== null && now >= due; },
    remaining(now) { return due === null ? 0 : Math.max(0, due - now); },
    get pending() { return due !== null; },
  };
}
