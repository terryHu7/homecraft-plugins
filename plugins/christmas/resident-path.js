import { createGenerationSpace } from './generation-space.js';

export const RESIDENT_RADIUS = 0.7;

export function findResidentPath(context, from, to, space = createGenerationSpace(context), reverse = true) {
  if (!from || !to || Math.hypot(to.x - from.x, to.z - from.z) > 8) return null;
  if (!space.supported || !space.stand(from.x, from.z, RESIDENT_RADIUS) || !space.stand(to.x, to.z, RESIDENT_RADIUS)) return null;
  const floor = space.floor(from.x, from.z);
  if (Math.abs(space.floor(to.x, to.z) - floor) > 0.15) return null;
  function clearStep(first, second) {
    const steps = Math.max(1, Math.ceil(Math.hypot(second.x - first.x, second.z - first.z) / 0.2));
    for (let step = 1; step <= steps; step++) {
      const x = first.x + (second.x - first.x) * step / steps, z = first.z + (second.z - first.z) * step / steps;
      if (Math.abs(space.floor(x, z) - floor) > 0.15 || !space.stand(x, z, RESIDENT_RADIUS)) return false;
    }
    return space.clear({ x: first.x, y: floor + 0.25, z: first.z }, { x: second.x, y: floor + 0.25, z: second.z });
  }
  const width = 17, middle = 8, start = middle + middle * width;
  const nodes = new Map([[start, { x: from.x, y: floor, z: from.z, parent: null }]]), queue = [start];
  for (let head = 0; head < queue.length && head < 289; head++) {
    const index = queue[head], point = nodes.get(index);
    if (Math.hypot(point.x - to.x, point.z - to.z) <= 1.5 && clearStep(point, to)) {
      const route = [];
      for (let node = point; node; node = node.parent) route.push({ x: node.x, y: node.y, z: node.z });
      route.reverse();
      if (Math.hypot(point.x - to.x, point.z - to.z) > 0.001) route.push({ x: to.x, y: floor, z: to.z });
      return route;
    }
    const column = index % width, row = Math.floor(index / width);
    for (const [stepX, stepZ] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nextX = column + stepX, nextZ = row + stepZ, next = nextX + nextZ * width;
      if (nextX < 0 || nextX >= width || nextZ < 0 || nextZ >= width || nodes.has(next)) continue;
      const x = from.x + nextX - middle, z = from.z + nextZ - middle;
      if (Math.abs(space.floor(x, z) - floor) > 0.15 || !space.stand(x, z, RESIDENT_RADIUS)) continue;
      if (!clearStep(point, { x, z })) continue;
      nodes.set(next, { x, y: floor, z, parent: point }); queue.push(next);
    }
  }
  return reverse ? findResidentPath(context, to, from, space, false)?.reverse() || null : null;
}
