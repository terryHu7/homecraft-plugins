import { collectFlightBoxes } from './flight.js';

export function festivalContext(host, root, layout) {
  const ignore = new Set((host.characters?.list() || []).map(character => character.root));
  const center = { x: layout.SPAWN.x, y: host.nav?.heightAt?.(layout.SPAWN.x, layout.SPAWN.z) || 0, z: layout.SPAWN.z };
  const boxes = collectFlightBoxes(host, root, center, { outdoor: true, minY: -Infinity, includeGlass: true, excludeRoot: true, ignore });
  return { layout, grid: host.world.grid, nav: host.nav, obstacles: host.world.obstacles, boxes };
}
