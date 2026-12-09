const paint = tint => ({ tex: 'paint', tint });
const fur = paint(0xfff2d8), silver = paint(0xdcd4c4), skin = paint(0xe8b594), rose = paint(0xd98d79);
const boots = paint(0x382c30), belt = paint(0x503438), brass = paint(0xe5b763), eyes = paint(0x332c31);
export const SANTA_HIP = 0.79, SANTA_SHOULDER = 1.57, RESIDENT_HEIGHT = 2.2;

export function santaModel(detail = 'high', tallHat = true, seated = false) {
  const parts = [], coat = paint(0xbb303d), shade = paint(0x902734);
  const trousers = paint(0x863442);
  const box = (x, y, z, w, h, d, look, tag = null) => parts.push({ x, y, z, w, h, d, look, tag });
  const upper = (x, y, z, w, h, d, look, tag) => box(x, y + (seated ? 0.19 : 0), z, w, h, d, look, tag);
  for (const side of [-1, 1]) {
    const leg = `santa:leg:${side}`, arm = `santa:arm:${side}`;
    if (seated) {
      box(side * 0.24, 0.82, 0.22, 0.32, 0.28, 0.71, trousers);
      box(side * 0.24, 0.55, 0.5, 0.29, 0.36, 0.32, trousers);
      box(side * 0.24, 0.5, 0.58, 0.32, 0.2, 0.49, boots);
    } else {
      box(side * 0.22, 0.18, -0.015, 0.32, 0.65, 0.36, trousers, leg);
      box(side * 0.22, 0.05, 0, 0.33, 0.27, 0.37, boots, leg);
      box(side * 0.22, 0, 0.08, 0.35, 0.13, 0.52, boots, leg);
    }
    upper(side * 0.5, 1.23, -0.01, 0.29, 0.34, 0.36, coat, arm);
    upper(side * 0.55, seated ? 1.19 : 0.99, seated ? 0.18 : 0.025, 0.23, seated ? 0.2 : 0.27, seated ? 0.49 : 0.30, shade, arm);
    upper(side * 0.55, seated ? 1.18 : 0.96, seated ? 0.38 : 0.03, 0.25, 0.11, 0.32, fur, arm);
    upper(side * 0.55, seated ? 1.19 : 0.86, seated ? 0.49 : 0.075, 0.22, 0.15, 0.24, belt, arm);
  }
  upper(0, 0.73, 0, 0.88, 0.43, 0.63, shade);
  upper(0, 0.75, 0.025, 0.94, 0.11, 0.68, fur);
  upper(0, 0.86, 0.055, 1.03, 0.52, 0.73, coat);
  upper(0, 0.96, 0.10, 1.1, 0.29, 0.8, coat, 'santa:belly');
  upper(0, 0.93, 0.40, 0.72, 0.35, 0.36, coat, 'santa:belly');
  upper(0, 1.26, 0, 0.92, 0.33, 0.66, coat);
  upper(0, 0.96, 0.11, 1.11, 0.115, 0.8, belt);
  upper(0, 0.96, 0.52, 0.74, 0.115, 0.105, belt);
  upper(0, 0.95, 0.584, 0.22, 0.145, 0.04, brass);
  upper(0, 0.987, 0.609, 0.11, 0.07, 0.016, belt);
  upper(0, 1.54, 0.02, 0.38, 0.14, 0.36, skin);
  upper(0, 1.61, 0.04, 0.54, 0.45, 0.47, skin);
  upper(0, 1.98, -0.015, 0.55, 0.10, 0.47, silver);
  for (const side of [-1, 1]) {
    upper(side * 0.24, 1.76, 0.16, 0.13, 0.15, 0.18, skin);
    upper(side * 0.18, 1.77, 0.288, 0.11, 0.08, 0.047, rose);
    upper(side * 0.117, 1.88, 0.282, 0.052, 0.061, 0.025, eyes);
    upper(side * 0.123, 1.962, 0.273, 0.135, 0.039, 0.052, fur);
    upper(side * 0.247, 1.80, -0.02, 0.075, 0.20, 0.39, silver);
  }
  upper(0, 1.80, 0.31, 0.13, 0.115, 0.14, rose);
    upper(0, 1.58, 0.258, 0.54, 0.175, 0.23, silver, 'santa:beard');
    upper(0, 1.45, 0.303, 0.43, 0.20, 0.24, fur, 'santa:beard');
    upper(0, 1.33, 0.331, 0.28, 0.17, 0.21, silver, 'santa:beard');
    for (const side of [-1, 1]) upper(side * 0.116, 1.717, 0.357, 0.225, 0.10, 0.15, fur, 'santa:beard');
  if (tallHat) {
    upper(0, 2.04, 0.02, 0.62, 0.13, 0.56, fur);
    upper(0, 2.17, 0.01, 0.53, 0.2, 0.48, coat);
    upper(0.06, 2.37, 0.015, 0.40, 0.145, 0.37, coat);
    upper(0.186, 2.46, 0.025, 0.29, 0.12, 0.26, coat);
    upper(0.303, 2.38, 0.035, 0.16, 0.14, 0.18, shade);
    upper(0.326, 2.29, 0.04, 0.20, 0.16, 0.20, fur);
  } else {
    upper(0, 2.0, 0.01, 0.60, 0.08, 0.55, fur);
    upper(0.025, 2.08, 0.01, 0.51, 0.11, 0.47, coat);
    upper(0.24, 2.05, -0.01, 0.16, 0.12, 0.16, fur);
  }
  if (detail !== 'low') {
    for (const side of [-1, 1]) upper(side * 0.13, 1.49, 0.424, 0.075, 0.16, 0.027, silver, 'santa:beard');
    upper(0, 1.15, 0.576, 0.065, 0.065, 0.023, brass);
  }
  return parts;
}

export function drawSanta(batch, detail, tallHat = true, seated = false) {
  const scale = seated ? 1.12 : 1;
  for (const part of santaModel(detail, tallHat, seated)) batch.box(part.x * scale, part.y * scale, part.z * scale, part.w * scale, part.h * scale, part.d * scale, part.look, { shadow: false, tag: part.tag });
}
