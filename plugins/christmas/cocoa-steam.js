import * as THREE from 'three';
import { COCOA_STALL } from './cocoa-model.js';

export function createCocoaSteam(host, root, detail, reducedMotion) {
  let mesh = null;
  const uniforms = { clock: { value: 0 }, pixelRatio: { value: host.stage.renderer?.getPixelRatio() || 1 } };
  return {
    rebuild(entries) {
      if (mesh || reducedMotion) return;
      const stall = entries.find(entry => entry.kind === 'cocoaStall');
      if (!stall) return;
      const count = detail === 'low' ? 4 : 8, points = new Float32Array(count * 3), seeds = new Float32Array(count);
      for (let index = 0; index < count; index++) {
        points[index * 3] = COCOA_STALL.mugXs[index % COCOA_STALL.mugXs.length]; points[index * 3 + 1] = COCOA_STALL.mugTop + 0.035; points[index * 3 + 2] = COCOA_STALL.mugZ;
        seeds[index] = index / count;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(points, 3)); geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
      const material = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false,
        vertexShader: `attribute float seed; uniform float clock; uniform float pixelRatio; varying float fade;
          void main() { float age = fract(clock / 4.5 + seed); vec3 point = position;
            point.y += age * 0.65; point.x += sin(age * 5.0 + seed * 12.0) * age * 0.045;
            vec4 view = modelViewMatrix * vec4(point, 1.0); gl_Position = projectionMatrix * view;
            gl_PointSize = clamp((0.8 + age * 1.1) * 80.0 / max(1.0, -view.z), 1.0, 18.0) * pixelRatio;
            fade = sin(age * 3.14159) * 0.18; }`,
        fragmentShader: `varying float fade; void main() { float edge = length(gl_PointCoord - 0.5) * 2.0;
          if (edge >= 1.0) discard; gl_FragColor = vec4(0.92, 0.94, 0.93, fade * (1.0 - edge)); }`,
      });
      mesh = new THREE.Points(geometry, material); mesh.name = 'christmas:cocoa-steam';
      mesh.position.set(stall.x, stall.y, stall.z); mesh.rotation.y = stall.yaw; mesh.scale.setScalar(stall.scale);
      mesh.frustumCulled = false; root.add(mesh);
    },
    update(seconds) {
      if (!mesh) return;
      mesh.visible = !document.hidden && mesh.position.distanceToSquared(host.stage.camera.position) < 3600;
      if (mesh.visible) uniforms.clock.value = seconds;
    },
    getState() { return { drawMeshes: mesh ? 1 : 0, visible: !!mesh?.visible, particles: mesh?.geometry.attributes.position.count || 0 }; },
    dispose() { if (!mesh) return; mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose(); mesh = null; },
  };
}
