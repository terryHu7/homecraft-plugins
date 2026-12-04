import { festivalBounds } from './festival-models.js';
import { overlaps } from './generation-space.js';

const green = { tex: 'leaves', tint: 0x46725b };
const red = { tex: 'paint', tint: 0xb84442 };
const gold = { tex: 'paint', tint: 0xd9b56b };
const flame = { tex: 'paint', tint: 0xffd494, emissive: 0.65 };
const reindeerBrown = { tex: 'paint', tint: 0x986046 };
const reindeerCream = { tex: 'paint', tint: 0xf0d8b6 };
const reindeerAntler = { tex: 'paint', tint: 0xc59b62 };
const reindeerEyes = { tex: 'paint', tint: 0x30231d };

export function houseModel(kind, detail = 'high') {
  const parts = [];
  const box = (x, y, z, w, h, d, look) => parts.push({ x, y, z, w, h, d, look });
  const bow = (bottom, front, scale = 1) => {
    box(-0.17 * scale, bottom, front, 0.3 * scale, 0.18 * scale, 0.1, red);
    box(0.17 * scale, bottom, front, 0.3 * scale, 0.18 * scale, 0.1, red);
    box(0, bottom - 0.02, front + 0.045, 0.14 * scale, 0.22 * scale, 0.1, red);
    for (const side of [-1, 1]) box(side * 0.12 * scale, bottom - 0.26 * scale, front, 0.11 * scale, 0.28 * scale, 0.07, red);
  };
  if (kind === 'wreaths') {
    const count = detail === 'low' ? 12 : 20;
    for (let index = 0; index < count; index++) {
      const angle = index * Math.PI * 2 / count, x = Math.sin(angle) * 0.46, y = Math.cos(angle) * 0.46;
      box(x, y - 0.1, 0, 0.22, 0.22, 0.18, green);
      if (index % 3 === 0) box(x, y - 0.04, 0.12, 0.08, 0.08, 0.07, index % 2 ? red : gold);
    }
    bow(-0.47, 0.16, 0.8);
  } else if (kind === 'bows') bow(-0.09, 0);
  else if (kind === 'reindeer') {
    box(0, 0.16, 0, 0.34, 0.28, 0.28, reindeerBrown);
    box(0, 0.18, 0.145, 0.22, 0.18, 0.035, reindeerCream);
    box(0, 0.39, 0.02, 0.42, 0.32, 0.34, reindeerBrown);
    for (const side of [-1, 1]) {
      box(side * 0.23, 0.5, 0.015, 0.12, 0.1, 0.15, reindeerBrown);
      box(side * 0.11, 0.57, 0.18, 0.05, 0.05, 0.035, reindeerEyes);
      box(side * 0.14, 0.7, -0.015, 0.055, 0.2, 0.055, reindeerAntler);
      box(side * 0.21, 0.78, -0.015, 0.15, 0.055, 0.055, reindeerAntler);
      box(side * 0.255, 0.82, -0.015, 0.05, 0.12, 0.055, reindeerAntler);
      box(side * 0.12, 0.025, 0.18, 0.17, 0.12, 0.2, reindeerBrown);
    }
    box(0, 0.43, 0.19, 0.24, 0.14, 0.1, reindeerCream);
    box(0, 0.48, 0.255, 0.09, 0.085, 0.06, red);
    box(0, 0.32, 0.13, 0.36, 0.09, 0.14, red);
    box(-0.075, 0.32, 0.22, 0.11, 0.1, 0.055, gold);
    box(0.075, 0.32, 0.22, 0.11, 0.1, 0.055, gold);
    box(0, 0.3, -0.17, 0.1, 0.1, 0.1, reindeerCream);
  }
  else if (kind === 'candles') {
    box(0, 0, 0, 0.56, 0.04, 0.24, gold);
    for (const side of [-1, 0, 1]) {
      const height = side === 0 ? 0.3 : 0.2;
      box(side * 0.17, 0.04, 0, 0.1, height, 0.1, { tex: 'paint', tint: 0xf3ead6 });
      box(side * 0.17, height + 0.04, 0, 0.024, 0.03, 0.024, { tex: 'paint', tint: 0x46342b });
      box(side * 0.17, height + 0.065, 0, 0.045, 0.075, 0.045, flame);
    }
  }
  return parts;
}

export function mountIssue(bounds, context) {
  const island = context.layout.ISLAND;
  if (!island || bounds.x0 < island.x0 || bounds.x1 >= island.x1 || bounds.z0 < island.z0 || bounds.z1 >= island.z1) return 'outside world bounds';
  if (!context.grid?.get || !Array.isArray(context.boxes)) return 'mount collision data unavailable';
  if (context.boxes.some(box => overlaps(bounds, box))) return 'mount intersects a scene object';
  for (let column = Math.floor(bounds.x0 + 0.001); column <= Math.floor(bounds.x1 - 0.001); column++) {
    for (let row = Math.floor(bounds.z0 + 0.001); row <= Math.floor(bounds.z1 - 0.001); row++) {
      for (let height = Math.floor(bounds.y0 + 0.001); height < bounds.y1 - 0.001; height++) {
        if (context.grid.get(column, height, row)) return 'mount intersects a wall or floor';
      }
    }
  }
  return null;
}

export function houseBounds(kind, anchor, detail) {
  return festivalBounds(houseModel(kind, detail), anchor, 0);
}

export function drawHouseDecorations(batch, plan, detail) {
  for (const kind of ['wreaths', 'bows', 'candles', 'reindeer']) for (const anchor of plan[kind] || []) {
    batch.at(anchor.x, anchor.y, anchor.z, anchor.yaw, () => {
      for (const part of houseModel(kind, detail)) batch.box(part.x * anchor.scale, part.y * anchor.scale, part.z * anchor.scale,
        part.w * anchor.scale, part.h * anchor.scale, part.d * anchor.scale, part.look, { shadow: false });
    });
  }
}
