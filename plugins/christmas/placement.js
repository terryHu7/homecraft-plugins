import { TREE_RADIUS, TREE_HEIGHT, TREE_SCALES } from './dimensions.js';
import { overlaps } from './generation-space.js';
import { houseBounds, mountIssue } from './house-decorations.js';

const finite = value => Number.isFinite(value) && Math.abs(value) <= 100000;
const distance = (first, second) => Math.hypot(first.x - second.x, first.z - second.z);

export function normalizeAnchor(value, requireHeight = false) {
  const source = Array.isArray(value)
    ? value.length === 3 ? { x: value[0], y: value[1], z: value[2] } : value.length === 2 ? { x: value[0], z: value[1] } : {}
    : value && typeof value === 'object' ? value : {};
  if (!finite(source.x) || !finite(source.z) || (source.y !== undefined && !finite(source.y)) || (requireHeight && !finite(source.y))) return null;
  return {
    x: source.x,
    y: source.y,
    z: source.z,
    scale: Number.isFinite(source.scale) ? Math.min(1.5, Math.max(0.5, source.scale)) : 1,
    yaw: Number.isFinite(source.yaw) ? source.yaw % (Math.PI * 2) : 0,
  };
}

function inside(position, bounds, radius = 0) {
  return bounds && position.x - radius >= bounds.x0 && position.x + radius < bounds.x1
    && position.z - radius >= bounds.z0 && position.z + radius < bounds.z1;
}

function protectedAt(position, radius, layout) {
  if (layout.SPAWN && distance(position, layout.SPAWN) < radius + 3) return 'spawn clearance';
  if (layout.PORTAL && distance(position, layout.PORTAL) < radius + 3) return 'portal clearance';
  if (layout.MAILBOX && distance(position, layout.MAILBOX) < radius + 1.3) return 'mailbox clearance';
  for (const station of layout.STATIONS || []) {
    if (!Array.isArray(station.at) || Math.abs((station.floor || 0) - position.y) > 2.5) continue;
    if (distance(position, { x: station.at[0], z: station.at[1] }) < radius + 2) return `station ${station.id}`;
  }
  return null;
}

export function placementIssue(position, radius, height, context, reserved = [], explicitHeight = false) {
  const { layout, grid, nav, obstacles = [] } = context;
  if (!inside(position, layout.ISLAND, radius + 0.25)) return 'outside world bounds';
  const protectedIssue = protectedAt(position, radius, layout);
  if (protectedIssue) return protectedIssue;
  const volume = { x0: position.x - radius, x1: position.x + radius, z0: position.z - radius, z1: position.z + radius, y0: position.y + 0.04, y1: position.y + height };
  if (context.protectedBounds?.(volume, layout)) return 'protected area';
  if (context.boxes?.some(box => overlaps(volume, box))) return 'occupied model';
  if (reserved.some(other => distance(position, other) < radius + other.radius + 0.3)) return 'another decoration';
  for (const obstacle of obstacles) {
    if (position.x + radius > obstacle.x0 && position.x - radius < obstacle.x1
      && position.z + radius > obstacle.z0 && position.z - radius < obstacle.z1) return 'existing obstacle';
  }
  if (!grid?.get && !explicitHeight) return 'terrain query unavailable';
  const steps = Math.max(2, Math.ceil(radius * 2 / 0.5));
  for (let column = 0; column <= steps; column++) for (let row = 0; row <= steps; row++) {
    const worldX = position.x - radius + radius * 2 * column / steps;
    const worldZ = position.z - radius + radius * 2 * row / steps;
    if (typeof layout.inPool === 'function') {
      if (layout.inPool(worldX, worldZ)) return 'water';
    } else if (layout.POOL && worldX >= layout.POOL.x0 && worldX < layout.POOL.x1
      && worldZ >= layout.POOL.z0 && worldZ < layout.POOL.z1 && position.y <= (layout.POOL.water ?? 0) + 0.1) return 'water';
    if (!explicitHeight) {
      const floor = typeof layout.floorAt === 'function' ? layout.floorAt(worldX, worldZ) : 0;
      if (!finite(floor) || Math.abs(floor - position.y) > 0.15) return 'uneven terrain';
      if (!grid.get(Math.floor(worldX), Math.floor(position.y - 0.05), Math.floor(worldZ))) return 'unsupported terrain';
      if (nav?.isBlocked?.(worldX, worldZ)) return 'blocked walking area';
    }
    if (grid?.get) for (let level = Math.floor(position.y + 0.05); level < position.y + height; level++) {
      if (grid.get(Math.floor(worldX), level, Math.floor(worldZ))) return 'occupied space';
    }
  }
  return null;
}

function resolveGround(value, context) {
  const anchor = normalizeAnchor(value);
  if (!anchor) return null;
  const explicitHeight = anchor.y !== undefined;
  if (!explicitHeight) anchor.y = typeof context.layout.floorAt === 'function' ? context.layout.floorAt(anchor.x, anchor.z) : 0;
  return finite(anchor.y) ? { anchor, explicitHeight } : null;
}

export function resolvePlacements(context, options, detail = 'high') {
  const plan = { trees: [], decoratedTrees: [], gifts: [], wreaths: [], garlands: [], bows: [], candles: [], reindeer: [], skipped: [] };
  const reserved = [];
  const treeLimit = detail === 'low' ? 1 : 3;
  const addGround = (value, kind, footprint, height, report = true) => {
    const resolved = resolveGround(value, context);
    const issue = resolved ? placementIssue(resolved.anchor, footprint * resolved.anchor.scale, height * resolved.anchor.scale, context, reserved, resolved.explicitHeight) : 'invalid coordinates';
    if (issue) { if (report) plan.skipped.push(`${kind}: ${issue}`); return false; }
    plan[kind].push(resolved.anchor);
    reserved.push({ ...resolved.anchor, radius: footprint * resolved.anchor.scale });
    return true;
  };
  if (options.placements.trees.length) {
    for (const anchor of options.placements.trees.slice(0, treeLimit)) addGround(anchor, 'trees', TREE_RADIUS, TREE_HEIGHT);
  } else if (options.placement === 'auto' && options.treeCount > 0) {
    const spawn = context.layout.SPAWN;
    if (spawn && finite(spawn.x) && finite(spawn.z)) {
      const heading = Number.isFinite(spawn.heading) ? spawn.heading : 0;
      const angles = [Math.PI / 2, -Math.PI / 2, 0, Math.PI, Math.PI / 4, -Math.PI / 4, Math.PI * 3 / 4, -Math.PI * 3 / 4];
      for (const scale of TREE_SCALES) for (const radius of [6, 9, 12, 16, 22]) {
        for (const angle of angles) {
          if (plan.trees.length >= Math.min(treeLimit, options.treeCount)) break;
          addGround({ scale, x: spawn.x + Math.sin(heading + angle) * radius, z: spawn.z + Math.cos(heading + angle) * radius }, 'trees', TREE_RADIUS, TREE_HEIGHT, false);
        }
        if (plan.trees.length >= Math.min(treeLimit, options.treeCount)) break;
      }
    }
    if (!plan.trees.length && spawn && context.forReplacement) {
      const nearby = (context.worldTrees || []).filter(tree => distance(tree, spawn) <= 44).sort((a, b) => distance(a, spawn) - distance(b, spawn));
      const safe = [];
      for (const tree of nearby) {
        const limit = Math.max(0.5, Math.min(tree.height / TREE_HEIGHT, Math.min(tree.width, tree.depth) / (2 * TREE_RADIUS)));
        const site = context.forReplacement(tree);
        for (const scale of TREE_SCALES) {
          if (scale > limit) continue;
          const anchor = { x: tree.x, y: tree.y, z: tree.z, yaw: 0, scale, replaces: tree.id };
          if (!placementIssue(anchor, TREE_RADIUS * scale, TREE_HEIGHT * scale, site, reserved)) { safe.push(anchor); break; }
        }
        if (safe.length === 5) break;
      }
      if (safe.length) {
        const anchor = safe[Math.floor((context.random || Math.random)() * safe.length)];
        plan.trees.push(anchor); reserved.push({ ...anchor, radius: TREE_RADIUS * anchor.scale });
      }
    }
    if (!plan.trees.length) plan.skipped.push('trees: no safe clearing or nearby replaceable tree; provide placements.trees');
  }
  if (options.placement === 'auto' && options.treeDecorations) {
    const eligible = (context.worldTrees || []).filter(tree => !plan.trees.some(anchor => anchor.replaces === tree.id));
    const limit = 24;
    for (let slot = 0; slot < Math.min(limit, eligible.length); slot++) {
      const { parts, ...geometry } = eligible[Math.floor(slot * Math.max(1, eligible.length / limit))];
      plan.decoratedTrees.push(geometry);
    }
  }
  if (options.gifts) for (const anchor of options.placements.gifts.slice(0, detail === 'low' ? 4 : 12)) addGround(anchor, 'gifts', 0.55, 0.9);
  for (const anchor of options.placements.reindeer) addGround(anchor, 'reindeer', 0.4, 0.94);
  for (const kind of ['wreaths', 'bows', 'candles']) for (const value of options.placements[kind].slice(0, detail === 'low' ? 4 : 8)) {
    const anchor = normalizeAnchor(value, true);
    const issue = anchor ? mountIssue(houseBounds(kind, anchor, detail), context) : 'provide an explicit [x, y, z] mount';
    if (!issue) plan[kind].push(anchor);
    else plan.skipped.push(`${kind}: ${issue}`);
  }
  for (const value of options.placements.garlands.slice(0, detail === 'low' ? 4 : 8)) {
    const from = normalizeAnchor(value?.from, true);
    const to = normalizeAnchor(value?.to, true);
    const length = from && to ? Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) : 0;
    if (from && to && inside(from, context.layout.ISLAND) && inside(to, context.layout.ISLAND) && length >= 0.5 && length <= 30) {
      const bounds = { x0: Math.min(from.x, to.x) - 0.08, x1: Math.max(from.x, to.x) + 0.08, z0: Math.min(from.z, to.z) - 0.08, z1: Math.max(from.z, to.z) + 0.08,
        y0: Math.min(from.y, to.y) - Math.min(0.6, length * 0.08) - 0.12, y1: Math.max(from.y, to.y) + 0.12 };
      const issue = mountIssue(bounds, context);
      if (!issue) plan.garlands.push({ from, to, length });
      else plan.skipped.push(`garlands: ${issue}`);
    }
    else plan.skipped.push('garlands: endpoints must be in bounds, include y, and be 0.5–30 m apart');
  }
  return plan;
}
