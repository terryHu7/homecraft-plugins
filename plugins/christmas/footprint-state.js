const terrain = new Set(['grass', 'sand', 'dirt', 'stone', 'gravel', 'pavers', 'travertine', 'concrete', 'deepslate']);

export function snowyGround(context, player, x, z) {
  const { layout, grid, nav, uniforms } = context;
  if (player.mode !== 'ground' || player.vehicle || player.resting || player.island || !Number.isFinite(player.y)) return false;
  if (!grid?.get || !grid.type || !nav?.heightAt || !uniforms?.uSnow || uniforms.uSnow.value < 0.15) return false;
  if (Math.abs(nav.heightAt(x, z) - player.y) > 0.08) return false;
  const house = layout.HOUSE;
  if (house && x >= house.x0 && x < house.x1 && z >= house.z0 && z < house.z1) return false;
  const pool = layout.POOL;
  if ((layout.inPool?.(x, z) || (typeof layout.inPool !== 'function' && pool && x >= pool.x0 && x < pool.x1 && z >= pool.z0 && z < pool.z1)) && player.y <= (pool?.water ?? 0) + 0.1) return false;
  const column = Math.floor(x), row = Math.floor(z), floor = Math.floor(player.y - 0.02);
  if (Math.abs(player.y - Math.round(player.y)) > 0.02 || !terrain.has(grid.type(column, floor, row)?.name)) return false;
  for (let below = 0; below < 3; below++) if (!grid.get(column, floor - below, row)) return false;
  if (grid.get(column, floor + 1, row)) return false;
  const image = uniforms.uShelter?.value?.image, bounds = uniforms.uShelterBox?.value;
  if (!image?.data || !bounds) return false;
  const sampleX = Math.floor((x - bounds.x) * bounds.z * image.width), sampleZ = Math.floor((z - bounds.y) * bounds.w * image.height);
  if (sampleX < 0 || sampleX >= image.width || sampleZ < 0 || sampleZ >= image.height) return false;
  const top = image.data[sampleX + sampleZ * image.width] * 0.25 - 2;
  if (Math.abs(top - player.y) > 0.3) return false;
  const noise = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453;
  return noise - Math.floor(noise) <= uniforms.uSnow.value;
}

export function createFootprintTrail(capacity, permitted) {
  const positions = new Float32Array(capacity * 4), fades = new Float32Array(capacity), ages = new Float32Array(capacity);
  let lastX = NaN, lastZ = NaN, distance = 0, foot = 1, next = 0, alive = 0, steps = 0;
  const lifetime = 18;
  return {
    positions, fades, capacity, lifetime,
    update(dt, player) {
      alive = 0;
      for (let index = 0; index < capacity; index++) {
        ages[index] = Math.max(0, ages[index] - dt);
        fades[index] = Math.min(1, ages[index] / 7) * 0.26;
        if (ages[index] > 0) alive++;
      }
      const deltaX = player.pos.x - lastX, deltaZ = player.pos.z - lastZ, moved = Math.hypot(deltaX, deltaZ);
      lastX = player.pos.x; lastZ = player.pos.z;
      if (!Number.isFinite(moved) || moved > 1.5 || player.mode !== 'ground' || player.vehicle || player.resting) { distance = 0; return -1; }
      if (moved < 0.001) return -1;
      distance += moved;
      if (distance < 0.58) return -1;
      distance %= 0.58;
      const heading = Math.atan2(deltaX, deltaZ), x = lastX + Math.cos(heading) * 0.13 * foot, z = lastZ - Math.sin(heading) * 0.13 * foot;
      if (!permitted(player, x, z)) { distance = 0; return -1; }
      const index = next;
      next = (next + 1) % capacity; foot = -foot;
      positions[index * 4] = x; positions[index * 4 + 1] = player.y + 0.014;
      positions[index * 4 + 2] = z; positions[index * 4 + 3] = heading;
      if (!ages[index]) alive++;
      ages[index] = lifetime; fades[index] = 0.26; steps++;
      return index;
    },
    clear() { ages.fill(0); fades.fill(0); alive = 0; lastX = lastZ = NaN; distance = 0; },
    get count() { return alive; },
    getState() { return { count: alive, capacity, lifetime, steps }; },
  };
}
