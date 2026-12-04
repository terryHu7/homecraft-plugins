export function createMagicAppearance(meshes) {
  const originals = new Map(), clones = new Map();
  let active = false;
  function materialFor(material) {
    if (!clones.has(material)) {
      const clone = material.clone();
      clone.onBeforeCompile = material.onBeforeCompile;
      clone.customProgramCacheKey = material.customProgramCacheKey.bind(material);
      clone.depthTest = false; clone.depthWrite = false;
      clone.transparent = true; clone.opacity = 0.9;
      clones.set(material, clone);
    }
    return clones.get(material);
  }
  return {
    setActive(value) {
      if (active === !!value) return;
      active = !!value;
      for (const mesh of meshes) {
        if (!originals.has(mesh)) originals.set(mesh, { material: mesh.material, renderOrder: mesh.renderOrder });
        const original = originals.get(mesh);
        mesh.material = active ? (Array.isArray(original.material) ? original.material.map(materialFor) : materialFor(original.material)) : original.material;
        mesh.renderOrder = active ? 50 : original.renderOrder;
      }
    },
    dispose() {
      for (const [mesh, original] of originals) { mesh.material = original.material; mesh.renderOrder = original.renderOrder; }
      for (const clone of clones.values()) clone.dispose();
      originals.clear(); clones.clear(); active = false;
    },
  };
}
