const originalLights = new WeakMap();

export const baseLightColors = mesh => originalLights.get(mesh)?.colors || mesh.instanceColor.array;

export function bulbBrightness(seconds, phase, reducedMotion = false) {
  if (reducedMotion) return 1;
  const wave = 0.5 + 0.5 * Math.sin(seconds * Math.PI * 2 / 4.8 - phase * Math.PI / 2);
  return 0.08 + 0.92 * wave * wave;
}

export function alternatingBrightness(seconds, phase, reducedMotion = false) {
  if (reducedMotion) return 1;
  const position = ((seconds / 1.2) % 4 + 4) % 4, group = ((phase % 4) + 4) % 4;
  const current = Math.floor(position), blend = Math.min(1, (position - current) / 0.2);
  const smooth = blend * blend * (3 - 2 * blend);
  return 0.08 + 0.92 * (group === current ? smooth : group === (current + 3) % 4 ? 1 - smooth : 0);
}

export function createTreeLights(meshes, enabled, reducedMotion) {
  const groups = [];
  let elapsed = 0;
  for (const mesh of meshes) {
    const emission = mesh.geometry.getAttribute('iEmissive');
    if (!emission || !mesh.instanceColor) continue;
    let original = originalLights.get(mesh);
    if (!original) {
      original = { emission: emission.array.slice(), colors: mesh.instanceColor.array.slice() };
      originalLights.set(mesh, original);
    }
    const bulbs = [];
    for (const [index, tag] of (mesh.userData.tags || []).entries()) {
      if (typeof tag !== 'string' || !/^christmas:(bulb|wire|lantern|star):/.test(tag)) continue;
      const offset = index * 3;
      bulbs.push({ index, phase: Number(tag.split(':')[2]) || 0, lantern: tag.startsWith('christmas:lantern:'), alternating: /:(portal|sleigh)$/.test(tag), red: original.colors[offset], green: original.colors[offset + 1], blue: original.colors[offset + 2] });
    }
    groups.push({ mesh, emission, bulbs, original });
  }
  let night = null;
  function update(seconds, isNight = false, clock) {
    const moodChanged = night !== !!isNight;
    night = !!isNight;
    elapsed = Number.isFinite(clock) ? clock : elapsed + Math.min(0.25, Math.max(0, Number.isFinite(seconds) ? seconds : 0));
    for (const group of groups) {
      if (moodChanged) for (let index = 0; index < group.emission.array.length; index++) group.emission.array[index] = Math.max(group.original.emission[index], night ? 0.12 : 0);
      for (const bulb of group.bulbs) {
        const brightness = (bulb.alternating ? alternatingBrightness : bulbBrightness)(elapsed, bulb.phase, reducedMotion || !enabled);
        const level = bulb.lantern ? 0.96 + brightness * 0.04 : brightness;
        const tint = bulb.lantern ? 1 : bulb.alternating ? 0.26 + 0.74 * brightness : 0.43 + 0.57 * brightness;
        const offset = bulb.index * 3;
        group.emission.array[bulb.index] = level * (night ? 2.8 : 1.1);
        group.mesh.instanceColor.array[offset] = bulb.red * tint;
        group.mesh.instanceColor.array[offset + 1] = bulb.green * tint;
        group.mesh.instanceColor.array[offset + 2] = bulb.blue * tint;
      }
      group.emission.needsUpdate = true;
      group.mesh.instanceColor.needsUpdate = true;
    }
  }
  update(0);
  return { update, getState: () => ({ enabled, bulbs: groups.reduce((count, group) => count + group.bulbs.length, 0), period: 4.8, reducedMotion, elapsed, night, minimum: (night ? 2.8 : 1.1) * (reducedMotion || !enabled ? 1 : 0.08) }) };
}
