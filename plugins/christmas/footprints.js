import * as THREE from 'three';
import * as layout from '@world/layout.js';
import { createFootprintTrail, snowyGround } from './footprint-state.js';

export function createSnowFootprints(host, root, detail) {
  const context = { layout, grid: host.world.grid, nav: host.nav, uniforms: host.world.materials.uniforms };
  const trail = createFootprintTrail(detail === 'low' ? 12 : 32, (player, x, z) => snowyGround(context, player, x, z));
  const geometry = new THREE.PlaneGeometry(0.17, 0.31);
  const fade = new THREE.InstancedBufferAttribute(trail.fades, 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('footFade', fade);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: `attribute float footFade; varying vec2 sole; varying float opacity;
      void main() { sole = uv; opacity = footFade; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 sole; varying float opacity;
      void main() { if (opacity < 0.001 || (sole.y > 0.27 && sole.y < 0.34) || (abs(sole.x - 0.5) > 0.36 && sole.y > 0.85)) discard;
        gl_FragColor = vec4(0.24, 0.32, 0.39, opacity); }`,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, trail.capacity);
  const matrix = new THREE.Matrix4(), rotation = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
  mesh.name = 'christmas:footprints'; mesh.frustumCulled = false; mesh.visible = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(mesh);
  let active = false;
  return {
    setActive(value) { if (active === !!value) return; active = !!value; trail.clear(); mesh.visible = false; },
    update(dt) {
      if (!active || document.hidden) return;
      const added = trail.update(Math.max(0, Math.min(1, dt)), host.player);
      if (added >= 0) {
        const offset = added * 4;
        matrix.makeRotationY(trail.positions[offset + 3]).multiply(rotation);
        matrix.setPosition(trail.positions[offset], trail.positions[offset + 1], trail.positions[offset + 2]);
        mesh.setMatrixAt(added, matrix); mesh.instanceMatrix.needsUpdate = true;
      }
      fade.needsUpdate = true;
      mesh.visible = trail.count > 0 && context.uniforms.uSnow.value > 0.1;
    },
    getState() { return { ...trail.getState(), drawMeshes: 1, visible: mesh.visible }; },
    dispose() { active = false; trail.clear(); mesh.removeFromParent(); geometry.dispose(); material.dispose(); mesh.dispose(); },
  };
}
