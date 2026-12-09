export const LANTERN_COLORS = Object.freeze([0xff6579, 0x69e79b, 0x71b6ff, 0xffd66d, 0xc799ff, 0x67e5e0]);

export function assignLanternColors(entries, random = Math.random) {
  const palette = [...LANTERN_COLORS];
  for (let index = palette.length - 1; index > 0; index--) {
    const sample = random(), other = Math.min(index, Math.max(0, Math.floor((Number.isFinite(sample) ? sample : 0) * (index + 1))));
    [palette[index], palette[other]] = [palette[other], palette[index]];
  }
  let index = 0;
  for (const entry of entries) if (entry.kind === 'candyCanes') {
    if (!LANTERN_COLORS.includes(entry.lanternColor)) entry.lanternColor = palette[index % palette.length];
    index++;
  }
}
