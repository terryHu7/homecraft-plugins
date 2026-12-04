import * as THREE from 'three';
import { REINDEER_CENTERS } from './sleigh.js';

export function reindeerStride(phase, deer, side, offset) {
  return Math.sin(phase + deer * 0.7 + (side * offset > 0 ? Math.PI : 0)) * 0.62;
}

export function createReindeerGait(mesh, reducedMotion = false) {
  const bindings = [], rotation = new THREE.Matrix4(), transform = new THREE.Matrix4();
  for (const [index, tag] of (mesh.userData.tags || []).entries()) {
    if (!tag?.startsWith('christmas:deer-leg:')) continue;
    const [, , deer, side, offset] = tag.split(':').map((value, position) => position > 1 ? Number(value) : value);
    const local = new THREE.Matrix4(); mesh.getMatrixAt(index, local);
    bindings.push({ index, local, deer, side, offset, x: side * 0.19, y: 0.7, z: REINDEER_CENTERS[deer] + offset });
  }
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  let phase = 0, strength = 0;
  return {
    update(seconds, speed) {
      const delta = Math.max(0, Math.min(0.1, Number.isFinite(seconds) ? seconds : 0));
      const target = reducedMotion ? 0 : Math.min(1, Math.abs(speed) / 2);
      if (target === 0 && strength === 0) return;
      strength += Math.max(-delta * 5, Math.min(delta * 5, target - strength));
      phase += delta * (6 + Math.min(14, Math.abs(speed)) * 0.6);
      for (const limb of bindings) {
        rotation.makeRotationX(reindeerStride(phase, limb.deer, limb.side, limb.offset) * strength);
        transform.makeTranslation(limb.x, limb.y, limb.z).multiply(rotation);
        rotation.makeTranslation(-limb.x, -limb.y, -limb.z);
        transform.multiply(rotation).multiply(limb.local);
        mesh.setMatrixAt(limb.index, transform);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    getState() { return { limbs: bindings.length, phase, strength }; },
  };
}
