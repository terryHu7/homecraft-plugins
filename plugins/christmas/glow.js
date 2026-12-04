import * as THREE from 'three';
import { baseLightColors } from './lights.js';

export function createChristmasGlow(root, reducedMotion) {
  let mesh = null, elapsed = 0;
  const right = new THREE.Vector3(), up = new THREE.Vector3();
  const uniforms = { uRight: { value: right }, uUp: { value: up }, uTime: { value: 0 }, uSteady: { value: reducedMotion ? 1 : 0 } };

  function release() {
    mesh?.removeFromParent();
    mesh?.geometry.dispose();
    mesh?.material.dispose();
    mesh?.dispose?.();
    mesh = null;
  }

  function rebuild(sources, trees, entries) {
    release();
    elapsed = 0;
    const patches = [], matrix = new THREE.Matrix4(), position = new THREE.Vector3();
    for (const source of sources) {
      for (const [index, tag] of (source.userData.tags || []).entries()) {
        if (typeof tag !== 'string' || !/^christmas:(bulb|lantern):/.test(tag) || patches.length >= 384) continue;
        source.getMatrixAt(index, matrix);
        position.setFromMatrixPosition(matrix);
        const offset = index * 3, color = baseLightColors(source);
        patches.push({ x: position.x, y: position.y, z: position.z, size: tag.startsWith('christmas:lantern:') ? 0.8 : 0.54, ground: 0, alternating: tag.endsWith(':portal') ? 1 : 0, phase: Number(tag.split(':')[2]) || 0, color: [color[offset], color[offset + 1], color[offset + 2]] });
      }
    }
    for (const tree of trees) patches.push({ x: tree.x, y: tree.y + 0.025, z: tree.z, size: 3.5 * tree.scale, ground: 1, phase: 0, color: [1, 0.65, 0.24] });
    const lanternColor = new THREE.Color();
    for (const entry of entries) if (entry.kind === 'candyCanes') {
      lanternColor.setHex(entry.lanternColor ?? 0xd9b56b);
      patches.push({ x: entry.x, y: entry.y + 0.025, z: entry.z, size: 1.5 * entry.scale, ground: 1, phase: 0, color: [lanternColor.r, lanternColor.g, lanternColor.b] });
    }
    if (!patches.length) return;
    const geometry = new THREE.PlaneGeometry(1, 1);
    geometry.setAttribute('iGround', new THREE.InstancedBufferAttribute(new Float32Array(patches.map(patch => patch.ground)), 1));
    geometry.setAttribute('iPhase', new THREE.InstancedBufferAttribute(new Float32Array(patches.map(patch => patch.phase)), 1));
    geometry.setAttribute('iAlternate', new THREE.InstancedBufferAttribute(new Float32Array(patches.map(patch => patch.alternating || 0)), 1));
    const material = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      vertexShader: `
        attribute float iGround;
        attribute float iPhase;
        attribute float iAlternate;
        uniform vec3 uRight;
        uniform vec3 uUp;
        varying vec2 vUv;
        varying vec3 vTint;
        varying float vGround;
        varying float vPhase;
        varying float vAlternate;
        void main() {
          vec4 center = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float size = length(instanceMatrix[0].xyz);
          vec3 billboard = center.xyz + uRight * position.x * size + uUp * position.y * size + normalize(cameraPosition - center.xyz) * 0.2;
          vec4 ground = modelMatrix * instanceMatrix * vec4(position.x, 0.0, position.y, 1.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(mix(billboard, ground.xyz, iGround), 1.0);
          vUv = uv; vTint = instanceColor; vGround = iGround; vPhase = iPhase; vAlternate = iAlternate;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSteady;
        varying vec2 vUv;
        varying vec3 vTint;
        varying float vGround;
        varying float vPhase;
        varying float vAlternate;
        void main() {
          float radius = length((vUv - 0.5) * 2.0);
          float halo = pow(max(0.0, 1.0 - radius), 2.2);
          float wave = 0.5 + 0.5 * sin(uTime * 1.308997 - vPhase * 1.570796);
          float position = mod(uTime / 1.2, 4.0);
          float group = floor(position);
          float blend = smoothstep(0.0, 0.2, fract(position));
          float alternate = abs(mod(vPhase, 4.0) - group) < 0.1 ? blend : abs(mod(vPhase, 4.0) - mod(group + 3.0, 4.0)) < 0.1 ? 1.0 - blend : 0.0;
          float brightness = mix(0.08 + 0.92 * mix(wave * wave, alternate, vAlternate), 1.0, max(vGround, uSteady));
          gl_FragColor = vec4(vTint, halo * brightness * mix(0.62, 0.16, vGround));
          #include <colorspace_fragment>
        }
      `,
    });
    mesh = new THREE.InstancedMesh(geometry, material, patches.length);
    const color = new THREE.Color();
    for (const [index, patch] of patches.entries()) {
      matrix.makeScale(patch.size, patch.size, patch.size).setPosition(patch.x, patch.y, patch.z);
      mesh.setMatrixAt(index, matrix);
      color.setRGB(...patch.color); mesh.setColorAt(index, color);
    }
    mesh.name = 'christmas:glow'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.visible = false;
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    root.add(mesh);
  }

  return {
    rebuild,
    update(seconds, camera, night, clock) {
      if (!mesh) return;
      mesh.visible = !!night;
      elapsed = Number.isFinite(clock) ? clock : elapsed + Math.min(0.25, Math.max(0, seconds));
      if (!night) return;
      uniforms.uTime.value = elapsed;
      right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
    },
    getState: () => ({ drawMeshes: mesh ? 1 : 0, instances: mesh?.count || 0, visible: !!mesh?.visible }),
    dispose: release,
  };
}
