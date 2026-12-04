const paint = tint => ({ tex: 'paint', tint, emissive: 0.025 });
const red = paint(0xc64d4b), cream = paint(0xffedd3), dark = paint(0x302a2b), gold = paint(0xf0c46c);
const brown = paint(0xa47650), tan = paint(0xd7b68c), green = paint(0x368363);

export function drawPlush(batch, kind) {
  const box = (x, bottom, z, width, height, depth, look) => batch.box(x, bottom, z, width, height, depth, look, { shadow: false, tag: `christmas:plush:${kind}` });
  if (kind === 'santa') {
    box(0, 0.06, 0, 0.3, 0.26, 0.25, red);
    box(0, 0.08, 0, 0.34, 0.18, 0.22, red);
    box(0, 0.08, 0.134, 0.31, 0.06, 0.035, dark);
    box(0, 0.085, 0.158, 0.075, 0.055, 0.02, gold);
    box(0, 0.285, 0, 0.3, 0.21, 0.26, cream);
    box(0, 0.37, 0.145, 0.21, 0.095, 0.045, paint(0xe8b494));
    box(0, 0.29, 0.16, 0.29, 0.09, 0.07, cream);
    box(0, 0.245, 0.16, 0.21, 0.08, 0.08, cream);
    box(0, 0.215, 0.16, 0.12, 0.065, 0.07, cream);
    box(0, 0.36, 0.19, 0.065, 0.055, 0.055, paint(0xe4a98a));
    box(0, 0.475, 0, 0.34, 0.045, 0.29, cream);
    box(0, 0.52, 0, 0.27, 0.07, 0.24, red);
    box(0.045, 0.585, 0, 0.18, 0.055, 0.18, red);
    box(0.14, 0.54, 0, 0.08, 0.08, 0.09, cream);
    for (const side of [-1, 1]) {
      box(side * 0.075, 0.405, 0.175, 0.025, 0.025, 0.018, dark);
      box(side * 0.18, 0.13, 0, 0.09, 0.16, 0.12, red);
      box(side * 0.18, 0.115, 0.015, 0.095, 0.055, 0.13, cream);
      box(side * 0.095, 0, 0.04, 0.12, 0.075, 0.21, dark);
    }
  } else if (kind === 'reindeer') {
    box(0, 0.07, 0, 0.28, 0.24, 0.24, brown);
    box(0, 0.10, 0.13, 0.16, 0.16, 0.045, tan);
    box(0, 0.30, 0, 0.32, 0.22, 0.25, brown);
    box(0, 0.315, 0.145, 0.21, 0.10, 0.10, tan);
    box(0, 0.355, 0.205, 0.065, 0.055, 0.035, red);
    box(0, 0.27, 0, 0.31, 0.045, 0.27, red);
    box(0.07, 0.17, 0.15, 0.065, 0.13, 0.03, red);
    for (const side of [-1, 1]) {
      box(side * 0.09, 0.43, 0.13, 0.03, 0.035, 0.02, dark);
      box(side * 0.21, 0.44, 0, 0.13, 0.07, 0.12, brown);
      box(side * 0.21, 0.455, 0.063, 0.07, 0.035, 0.018, tan);
      box(side * 0.105, 0.50, -0.035, 0.035, 0.14, 0.035, tan);
      box(side * 0.145, 0.57, -0.035, 0.105, 0.03, 0.035, tan);
      box(side * 0.19, 0.59, -0.035, 0.03, 0.06, 0.035, tan);
      box(side * 0.12, 0, 0.075, 0.13, 0.10, 0.21, brown);
      box(side * 0.12, 0.005, 0.18, 0.13, 0.075, 0.05, dark);
      box(side * 0.175, 0.13, 0, 0.075, 0.15, 0.10, brown);
    }
  } else if (kind === 'tree') {
    box(0, 0, 0, 0.19, 0.10, 0.18, brown);
    for (let tier = 0; tier < 3; tier++) {
      const width = 0.39 - tier * 0.09, bottom = 0.075 + tier * 0.13;
      box(0, bottom, 0, width, 0.09, width * 0.7, green);
      box(0, bottom + 0.08, 0, width - 0.065, 0.07, width * 0.58, green);
      box(-width * 0.23, bottom + 0.035, width * 0.36, 0.04, 0.04, 0.03, tier % 2 ? gold : red);
      box(width * 0.23, bottom + 0.065, width * 0.36, 0.04, 0.04, 0.03, tier % 2 ? red : gold);
    }
    box(0, 0.49, 0, 0.045, 0.13, 0.055, gold);
    box(0, 0.53, 0, 0.13, 0.045, 0.055, gold);
    for (const side of [-1, 1]) box(side * 0.055, 0.21, 0.15, 0.025, 0.03, 0.02, dark);
    box(0, 0.17, 0.15, 0.045, 0.02, 0.02, dark);
  }
}
