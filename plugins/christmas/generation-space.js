export const overlaps = (first, second) => first.x0 < second.x1 && first.x1 > second.x0 && first.y0 < second.y1 && first.y1 > second.y0 && first.z0 < second.z1 && first.z1 > second.z0;
export const STALL_SHORE_SETBACK = 3;

export function segmentHits(first, second, box, radius = 0, height = 0) {
  let near = 0, far = 1;
  for (const axis of ['x', 'y', 'z']) {
    const minimum = box[`${axis}0`] - (axis === 'y' ? height : radius);
    const maximum = box[`${axis}1`] + (axis === 'y' ? 0 : radius);
    const change = second[axis] - first[axis];
    if (Math.abs(change) < 1e-9) { if (first[axis] < minimum || first[axis] > maximum) return false; }
    else {
      const start = (minimum - first[axis]) / change, end = (maximum - first[axis]) / change;
      near = Math.max(near, Math.min(start, end)); far = Math.min(far, Math.max(start, end));
      if (near > far) return false;
    }
  }
  return true;
}

export function createGenerationSpace({ layout, grid, nav, boxes = [], obstacles = [] }) {
  const buckets = new Map(), large = [];
  for (const box of boxes) {
    const x0 = Math.floor(box.x0 / 2), x1 = Math.floor(box.x1 / 2), z0 = Math.floor(box.z0 / 2), z1 = Math.floor(box.z1 / 2);
    if ((x1 - x0 + 1) * (z1 - z0 + 1) > 256) { large.push(box); continue; }
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const key = `${x}:${z}`;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(box);
    }
  }
  function sceneHit(bounds) {
    if (large.some(box => !box.disabled && overlaps(box, bounds))) return true;
    for (let x = Math.floor(bounds.x0 / 2); x <= Math.floor(bounds.x1 / 2); x++) for (let z = Math.floor(bounds.z0 / 2); z <= Math.floor(bounds.z1 / 2); z++) {
      if (buckets.get(`${x}:${z}`)?.some(box => !box.disabled && overlaps(box, bounds))) return true;
    }
    return false;
  }
  const supported = !!layout.ISLAND && typeof grid?.get === 'function' && Array.isArray(grid.min) && Array.isArray(grid.size)
    && grid.size[1] > 0 && grid.size[1] <= 512 && typeof nav?.canStand === 'function' && typeof nav.heightAt === 'function';
  const top = supported ? grid.min[1] + grid.size[1] : 0;
  function floor(x, z) { return supported ? nav.heightAt(x, z) : NaN; }
  function solidVolume(bounds) {
    for (let x = Math.floor(bounds.x0); x <= Math.floor(bounds.x1 - 1e-6); x++) for (let z = Math.floor(bounds.z0); z <= Math.floor(bounds.z1 - 1e-6); z++) {
      for (let y = Math.floor(bounds.y0); y < bounds.y1; y++) if (grid.get(x, y, z)) return true;
    }
    return sceneHit(bounds);
  }
  function wetAt(x, z, y) {
    const wet = typeof layout.inPool === 'function' ? layout.inPool(x, z) : layout.POOL && x >= layout.POOL.x0 && x < layout.POOL.x1 && z >= layout.POOL.z0 && z < layout.POOL.z1;
    return !!wet && y <= (layout.POOL?.water ?? 0) + 0.1;
  }
  function inland(bounds, setback) {
    if (!supported || !Number.isFinite(bounds.y0) || Math.abs(bounds.y0 - Math.round(bounds.y0)) > 0.01 || !Number.isFinite(setback) || setback < 0) return false;
    const island = layout.ISLAND, x0 = bounds.x0 - setback, x1 = bounds.x1 + setback, z0 = bounds.z0 - setback, z1 = bounds.z1 + setback;
    if (x0 < island.x0 || x1 > island.x1 || z0 < island.z0 || z1 > island.z1) return false;
    for (let x = Math.floor(x0); x <= Math.floor(x1 - 1e-6); x++) for (let z = Math.floor(z0); z <= Math.floor(z1 - 1e-6); z++) {
      if (!grid.get(x, Math.floor(bounds.y0 - 0.05), z)) return false;
    }
    const stepsX = Math.max(1, Math.ceil((x1 - x0) / 0.5)), stepsZ = Math.max(1, Math.ceil((z1 - z0) / 0.5));
    for (let column = 0; column <= stepsX; column++) for (let row = 0; row <= stepsZ; row++) {
      if (wetAt(x0 + (x1 - x0) * column / stepsX, z0 + (z1 - z0) * row / stepsZ, bounds.y0)) return false;
    }
    return true;
  }
  function support(bounds, y) {
    if (!supported || !Number.isFinite(y) || Math.abs(y - Math.round(y)) > 0.01) return false;
    const island = layout.ISLAND;
    if (bounds.x0 < island.x0 + 0.25 || bounds.x1 >= island.x1 - 0.25 || bounds.z0 < island.z0 + 0.25 || bounds.z1 >= island.z1 - 0.25) return false;
    for (let x = Math.floor(bounds.x0); x <= Math.floor(bounds.x1 - 1e-6); x++) for (let z = Math.floor(bounds.z0); z <= Math.floor(bounds.z1 - 1e-6); z++) {
      if (!grid.get(x, Math.floor(y - 0.05), z)) return false;
    }
    const stepsX = Math.max(1, Math.ceil((bounds.x1 - bounds.x0) / 0.5)), stepsZ = Math.max(1, Math.ceil((bounds.z1 - bounds.z0) / 0.5));
    for (let column = 0; column <= stepsX; column++) for (let row = 0; row <= stepsZ; row++) {
      const x = bounds.x0 + (bounds.x1 - bounds.x0) * column / stepsX, z = bounds.z0 + (bounds.z1 - bounds.z0) * row / stepsZ;
      if (!nav.canStand(x, z) || Math.abs(floor(x, z) - y) > 0.15) return false;
      if (wetAt(x, z, y)) return false;
    }
    return true;
  }
  function issue(bounds, outdoor = true) {
    if (!supported) return 'unsupported-ground';
    if (!support(bounds, bounds.y0)) return 'unsupported-ground';
    const volume = { ...bounds, y0: bounds.y0 + 0.04, y1: outdoor ? Math.max(top, bounds.y1) : bounds.y1 };
    if (solidVolume(volume)) return 'occupied-volume';
    if (outdoor && sceneHit({ ...volume, y1: Infinity })) return 'covered-area';
    for (const obstacle of obstacles) if (bounds.x0 < obstacle.x1 && bounds.x1 > obstacle.x0 && bounds.z0 < obstacle.z1 && bounds.z1 > obstacle.z0) return 'known-obstacle';
    return null;
  }
  const standCache = new Map();
  function stand(x, z, radius = 0.6) {
    const key = `${x.toFixed(3)}:${z.toFixed(3)}:${radius}`;
    if (standCache.has(key)) return standCache.get(key);
    const y = floor(x, z), bounds = { x0: x - radius, x1: x + radius, y0: y, y1: y + 2.2, z0: z - radius, z1: z + radius };
    const result = support(bounds, y) && !solidVolume({ ...bounds, y0: y + 0.04 });
    standCache.set(key, result);
    return result;
  }
  function clear(first, second, extra = []) {
    if (Math.hypot(first.x - second.x, first.y - second.y, first.z - second.z) > 64) return false;
    for (const box of [...boxes, ...extra]) if (!box.disabled && segmentHits(first, second, box)) return false;
    for (let x = Math.floor(Math.min(first.x, second.x)); x <= Math.floor(Math.max(first.x, second.x)); x++) {
      for (let z = Math.floor(Math.min(first.z, second.z)); z <= Math.floor(Math.max(first.z, second.z)); z++) {
        for (let y = Math.floor(Math.min(first.y, second.y)); y <= Math.floor(Math.max(first.y, second.y)); y++) {
          if (grid.get(x, y, z) && segmentHits(first, second, { x0: x, x1: x + 1, y0: y, y1: y + 1, z0: z, z1: z + 1 })) return false;
        }
      }
    }
    return true;
  }
  return { supported, floor, issue, support, inland, stand, clear, sceneHit };
}
