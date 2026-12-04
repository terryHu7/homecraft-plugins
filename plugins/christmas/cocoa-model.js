export const COCOA_STALL = Object.freeze({ front: 2, rear: 2.7, clearing: 2.5, mugY: 0.95, mugTop: 1.19, mugZ: 0.36, mugXs: Object.freeze([-0.3, 0.08]) });

const letters = {
  C: ['0111', '1000', '1000', '1000', '1000', '1000', '0111'],
  O: ['0110', '1001', '1001', '1001', '1001', '1001', '0110'],
  F: ['1111', '1000', '1000', '1110', '1000', '1000', '1000'],
  E: ['1111', '1000', '1000', '1110', '1000', '1000', '1111'],
};

export function drawCocoaModel(box, detail) {
  const paint = (tint, emissive = 0.02) => ({ tex: 'paint', tint, emissive });
  const red = paint(0xad292f), cream = paint(0xffe7b0, 0.12), snow = paint(0xf0f3ef);
  const pine = paint(0x24583d), gold = paint(0xd5a74c), dark = paint(0x26312d);
  const oak = { tex: 'oak', tint: 0xba9570, emissive: 0.02 }, walnut = { tex: 'wood_panel', tint: 0x71523a, emissive: 0.02 };
  const metal = { tex: 'stainless', tint: 0x9faaa8, emissive: 0.02 };
  box(0, 0.04, 0.16, 2.9, 0.12, 1.02, walnut);
  box(0, 0.16, 0.16, 2.8, 0.67, 0.92, red);
  box(0, 0.83, 0.16, 3.16, 0.12, 1.14, oak);
  box(0, 0.2, 0.64, 2.8, 0.06, 0.06, gold);
  box(0, 0.72, 0.64, 2.8, 0.06, 0.06, gold);
  for (const side of [-1, 1]) {
    box(side * 1.3, 0.16, 0.64, 0.07, 0.67, 0.06, oak);
    box(side * 1.42, 0, -0.65, 0.16, 2.7, 0.16, walnut);
    for (let stripe = 0; stripe < 12; stripe++) box(side * 1.42, stripe * 0.22, 0.63, 0.18, 0.22, 0.18, stripe % 2 ? snow : red);
    box(side * 1.42, 0, 0.63, 0.28, 0.13, 0.28, gold);
    box(side * 1.42, 2.55, 0, 0.2, 0.13, 1.5, walnut);
  }
  box(0, 2.65, 0, 3.6, 0.12, 2.12, red);
  for (let tier = 0; tier < 4; tier++) {
    const depth = 2.12 - tier * 0.46;
    box(0, 2.77 + tier * 0.12, 0, 3.6, 0.12, depth, red);
    box(0, 2.86 + tier * 0.12, 0, 3.48, 0.045, depth - 0.07, snow);
  }
  const cupIcon = (centerX, bottom, front, size, direction = 1) => {
    box(centerX, bottom, front, size * 0.62, size * 0.52, 0.035, cream);
    box(centerX, bottom - size * 0.09, front, size * 0.9, size * 0.07, 0.035, gold);
    box(centerX + direction * size * 0.42, bottom + size * 0.08, front, size * 0.22, size * 0.3, 0.035, cream);
    box(centerX + direction * size * 0.42, bottom + size * 0.15, front + direction * 0.02, size * 0.1, size * 0.16, 0.015, pine);
    for (const offset of [-0.16, 0.16]) box(centerX + offset * size, bottom + size * 0.65, front, size * 0.07, size * 0.22, 0.035, cream);
  };
  for (const direction of [-1, 1]) {
    box(0, 2.26, direction * 1.02, 3.18, 0.51, 0.13, gold);
    box(0, 2.3, direction * 1.095, 3.08, 0.43, 0.035, pine);
    const word = 'COFFEE', unit = 0.049;
    for (let letterIndex = 0; letterIndex < word.length; letterIndex++) {
      const glyph = letters[word[letterIndex]];
      for (let row = 0; row < glyph.length; row++) {
        for (const run of glyph[row].matchAll(/1+/g)) {
          const centerX = -0.59 + (letterIndex * 5 + run.index + run[0].length / 2) * unit;
          box(centerX * direction, 2.35 + (6 - row) * unit, direction * 1.13, run[0].length * unit, unit, 0.026, cream, 'christmas:cocoa:letter');
        }
      }
    }
    cupIcon(-1.03 * direction, 2.37, direction * 1.13, 0.38, direction);
    for (let branch = 0; branch < 9; branch++) {
      const x = (branch - 4) * 0.37, y = 2.18 - (1 - Math.abs(branch - 4) / 4) * 0.12;
      box(x, y, direction * 1.07, 0.44, 0.12, 0.15, pine);
      if (detail === 'high' || branch % 2 === 0) {
        const tint = [0xffc75d, 0xee5f51, 0x6fb7ed, 0x8ed38a][branch % 4];
        box(x, y - 0.1, direction * 1.12, 0.09, 0.12, 0.09, paint(tint, 1.1), `christmas:bulb:${branch % 4}:cocoa`);
      }
    }
    box(-0.12, 3.17, direction * 0.25, 0.22, 0.18, 0.1, red);
    box(0.12, 3.17, direction * 0.25, 0.22, 0.18, 0.1, red);
    box(0, 3.12, direction * 0.28, 0.1, 0.24, 0.12, gold);
  }
  box(0, 3.27, 0, 0.11, 0.37, 0.11, paint(0xffcf65, 0.7), 'christmas:star:0:cocoa');
  box(0, 3.4, 0, 0.33, 0.1, 0.1, paint(0xffcf65, 0.7));
  box(0, 0.28, 0.68, 0.96, 0.41, 0.055, pine);
  cupIcon(0, 0.36, 0.73, 0.4);
  box(-0.94, 0.95, -0.05, 0.73, 0.08, 0.6, dark);
  box(-0.94, 1.03, -0.19, 0.68, 0.5, 0.32, metal);
  box(-0.94, 1.53, -0.1, 0.78, 0.06, 0.53, red);
  box(-0.94, 1.2, -0.015, 0.54, 0.22, 0.035, dark);
  for (const tap of [-1.11, -0.8]) {
    box(tap, 1.14, 0.045, 0.07, 0.2, 0.14, metal);
    box(tap, 1.38, 0.02, 0.06, 0.06, 0.035, cream);
  }
  for (const mugX of COCOA_STALL.mugXs) {
    box(mugX, COCOA_STALL.mugY, COCOA_STALL.mugZ, 0.22, 0.24, 0.22, snow);
    box(mugX, COCOA_STALL.mugTop, COCOA_STALL.mugZ, 0.17, 0.013, 0.17, paint(0x59362a));
    box(mugX + 0.15, 1, COCOA_STALL.mugZ, 0.12, 0.13, 0.075, red);
    box(mugX, 1.01, COCOA_STALL.mugZ + 0.115, 0.1, 0.08, 0.015, red);
  }
  box(0.86, 0.95, 0.27, 0.69, 0.045, 0.53, cream);
  for (const cookieX of [0.65, 0.89, 1.1]) for (const cookieZ of [0.12, 0.38]) {
    box(cookieX, 0.995, cookieZ, 0.16, 0.04, 0.16, paint(0xc99757));
    if (detail === 'high') box(cookieX, 1.035, cookieZ, 0.04, 0.015, 0.04, dark);
  }
  for (const side of [-1, 1]) {
    box(side * 1.33, 0, -0.52, 0.55, 0.38, 0.55, side < 0 ? pine : red);
    box(side * 1.33, 0.38, -0.52, 0.6, 0.07, 0.6, side < 0 ? pine : red);
    box(side * 1.33, 0.45, -0.52, 0.6, 0.025, 0.09, gold);
    box(side * 1.33, 0, -0.81, 0.09, 0.45, 0.025, gold);
  }
}
