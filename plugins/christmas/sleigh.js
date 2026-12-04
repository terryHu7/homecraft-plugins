const paint = (tint, emissive = 0) => ({ tex: 'paint', tint, emissive });
const red = paint(0xb83f3d), white = paint(0xf3eedc), gold = paint(0xd4aa55);
const dark = paint(0x342b29), skin = paint(0xd8a683), brown = paint(0x886044), antler = paint(0xbd9a6d);
export const RIDER_SEAT = Object.freeze({ z: -0.15, top: 0.85, footrestFront: 0.85 });
export const REINDEER_CENTERS = Object.freeze([2, 4.35]);

export function drawSleigh(batch, detail, withSanta = true) {
  const box = (x, y, z, width, height, depth, look, rotation = {}) => batch.box(x, y, z, width, height, depth, look, { ...rotation, shadow: false });
  box(0, 0.38, -1.05, 1.55, 0.22, 2.6, red);
  if (!withSanta) box(0, 0.38, 0.55, 1.55, 0.22, 0.6, red);
  box(0, 0.62, -2.24, 1.58, 0.86, 0.18, red);
  box(0, 1.43, -2.24, 1.65, 0.1, 0.22, gold);
  box(0, RIDER_SEAT.top - 0.22, withSanta ? -1.28 : RIDER_SEAT.z, 1.22, 0.22, 1.22, dark);
  for (const sign of [-1, 1]) {
    box(sign * 0.77, 0.58, withSanta ? -1.05 : -0.75, 0.14, 0.52, withSanta ? 2.6 : 3.2, red);
    box(sign * 0.78, 1.1, withSanta ? -1.05 : -0.75, 0.16, 0.08, withSanta ? 2.6 : 3.2, gold);
    box(sign * 0.65, 0, -0.82, 0.12, 0.1, 3.5, gold);
    box(sign * 0.65, 0.1, 0.85, 0.12, 0.22, 0.28, gold);
    box(sign * 0.65, 0.3, 1.02, 0.12, 0.25, 0.18, gold);
    for (const z of [-1.9, -0.1]) box(sign * 0.65, 0.1, z, 0.1, 0.3, 0.1, dark);
    const colors = [0xff6258, 0x6eb9ff, 0xffd46c, 0x68d39a];
    for (let index = 0; index < 8; index++) {
      const z = -2.12 + index * (withSanta ? 0.31 : 0.4), phase = index % 4;
      box(sign * 0.845, 1.12, z, 0.025, 0.035, 0.32, dark);
      box(sign * 0.86, 1.02, z, 0.12, 0.13, 0.12, paint(colors[phase], 1.1), { tag: `christmas:bulb:${phase}:sleigh` });
    }
  }
  for (let index = 0; index < 5; index++) box(-0.6 + index * 0.3, 1.33, -2.36, 0.12, 0.12, 0.10, paint([0xff6258, 0x6eb9ff, 0xffd46c, 0x68d39a][index % 4], 1.1), { tag: `christmas:bulb:${index % 4}:sleigh` });
  if (withSanta) drawSanta({ box: (x, y, z, ...values) => batch.box(x, y, z - 1.2, ...values) }, detail, true, true);
  box(-0.39, 0.65, -1.9, 0.44, 0.58, 0.4, paint(0x487c65));
  box(-0.39, 0.66, -1.9, 0.08, 0.6, 0.43, gold);
  for (const [index, z] of REINDEER_CENTERS.entries()) {
    const shade = index ? paint(0x9c7351) : brown;
    box(0, 0.62, z, 0.52, 0.58, 1.12, shade);
    box(0, 1.03, z + 0.43, 0.3, 0.6, 0.32, shade);
    box(0, 1.4, z + 0.6, 0.38, 0.38, 0.53, shade);
    box(0, 1.41, z + 0.89, 0.26, 0.22, 0.23, antler);
    box(0, 1.46, z + 1.02, 0.14, 0.13, 0.11, index ? dark : paint(0xe15749, 0.9));
    box(0, 0.96, z, 0.56, 0.1, 0.18, red);
    for (const sign of [-1, 1]) {
      for (const offset of [-0.36, 0.36]) {
        const tag = `christmas:deer-leg:${index}:${sign}:${offset}`;
        box(sign * 0.19, 0.12, z + offset, 0.11, 0.58, 0.12, brown, { tag });
        box(sign * 0.19, 0.04, z + offset + 0.025, 0.13, 0.12, 0.18, dark, { tag });
      }
      box(sign * 0.25, 1.61, z + 0.45, 0.23, 0.13, 0.13, brown);
      box(sign * 0.13, 1.76, z + 0.44, 0.075, 0.6, 0.075, antler);
      box(sign * 0.24, 1.96, z + 0.44, 0.3, 0.065, 0.075, antler);
      box(sign * 0.35, 2.01, z + 0.44, 0.065, 0.24, 0.075, antler);
      box(sign * 0.36, 1.04, z - 1.15, 0.025, 0.025, 2.1, gold);
      if (detail !== 'low') box(sign * 0.2, 1.59, z + 0.86, 0.025, 0.05, 0.05, dark);
    }
  }
  const count = detail === 'low' ? 5 : 12;
  for (let index = 0; index < count; index++) {
    const x = Math.sin(index * 2.4) * 0.85;
    const y = 0.35 + index % 3 * 0.24;
    const z = -3 - index * 0.26;
    box(x, y, z, 0.16, 0.055, 0.055, paint(0xe8dfb4, 0.8));
    box(x, y - 0.05, z, 0.055, 0.16, 0.055, paint(0xe8dfb4, 0.8));
  }
}

export function drawDeliveryGift(batch) {
  const box = (x, y, z, width, height, depth, look) => batch.box(x, y, z, width, height, depth, look, { shadow: false });
  box(0, -0.27, 0, 0.58, 0.54, 0.58, red);
  box(0, 0.27, 0, 0.63, 0.09, 0.63, red);
  box(0, -0.27, 0, 0.1, 0.64, 0.65, gold);
  box(0, -0.27, 0, 0.65, 0.64, 0.1, gold);
  box(-0.1, 0.37, 0, 0.22, 0.13, 0.1, gold);
  box(0.1, 0.37, 0, 0.22, 0.13, 0.1, gold);
}
import { drawSanta } from './santa-model.js';
