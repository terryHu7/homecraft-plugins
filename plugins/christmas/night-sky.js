import * as THREE from 'three';
import { createWishMeteorClock } from './night-sky-state.js';

export function createChristmasSky(host, root, options, detail, reducedMotion) {
  const clock = createWishMeteorClock(reducedMotion);
  const meshes = [], uniforms = { clock: { value: 0 } };
  let aurora = null, meteor = null;
  if (options.aurora) {
    const geometry = new THREE.PlaneGeometry(150, 34, detail === 'low' ? 24 : 48, 1);
    const material = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec2 curtain; uniform float clock;
        void main() { curtain = uv; vec3 point = position;
          point.y += sin(uv.x * 11.0 + clock * 0.06) * 5.0 + sin(uv.x * 21.0) * 1.4;
          point.z += sin(uv.x * 8.0) * 9.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0); }`,
      fragmentShader: `varying vec2 curtain; uniform float clock;
        void main() { float edge = sin(curtain.x * 3.14159); float height = sin(curtain.y * 3.14159);
          float ribbons = 0.65 + 0.35 * sin(curtain.x * 80.0 + clock * 0.09);
          vec3 tint = mix(vec3(0.23,0.57,0.44), vec3(0.43,0.38,0.64), curtain.y);
          gl_FragColor = vec4(tint, edge * edge * height * height * ribbons * 0.11); }`,
    });
    aurora = new THREE.Mesh(geometry, material); aurora.name = 'christmas:aurora'; meshes.push(aurora);
  }
  if (options.meteors && !reducedMotion) {
    const geometry = new THREE.PlaneGeometry(15, 0.34);
    const material = new THREE.ShaderMaterial({ uniforms: { fade: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec2 trail; void main() { trail = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 trail; uniform float fade; void main() { gl_FragColor = vec4(0.85,0.91,1.0, trail.x * sin(trail.y * 3.14159) * fade * 0.65); }`,
    });
    meteor = new THREE.Mesh(geometry, material); meteor.name = 'christmas:wish-meteor'; meteor.rotation.z = -0.35; meshes.push(meteor);
  }
  for (const mesh of meshes) { mesh.visible = false; mesh.frustumCulled = false; root.add(mesh); }
  return {
    update(dt, seconds, active, santaVisible) {
      const allowed = active && !document.hidden && !!host.world.isNight?.() && !host.stage.submerged && !santaVisible;
      const camera = host.stage.camera;
      if (aurora) {
        aurora.visible = allowed;
        if (allowed) { aurora.position.set(camera.position.x - 40, 100, camera.position.z - 280); uniforms.clock.value = reducedMotion ? 0 : seconds; }
      }
      const shooting = clock.update(dt, allowed && !!meteor);
      if (meteor) {
        meteor.visible = shooting;
        if (shooting) {
          meteor.position.set(camera.position.x - 45 + clock.age * 33, 142 - clock.age * 14, camera.position.z - 240);
          meteor.material.uniforms.fade.value = Math.min(1, clock.age / 0.2, (1.6 - clock.age) / 0.4);
        }
      }
    },
    hide() { for (const mesh of meshes) mesh.visible = false; clock.update(0, false); },
    getState() { return { drawMeshes: meshes.length, aurora: !!aurora?.visible, meteor: clock.getState() }; },
    dispose() { for (const mesh of meshes) { mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose(); } },
  };
}
