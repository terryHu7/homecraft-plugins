import { createSantaParts } from './outfit.js';

const snow = { tex: 'paint', tint: 0xf3f6f4 };
const ice = { tex: 'paint', tint: 0xcbdedc };
const coal = { tex: 'paint', tint: 0x29343a };
const ribbon = { tex: 'paint', tint: 0xb73f3c };
const carrot = { tex: 'paint', tint: 0xed923e };
const green = { tex: 'paint', tint: 0x3d7059 };

export function createSnowmanParts(character, { clothing = true, hat = true } = {}) {
  const clothes = createSantaParts(character);
  const head = character?.getAnchor('head');
  if (!clothes.length || !head) return [];
  const target = (kind, boxes, slot) => ({ anchor: head, kind, boxes, slot, width: 1, depth: 1 });
  const targets = [];
  if (clothing) {
    for (const item of clothes) {
      item.kind = item.kind.replace('outfit:', 'snowman:');
      item.boxes = item.boxes.map(piece => [...piece.slice(0, 6), piece[6].tint === 0xb73f3c ? snow : piece[6].tint === 0xf2eee1 ? ribbon : ice]);
      if (item.kind.startsWith('snowman:sleeve')) item.boxes.push([0, -0.64, 0, 0.25, 0.14, 0.25, snow]);
      if (item.kind.startsWith('snowman:forearmSleeve')) item.boxes.push([0, -0.35, 0, 0.25, 0.14, 0.25, snow]);
      if (item.kind === 'snowman:coat') item.boxes = [
        [0, -0.345, 0, 0.49, 0.70, 0.27, snow],
        [0, -0.30, 0, 0.53, 0.39, 0.30, snow],
        [0, 0.25, 0, 0.51, 0.105, 0.30, ribbon],
        [-0.13, -0.02, 0.167, 0.09, 0.33, 0.035, ribbon],
        [-0.13, -0.035, 0.17, 0.09, 0.045, 0.04, ice],
        [0, 0.08, 0.162, 0.055, 0.055, 0.026, coal],
        [0, -0.10, 0.17, 0.055, 0.055, 0.026, coal],
        [0, -0.27, 0.17, 0.055, 0.055, 0.026, coal],
      ];
      targets.push(item);
    }
    targets.push(target('snowman:face', [
      [0, -0.04, 0, 0.54, 0.54, 0.54, snow],
      [-0.12, 0.27, 0.277, 0.065, 0.065, 0.025, coal],
      [0.12, 0.27, 0.277, 0.065, 0.065, 0.025, coal],
      [0, 0.17, 0.32, 0.10, 0.085, 0.12, carrot],
      [0, 0.18, 0.405, 0.055, 0.055, 0.07, carrot],
      [-0.12, 0.10, 0.277, 0.035, 0.035, 0.025, coal],
      [-0.06, 0.065, 0.277, 0.035, 0.035, 0.025, coal],
      [0, 0.05, 0.277, 0.035, 0.035, 0.025, coal],
      [0.06, 0.065, 0.277, 0.035, 0.035, 0.025, coal],
      [0.12, 0.10, 0.277, 0.035, 0.035, 0.025, coal],
    ], 'clothing'));
  }
  if (hat) targets.push(target('snowman:hat', [
    [0, 0.505, 0, 0.66, 0.065, 0.61, coal],
    [0, 0.57, 0, 0.43, 0.28, 0.43, coal],
    [0, 0.58, 0, 0.445, 0.07, 0.445, ribbon],
    [0.15, 0.63, 0.232, 0.10, 0.045, 0.025, green],
    [0.12, 0.61, 0.25, 0.04, 0.04, 0.035, ribbon],
  ], 'hat'));
  return targets;
}
