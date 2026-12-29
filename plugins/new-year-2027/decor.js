import { BoxBatch } from '@engine/world/blocks.js';
import { rng } from '@engine/world/textures.js';

const METAL = { tex: 'black_metal', tint: 0x55463e };
const BRONZE = { tex: 'paint', tint: 0xb97737, emissive: 0.46 };
const AMBER = { tex: 'paint', tint: 0xffb65d, emissive: 1.35 };
const IVORY = { tex: 'paint', tint: 0xffebac, emissive: 2.2 };
const ICE = { tex: 'paint', tint: 0xccf5ff, emissive: 1.8 };

const GLYPHS = {
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '00100', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
};

function nearObstacle(x, z, r, layout) {
  const spots = [layout.SPAWN, layout.MAILBOX, layout.PORTAL];
  for (const s of spots) {
    if (s && Math.hypot(x - s.x, z - s.z) < r + 2.4) return true;
  }
  const pool = layout.POOL;
  if (pool && x > pool.x0 - r && x < pool.x1 + r && z > pool.z0 - r && z < pool.z1 + r) return true;
  const house = layout.HOUSE;
  if (house && x > house.x0 - r && x < house.x1 + r && z > house.z0 - r && z < house.z1 + r) return true;
  return false;
}

function findSpot(preferredX, preferredZ, radius, layout, candidates) {
  if (!nearObstacle(preferredX, preferredZ, radius, layout)) return [preferredX, preferredZ];
  for (const [cx, cz] of candidates) {
    if (!nearObstacle(cx, cz, radius, layout)) return [cx, cz];
  }
  return [preferredX, preferredZ];
}

// Waist-high channel-letter marquee sign placed cleanly on the south lawn.
function placeSign(B, bakes, opts, layout) {
  if (opts.sign === false) return null;
  const cfg = opts.sign && typeof opts.sign === 'object' ? opts.sign : {};
  const rawText = String(cfg.text ?? opts.year ?? '2027').replace(/[^0-9]/g, '');
  const text = rawText.length ? rawText.slice(0, 6) : '2027';
  const scale = Number.isFinite(cfg.scale) ? Math.max(0.5, cfg.scale) : 1;
  const unit = 0.135 * scale;
  const spanCols = (text.length - 1) * 6.3 + 5;
  const width = unit * (spanCols + 2.1);
  const base = 0.09 * scale;
  const yaw = Number.isFinite(cfg.yaw) ? cfg.yaw : 0;
  const y0 = Number.isFinite(cfg.y) ? cfg.y : 0;

  let cx = -7.25;
  let cz = 21.35;
  if (Number.isFinite(cfg.x) && Number.isFinite(cfg.z)) {
    cx = cfg.x;
    cz = cfg.z;
  } else {
    const zBase = layout.POOL ? Math.min(21.35, layout.POOL.z0 - 2.65) : 21.35;
    [cx, cz] = findSpot(-7.25, zBase, Math.max(1.8, width / 2), layout, [
      [-12, 22], [12, 22], [-18, 20], [18, 20], [-8, 14],
    ]);
  }

  const originCol = (spanCols - 1) / 2;
  B.at(cx, y0, cz, yaw, () => {
    B.box(0, 0, 0, width, base - 0.014 * scale, 0.38 * scale, METAL);
    B.box(0, base - 0.014 * scale, 0, width - 0.04 * scale, 0.014 * scale, 0.26 * scale, BRONZE);
    for (let d = 0; d < text.length; d++) {
      const rows = GLYPHS[text[d]];
      if (!rows) continue;
      for (let j = 0; j < 7; j++) {
        for (let i = 0; i < 5; i++) {
          if (rows[j][i] !== '1') continue;
          const x = (d * 6.3 + i - originCol) * unit;
          const y = base + (6 - j) * unit;
          B.box(x, y, 0, unit, unit, 0.14 * scale, BRONZE);
          B.box(x, y + 0.006 * scale, 0.074 * scale, unit - 0.012 * scale, unit - 0.012 * scale, 0.012 * scale, AMBER);
          B.box(x, y + 0.0425 * scale, 0.088 * scale, 0.05 * scale, 0.05 * scale, 0.022 * scale, IVORY);
          for (const dx of [-1, 1]) {
            if (rows[j + 1]?.[i + dx] === '1' && rows[j][i + dx] !== '1' && rows[j + 1][i] !== '1') {
              B.box(x + dx * unit / 2, y - 0.036 * scale, 0, 0.072 * scale, 0.072 * scale, 0.12 * scale, BRONZE);
            }
          }
        }
      }
    }
  });

  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  for (const dx of [-width * 0.26, width * 0.26]) {
    bakes.push({
      id: 'new-year-sign-lamps',
      position: [cx + dx * c + 0.24 * s, y0 + 0.55 * scale, cz - dx * s + 0.24 * c],
      power: 0.58,
      radius: 2,
    });
  }
  const hx = Math.abs(width / 2 * c) + Math.abs(0.24 * scale * s) + 0.05;
  const hz = Math.abs(width / 2 * s) + Math.abs(0.24 * scale * c) + 0.05;
  return { x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, level: 0 };
}

// Optional champagne flutes placed on tabletop coordinates configured per site.
function placeToasts(B, opts) {
  const list = Array.isArray(opts.toasts) ? opts.toasts : [];
  if (!list.length) return;
  const glass = { tex: 'glass', glass: true };
  const gilt = { tex: 'paint', tint: 0xffdf9a, emissive: 0.48 };
  const cider = { tex: 'paint', tint: 0xe4a03e, emissive: 0.34 };
  for (const item of list) {
    if (!item || !Number.isFinite(item.x) || !Number.isFinite(item.y) || !Number.isFinite(item.z)) continue;
    const fill = Number.isFinite(item.fill) ? Math.min(0.115, Math.max(0.02, item.fill)) : 0.085;
    const { x, y, z } = item;
    B.box(x, y, z, 0.12, 0.009, 0.12, { tex: 'walnut', emissive: 0.09 });
    B.box(x, y + 0.009, z, 0.079, 0.008, 0.079, gilt);
    B.box(x, y + 0.017, z, 0.009, 0.085, 0.009, gilt);
    B.box(x, y + 0.102, z, 0.058, 0.025, 0.058, glass);
    B.box(x, y + 0.127, z, 0.072, 0.125, 0.072, glass);
    for (const side of [-0.035, 0.035]) {
      B.box(x, y + 0.25, z + side, 0.072, 0.003, 0.002, gilt);
      B.box(x + side, y + 0.25, z, 0.002, 0.003, 0.068, gilt);
    }
    B.box(x, y + 0.107, z, 0.048, 0.022, 0.048, cider);
    B.box(x, y + 0.129, z, 0.062, fill, 0.062, cider);
    for (const [dx, dy] of [[-0.012, -0.019], [0.008, -0.037], [0.016, -0.007]]) {
      B.box(x + dx, y + 0.129 + fill + dy, z + 0.031, 0.004, 0.004, 0.004, IVORY);
    }
  }
}

// Irregular frosted pine wound with warm amber, ivory, and ice fairy lamps.
function placePine(B, bakes, opts, layout) {
  if (opts.pine === false) return null;
  const cfg = opts.pine && typeof opts.pine === 'object' ? opts.pine : {};
  const scale = Number.isFinite(cfg.scale) ? Math.max(0.4, cfg.scale) : 1;
  const y0 = Number.isFinite(cfg.y) ? cfg.y : 0;
  let x = 15;
  let z = 23.8;
  if (Number.isFinite(cfg.x) && Number.isFinite(cfg.z)) {
    x = cfg.x;
    z = cfg.z;
  } else {
    [x, z] = findSpot(15, 23.8, 1.8 * scale, layout, [
      [18, 22], [-18, 22], [20, 16], [-20, 16], [14, 14],
    ]);
  }

  const random = rng(1327);
  const leaves = [0x244f43, 0x366559, 0x215249, 0x417062];
  const frost = { tex: 'paint', tint: 0xdbeaff, emissive: 0.17 };
  B.at(x, y0, z, 0, () => {
    B.box(0, 0, 0, 0.58 * scale, 1.6 * scale, 0.58 * scale, { tex: 'log' });
    for (let i = 0; i < 10; i++) {
      const y = (0.78 + i * 0.59) * scale;
      const radius = (1.98 - i * 0.193) * scale;
      const angle = i * 1.37 + random() * 0.25;
      B.at(0, y, 0, angle, () => {
        const leaf = { tex: 'paint', tint: leaves[i % 4] };
        B.box(0, 0, 0, radius * 1.68, 0.85 * scale, radius * 1.68, leaf);
        for (let k = 0; k < 4; k++) {
          B.at(0, 0, 0, k * Math.PI / 2, () => {
            const reach = radius * (0.94 + random() * 0.1);
            const w = radius * (1.02 + random() * 0.22);
            const h = (0.54 + random() * 0.15) * scale;
            const dx = radius * (random() - 0.5) * 0.16;
            B.box(dx, -0.03 * scale, reach * 0.74, w, h, reach * 0.52, leaf);
            B.box(dx, h - 0.036 * scale, reach * 0.87, w * 0.97, 0.075 * scale, reach * 0.29, frost);
            B.box(dx + w * (random() - 0.5) * 0.55, h - 0.13 * scale, reach, 0.24 * w, 0.155 * scale, 0.065 * scale, frost);
          });
        }
        const n = Math.max(4, Math.round(16 * radius / scale));
        for (let j = 0; j < n; j++) {
          const a = j / n * Math.PI * 2;
          const u = Math.cos(a);
          const v = Math.sin(a);
          const major = Math.max(Math.abs(u), Math.abs(v));
          const edge = Math.min(Math.abs(u), Math.abs(v)) / major < 0.73 ? 1.07 : 0.87;
          const rad = (radius * edge + 0.045 * scale) / major;
          const size = (0.087 + random() * 0.056) * scale;
          B.box(
            rad * u,
            (0.24 + 0.14 * Math.sin(a * 3 + i * 0.91)) * scale,
            rad * v,
            size,
            size,
            size,
            j % 8 === 2 ? ICE : random() < 0.46 ? AMBER : IVORY,
          );
        }
      });
    }
    B.box(0, 6.93 * scale, 0, 0.32 * scale, 0.23 * scale, 0.32 * scale, frost);
  });

  for (const [dx, ly, dz, power, radius] of [[-1.3, 2.1, 0, 1.75, 5], [0, 3.5, -1.7, 1.6, 4]]) {
    bakes.push({
      id: 'new-year-pine-lamps',
      position: [x + dx * scale, y0 + ly * scale, z + dz * scale],
      power,
      radius,
    });
  }
  const r = 1.45 * scale;
  return { x0: x - r, x1: x + r, z0: z - r, z1: z + r, level: 0 };
}

// Short catenaries suspended from the house fascia. Auto-derived from HOUSE when omitted.
function placeEaves(targetBatch, opts, layout) {
  if (opts.eaves === false) return;
  const cfg = opts.eaves && typeof opts.eaves === 'object' ? opts.eaves : null;
  let x0, x1, y0, z, bays, sag;
  if (cfg && Number.isFinite(cfg.x0) && Number.isFinite(cfg.x1) && Number.isFinite(cfg.y) && Number.isFinite(cfg.z)) {
    x0 = cfg.x0;
    x1 = cfg.x1;
    y0 = cfg.y;
    z = cfg.z;
    bays = Number.isInteger(cfg.bays) && cfg.bays > 0 ? cfg.bays : Math.max(1, Math.round((x1 - x0) / 5.75));
    sag = Number.isFinite(cfg.sag) ? cfg.sag : 0.44;
  } else if (layout.HOUSE) {
    const h = layout.HOUSE;
    x0 = h.x0 - 1;
    x1 = h.x1 + 1;
    y0 = h.height + 0.52;
    z = h.z1 + 1.07;
    bays = Math.max(1, Math.round((x1 - x0) / 5.75));
    sag = 0.44;
  } else {
    return;
  }
  const span = (x1 - x0) / bays;
  const segs = 10;
  const step = span / segs;
  for (let bay = 0; bay < bays; bay++) {
    const start = x0 + bay * span;
    const drop = bay % 3 === 0 ? sag + 0.12 : sag;
    for (let i = 0; i < segs; i++) {
      const x = start + i * step;
      const height = t => y0 - drop * Math.sin(t * Math.PI / segs);
      const y = height(i);
      const dy = height(i + 1) - y;
      targetBatch.box(x + step / 2, y + dy / 2, z, Math.hypot(step, dy), 0.035, 0.04, METAL, { rz: Math.atan2(dy, step) });
      targetBatch.box(x, y - 0.12, z, 0.115, 0.15, 0.115, (i + bay) % 3 ? IVORY : AMBER);
    }
  }
}

export function decorate({ layer, built }, options = {}, layout = {}) {
  const staticBatch = built?.batches?.static && !Array.isArray(built.batches.static) ? built.batches.static : null;
  const roofBatch = built?.batches?.roof && !Array.isArray(built.batches.roof) ? built.batches.roof : null;
  const ownBatch = !staticBatch ? new BoxBatch(layer) : null;
  const B = staticBatch || ownBatch;
  const eavesBatch = roofBatch || B;

  const bakes = [];
  const obstacles = [];
  const signObs = placeSign(B, bakes, options, layout);
  if (signObs) obstacles.push(signObs);
  placeToasts(B, options);
  const pineObs = placePine(B, bakes, options, layout);
  if (pineObs) obstacles.push(pineObs);
  placeEaves(eavesBatch, options, layout);

  const patch = { bakes, obstacles };
  if (ownBatch) patch.batches = { 'new-year-2027': ownBatch };
  return patch;
}
