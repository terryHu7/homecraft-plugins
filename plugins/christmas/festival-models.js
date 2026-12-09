import { drawCocoaModel } from './cocoa-model.js';

const paint = tint => ({ tex: 'paint', tint });
const snow = paint(0xe8eeec), red = paint(0xb84442), gold = paint(0xd9b56b);
const coal = paint(0x263237), wood = { tex: 'log', tint: 0x76604c };

export function festivalModel(kind, detail = 'high', lanternColor = gold.tint) {
  const parts = [];
  const box = (x, y, z, w, h, d, look, tag = null) => parts.push({ x, y, z, w, h, d, look, tag });
  if (kind === 'candyCanes') {
    box(0, 0, 0, 0.42, 0.12, 0.42, coal);
    for (let stripe = 0; stripe < 12; stripe++) box(0, 0.12 + stripe * 0.155, 0, 0.18, 0.155, 0.18, stripe % 2 ? snow : red);
    box(0.1, 1.98, 0, 0.38, 0.18, 0.18, snow);
    box(0.32, 1.84, 0, 0.18, 0.28, 0.18, red);
    box(0.32, 1.65, 0, 0.04, 0.2, 0.04, gold);
    box(0.32, 1.38, 0, 0.3, 0.05, 0.3, coal);
    box(0.32, 1.43, 0, 0.21, 0.22, 0.21, { tex: 'paint', tint: lanternColor, emissive: 1.1 }, 'christmas:lantern:0');
    box(0.32, 1.65, 0, 0.3, 0.05, 0.3, coal);
    box(0.32, 1.46, 0.12, 0.04, 0.18, 0.04, coal);
    box(0.32, 1.46, -0.12, 0.04, 0.18, 0.04, coal);
    box(-0.12, 1.1, 0.12, 0.21, 0.14, 0.08, red);
    box(0.12, 1.1, 0.12, 0.21, 0.14, 0.08, red);
  } else if (kind === 'snowmen') {
    const figure = (offsetX, offsetZ, scale, scarf) => {
      const cube = (x, y, z, w, h, d, look) => box(offsetX + x * scale, y * scale, offsetZ + z * scale, w * scale, h * scale, d * scale, look);
      for (const [bottom, width, height] of [[0, 0.86, 0.62], [0.58, 0.64, 0.52], [1.07, 0.46, 0.43]]) {
        cube(0, bottom, 0, width * 0.72, height, width, snow);
        cube(0, bottom, 0, width, height * 0.84, width * 0.72, snow);
      }
      cube(-0.12, 1.31, 0.236, 0.055, 0.055, 0.025, coal);
      cube(0.12, 1.31, 0.236, 0.055, 0.055, 0.025, coal);
      cube(0, 1.21, 0.31, 0.09, 0.08, 0.18, paint(0xcc833f));
      cube(0, 1.03, 0, 0.68, 0.13, 0.68, scarf);
      cube(0.17, 0.78, 0.35, 0.14, 0.32, 0.055, scarf);
      cube(0, 0.82, 0.328, 0.065, 0.065, 0.025, coal);
      cube(0, 0.34, 0.44, 0.065, 0.065, 0.025, coal);
      cube(-0.52, 0.88, 0, 0.45, 0.07, 0.07, wood);
      cube(0.52, 0.88, 0, 0.45, 0.07, 0.07, wood);
      cube(0.69, 0.88, 0, 0.07, 0.23, 0.07, wood);
      cube(0, 1.5, 0, 0.65, 0.09, 0.65, coal);
      cube(0, 1.59, 0, 0.42, 0.25, 0.42, coal);
      cube(0, 1.6, 0, 0.43, 0.08, 0.43, scarf);
    };
    figure(0, 0, 1, red);
    figure(1.15, 0.3, 0.66, paint(0x467f7a));
    if (detail === 'high') figure(-1.12, 0.32, 0.54, gold);
  } else if (kind === 'cocoaStall') {
    drawCocoaModel(box, detail);
  } else if (kind === 'wishMailbox') {
    box(0, 0, 0, 0.55, 0.09, 0.55, coal);
    box(0, 0.09, 0, 0.16, 0.72, 0.16, red);
    box(0, 0.8, 0, 0.58, 0.57, 0.48, red);
    box(0, 1.37, 0, 0.66, 0.08, 0.56, snow);
    box(0, 1.18, 0.246, 0.37, 0.055, 0.025, coal);
    box(0, 0.9, 0.25, 0.25, 0.16, 0.025, snow);
    box(0, 0.965, 0.269, 0.06, 0.055, 0.015, gold);
    box(0.34, 1.02, 0, 0.04, 0.42, 0.045, gold);
    box(0.42, 1.32, 0, 0.16, 0.12, 0.045, red);
  } else if (kind === 'huntGifts') {
    box(0, 0, 0, 0.6, 0.48, 0.6, paint(0x467f7a));
    box(0, 0.48, 0, 0.65, 0.07, 0.65, red);
    box(0, 0, 0.306, 0.085, 0.55, 0.018, gold);
    box(0, 0, -0.306, 0.085, 0.55, 0.018, gold);
    box(0.306, 0, 0, 0.018, 0.55, 0.085, gold);
    box(-0.306, 0, 0, 0.018, 0.55, 0.085, gold);
    box(0, 0.55, 0, 0.65, 0.025, 0.085, gold);
    box(0, 0.55, 0, 0.085, 0.025, 0.65, gold);
    box(-0.09, 0.575, 0, 0.16, 0.09, 0.1, gold);
    box(0.09, 0.575, 0, 0.16, 0.09, 0.1, gold);
    const sparkle = { tex: 'paint', tint: 0xffcf55, emissive: 1.3 };
    box(0, 0.66, 0, 0.095, 0.32, 0.095, sparkle);
    box(0, 0.77, 0, 0.26, 0.10, 0.10, sparkle);
    box(0, 0.77, 0, 0.10, 0.10, 0.26, sparkle);
  }
  return parts;
}

export function festivalBounds(parts, anchor, margin = 0.15) {
  const bounds = { x0: Infinity, y0: Infinity, z0: Infinity, x1: -Infinity, y1: -Infinity, z1: -Infinity };
  const cosine = Math.cos(anchor.yaw), sine = Math.sin(anchor.yaw);
  for (const part of parts) {
    const x = anchor.x + part.x * anchor.scale * cosine + part.z * anchor.scale * sine;
    const z = anchor.z - part.x * anchor.scale * sine + part.z * anchor.scale * cosine;
    const halfX = (Math.abs(cosine) * part.w + Math.abs(sine) * part.d) * anchor.scale / 2;
    const halfZ = (Math.abs(sine) * part.w + Math.abs(cosine) * part.d) * anchor.scale / 2;
    bounds.x0 = Math.min(bounds.x0, x - halfX - margin); bounds.x1 = Math.max(bounds.x1, x + halfX + margin);
    bounds.z0 = Math.min(bounds.z0, z - halfZ - margin); bounds.z1 = Math.max(bounds.z1, z + halfZ + margin);
    bounds.y0 = Math.min(bounds.y0, anchor.y + part.y * anchor.scale);
    bounds.y1 = Math.max(bounds.y1, anchor.y + (part.y + part.h) * anchor.scale + margin);
  }
  return bounds;
}

export function drawFestival(batch, entries, detail) {
  for (const entry of entries) batch.at(entry.x, entry.y, entry.z, entry.yaw, () => {
    for (const part of festivalModel(entry.kind, detail, entry.lanternColor)) batch.box(part.x * entry.scale, part.y * entry.scale, part.z * entry.scale, part.w * entry.scale, part.h * entry.scale, part.d * entry.scale, part.look, { shadow: false, tag: entry.kind === 'huntGifts' ? entry.id : part.tag });
  });
}
