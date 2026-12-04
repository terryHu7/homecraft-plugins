import { drawHouseDecorations } from './house-decorations.js';

const looks = {
  leaves: { tex: 'leaves', tint: 0x46725b },
  branch: { tex: 'leaves', tint: 0x668b69 },
  shade: { tex: 'leaves', tint: 0x355b48 },
  trunk: { tex: 'log', tint: 0xb7a084 },
  pot: { tex: 'paint', tint: 0x783f37 },
  gold: { tex: 'paint', tint: 0xd9b56b },
  snow: { tex: 'paint', tint: 0xe8f0eb },
  red: { tex: 'paint', tint: 0xb64b49 },
  teal: { tex: 'paint', tint: 0x4b8581 },
};
const bulbs = [0xffbd42, 0xff3857, 0x29de8e, 0x458aff].map(tint => ({ tex: 'paint', tint, emissive: 0.85 }));
const bulbTag = phase => `christmas:bulb:${phase % 4}`;
const wireTag = phase => `christmas:wire:${phase % 4}`;

function at(batch, anchor, draw) {
  const scale = anchor.scale;
  batch.at(anchor.x, anchor.y, anchor.z, anchor.yaw, () => {
    draw((centerX, bottom, centerZ, width, height, depth, look, rotation = {}) => batch.box(
      centerX * scale, bottom * scale, centerZ * scale, width * scale, height * scale, depth * scale,
      look, { ...rotation, shadow: false },
    ));
  });
}

function gift(box, centerX, bottom, centerZ, size, color) {
  const height = size * 0.82;
  box(centerX, bottom, centerZ, size, height, size, color);
  box(centerX, bottom + height, centerZ, size + 0.035, 0.065, size + 0.035, color);
  box(centerX, bottom + height + 0.066, centerZ, size + 0.04, 0.016, 0.09, looks.gold);
  box(centerX, bottom + height + 0.067, centerZ, 0.09, 0.016, size + 0.04, looks.gold);
  box(centerX, bottom, centerZ + size / 2 + 0.006, 0.09, height + 0.065, 0.016, looks.gold);
  box(centerX, bottom, centerZ - size / 2 - 0.006, 0.09, height + 0.065, 0.016, looks.gold);
  box(centerX - 0.07, bottom + height + 0.082, centerZ, 0.15, 0.07, 0.09, looks.gold, { rz: 0.22 });
  box(centerX + 0.07, bottom + height + 0.082, centerZ, 0.15, 0.07, 0.09, looks.gold, { rz: -0.22 });
}

function wreath(box, centerX, centerY, centerZ, scale, detail) {
  const count = detail === 'low' ? 12 : 20;
  for (let index = 0; index < count; index++) {
    const angle = Math.PI * 2 * index / count;
    const ringX = centerX + Math.sin(angle) * 0.46 * scale;
    const ringY = centerY + Math.cos(angle) * 0.46 * scale;
    box(ringX, ringY - 0.09 * scale, centerZ, 0.2 * scale, 0.2 * scale, 0.2 * scale, looks.leaves, { rz: -angle });
    if (index % 4 === 0) box(ringX, ringY - 0.04 * scale, centerZ + 0.12 * scale, 0.085 * scale, 0.085 * scale, 0.085 * scale, bulbs[index % bulbs.length]);
  }
  box(centerX - 0.11 * scale, centerY - 0.49 * scale, centerZ + 0.12 * scale, 0.25 * scale, 0.16 * scale, 0.1 * scale, looks.red, { rz: 0.25 });
  box(centerX + 0.11 * scale, centerY - 0.49 * scale, centerZ + 0.12 * scale, 0.25 * scale, 0.16 * scale, 0.1 * scale, looks.red, { rz: -0.25 });
}

function tree(batch, anchor, options, detail) {
  at(batch, anchor, box => {
    box(0, 0, 0, 0.94, 0.32, 0.94, looks.pot);
    box(0, 0.32, 0, 1.04, 0.1, 1.04, looks.gold);
    box(0, 0.42, 0, 0.4, 0.66, 0.4, looks.trunk);
    const widths = [3.9, 3.55, 3.15, 2.75, 2.35, 1.92, 1.47, 0.94];
    const perimeter = [[-0.28, 0.5], [0.28, 0.5], [0.5, 0.28], [0.5, -0.28], [0.28, -0.5], [-0.28, -0.5], [-0.5, -0.28], [-0.5, 0.28]];
    for (const [tier, width] of widths.entries()) {
      const bottom = 0.7 + tier * 0.58;
      const foliage = tier % 2 ? looks.leaves : looks.shade;
      box(0, bottom, 0, width, 0.46, width * 0.56, foliage);
      box(0, bottom, 0, width * 0.56, 0.46, width, foliage);
      box(0, bottom + 0.3, 0, width * 0.84, 0.42, width * 0.46, looks.leaves);
      box(0, bottom + 0.3, 0, width * 0.46, 0.42, width * 0.84, looks.leaves);
      for (const signX of [-1, 1]) for (const signZ of [-1, 1]) {
        box(signX * width * 0.32, bottom + 0.02, signZ * width * 0.32, width * 0.24, 0.38, width * 0.24, foliage);
        if (detail !== 'low') box(signX * width * 0.31, bottom + 0.36, signZ * width * 0.16, width * 0.24, 0.11, width * 0.24, looks.branch);
      }
      if (options.snowCaps) {
        box(-width * 0.23, bottom + 0.72, width * 0.08, width * 0.3, 0.045, width * 0.26, looks.snow);
        if (detail !== 'low') box(width * 0.09, bottom + 0.72, -width * 0.24, width * 0.21, 0.045, width * 0.24, looks.snow);
      }
      for (const [edge, from] of perimeter.entries()) {
        const to = perimeter[(edge + 1) % perimeter.length];
        const segments = detail === 'low' ? 1 : 3;
        const dx = (to[0] - from[0]) * width;
        const dz = (to[1] - from[1]) * width;
        for (let step = 0; step < segments; step++) {
          const fraction = (step + 0.5) / segments;
          const phase = (tier + edge) % 4;
          box((from[0] * width + dx * fraction) * 1.035, bottom + 0.19 + Math.abs(fraction - 0.5) * 0.18, (from[1] * width + dz * fraction) * 1.035, 0.032, 0.034, Math.hypot(dx, dz) * 1.06 / segments, bulbs[phase], { ry: Math.atan2(dx, dz), tag: wireTag(phase) });
        }
        if (detail !== 'low' || edge % 2 === tier % 2) {
          const ornamentX = (from[0] + to[0]) * width * 0.53;
          const ornamentZ = (from[1] + to[1]) * width * 0.53;
          const size = tier < 4 ? 0.16 : 0.12;
          box(ornamentX, bottom + 0.08, ornamentZ, size, size, size, bulbs[(tier + edge) % bulbs.length], { tag: `christmas:bulb:${(tier + edge) % 4}` });
          if (detail !== 'low') box(ornamentX, bottom + 0.08 + size, ornamentZ, 0.055, 0.045, 0.055, looks.gold);
        }
      }
    }
    box(0, 5.35, 0, 0.08, 0.28, 0.08, looks.gold);
    const pixels = ['0001000', '0011100', '1111111', '0111110', '0011100', '0110110', '0100010'];
    for (const [row, pattern] of pixels.entries()) {
      for (let column = 0; column < pattern.length; column++) {
        if (pattern[column] !== '1') continue;
      box((column - 3) * 0.13, 6.23 - row * 0.13, 0, 0.13, 0.13, 0.16, bulbs[0], { tag: 'christmas:star:0' });
      }
    }
    if (options.gifts) {
      gift(box, -1.6, 0, 1.65, 0.74, looks.red);
      gift(box, 1.55, 0, 1.7, 0.6, looks.teal);
      if (detail !== 'low') {
        gift(box, -1.55, 0, -1.62, 0.56, looks.gold);
        gift(box, 1.6, 0, -1.6, 0.68, looks.red);
      }
    }
  });
}

function dressTree(batch, tree, detail) {
  const low = detail === 'low', palm = tree.kind === 'palm';
  const cord = (from, to, phase) => {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, length = Math.hypot(dx, dy, dz);
    batch.box((from.x + to.x) / 2, (from.y + to.y) / 2 - 0.022, (from.z + to.z) / 2, 0.045, 0.045, length, bulbs[phase % 4],
      { shadow: false, order: 'YXZ', ry: Math.atan2(dx, dz), rx: -Math.asin(dy / length), tag: wireTag(phase) });
  };
  const bulb = (point, phase, size) => {
    batch.box(point.x, point.y - size - 0.05, point.z, size, size, size, bulbs[phase % 4], { shadow: false, tag: `christmas:bulb:${phase % 4}` });
    if (!low) batch.box(point.x, point.y - 0.055, point.z, 0.055, 0.065, 0.055, looks.gold, { shadow: false });
  };
  if (palm) {
    const steps = low ? 9 : 15;
    let previous;
    for (let step = 0; step <= steps; step++) {
      const progress = step / steps, angle = progress * Math.PI * 4;
      const point = { x: tree.x + Math.cos(angle) * 0.19 + (progress - 0.5) * tree.height * 0.055,
        y: tree.y + tree.height * (0.23 + progress * 0.69), z: tree.z + Math.sin(angle) * 0.19 };
      if (previous) cord(previous, point, Math.floor(step / 3));
      if (step % 3 === 0) bulb(point, step / 3, 0.11);
      previous = point;
    }
    for (const [index, tip] of tree.tips.entries()) {
      if (!low || index % 2 === 0) bulb(tip, index, 0.16);
    }
  } else {
    const halfX = tree.width / 2 + 0.08, halfZ = tree.depth / 2 + 0.08;
    const corners = [[-halfX, -halfZ], [halfX, -halfZ], [halfX, halfZ], [-halfX, halfZ]];
    for (const [side, start] of corners.entries()) {
      const end = corners[(side + 1) % 4], segments = low ? 2 : 4;
      let previous;
      for (let step = 0; step <= segments; step++) {
        const progress = step / segments;
        const point = { x: tree.crownX + start[0] + (end[0] - start[0]) * progress, z: tree.crownZ + start[1] + (end[1] - start[1]) * progress,
          y: tree.crownY + 0.18 - 0.42 * Math.sin(progress * Math.PI) };
        if (previous) cord(previous, point, side + step);
        if (step < segments) bulb(point, side + step, step === segments / 2 ? 0.25 : 0.17);
        previous = point;
      }
    }
  }
}

export function drawDecorations(batch, plan, options, detail) {
  for (const anchor of plan.trees) tree(batch, anchor, options, detail);
  for (const tree of plan.decoratedTrees || []) dressTree(batch, tree, detail);
  for (const [index, anchor] of plan.gifts.entries()) at(batch, anchor, box => gift(box, 0, 0, 0, 0.62, index % 2 ? looks.teal : looks.red));
  drawHouseDecorations(batch, plan, detail);
  for (const garland of plan.garlands) {
    const count = Math.min(detail === 'low' ? 48 : 96, Math.max(3, Math.ceil(garland.length / 0.16)));
    for (let index = 0; index <= count; index++) {
      const fraction = index / count;
      const centerX = garland.from.x + (garland.to.x - garland.from.x) * fraction;
      const centerZ = garland.from.z + (garland.to.z - garland.from.z) * fraction;
      const bottom = garland.from.y + (garland.to.y - garland.from.y) * fraction - Math.sin(fraction * Math.PI) * Math.min(0.6, garland.length * 0.08);
      batch.box(centerX, bottom, centerZ, 0.15, 0.12, 0.15, looks.leaves, { shadow: false });
      if (index % 3 === 0) batch.box(centerX, bottom - 0.12, centerZ, 0.14, 0.15, 0.14, bulbs[index % bulbs.length], { shadow: false, tag: bulbTag(index) });
    }
  }
}
