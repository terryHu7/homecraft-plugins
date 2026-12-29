import * as THREE from 'three';
import { rng } from '@engine/world/textures.js';

// Burst time, x/y/z, radius, palette, shape. Launches alternate across the
// harbour; the near shore and flanks remain visible when walking or flying.
const SCORE = [
  [0, -34, 32, -23, 19, 0, 'willow'],
  [0.36, 26, 30, -23, 17, 1, 'peony'],
  [1.01, -8, 40, -39, 15, 2, 'crown'],
  [2.36, 33, 26, -10, 14, 4, 'palm'],
  [3.6, -48, 25, 5, 13, 2, 'peony'],
  [4.25, 13, 43, -41, 18, 0, 'willow'],
  [5.1, -25, 25, 84, 15, 1, 'crown'],
  [5.95, -22, 33, -24, 17, 3, 'bouquet'],
  [6.3, 32, 34, -20, 17, 2, 'peony'],
  [7.58, 25, 25, 86, 16, 0, 'willow'],
  [8.64, -43, 28, -9, 14, 1, 'peony'],
  [9.15, 3, 47, -44, 19, 3, 'crown'],
  [10.8, 49, 29, 25, 13, 0, 'willow'],
  [11.54, 15, 35, -28, 18, 1, 'horsetail'],
  [12.23, -25, 38, -30, 17, 0, 'peony'],
  [13.1, 4, 30, 87, 15, 2, 'bouquet'],
  [13.78, -46, 23, 28, 10, 3, 'crown'],
  [14.7, -9, 34, -24, 14, 4, 'glitter'],
  [15.38, 38, 26, -14, 12, 0, 'willow'],
  [16.72, -39, 25, -7, 12, 2, 'crown'],
  [16.95, 33, 24, -9, 12, 2, 'crown'],
  [17.46, -19, 39, -38, 17, 0, 'willow'],
  [17.63, 15, 41, -39, 18, 0, 'willow'],
  [18.2, -3, 46, -46, 17, 3, 'glitter'],
];
const PERIOD = 21.6;
const GOLD = [1, 0.63, 0.22];
const PEARL = [1, 0.92, 0.73];
const FROST = [0.42, 0.82, 1];
const PALETTES = [
  [GOLD, PEARL, [1, 0.43, 0.11]],
  [FROST, [0.48, 0.52, 1], PEARL],
  [[1, 0.31, 0.32], [1, 0.52, 0.37], GOLD],
  [[0.88, 0.48, 1], [0.51, 0.66, 1], PEARL],
  [[0.31, 1, 0.73], [0.3, 0.76, 1], GOLD],
];

// Long main trails of a palm come from a few tight bundles; for a bouquet,
// each rising ember releases a smaller burst at its own height.
function branches(shape, radius, rand) {
  const palm = shape === 'palm';
  const n = palm ? 9 : 6;
  const offset = rand() * 2 * Math.PI;
  const arms = [];
  for (let k = 0; k < n; k++) {
    const a = offset + (k + 0.74 * rand()) * 2 * Math.PI / n;
    const reach = radius * (palm ? 0.52 + 0.56 * rand() : 0.48 + 0.48 * rand());
    const height = palm ? 0.29 + 0.85 * rand() : 0.24 + 0.85 * Math.sin(a);
    arms.push({
      x: Math.cos(a) * reach,
      y: height * (palm ? radius : reach),
      z: palm ? Math.sin(a) * reach : reach * (rand() - 0.5) * 1.3,
      gravity: 2.5 + 1.28 * rand(),
      delay: 0.44 + 0.45 * rand(),
      scale: 0.18 + 0.2 * rand(),
      color: k % 3,
    });
  }
  if (!palm) {
    arms[1].x *= 0.24;
    arms[1].y *= 0.13;
    arms[1].z *= 0.35;
  }
  return arms;
}

function makeShell([time, x, y, z, radius, palette, shape], index, count) {
  const rand = rng(index * 193 + 2027);
  const stars = [];
  const colors = PALETTES[palette];
  const willow = shape === 'willow';
  const palm = shape === 'palm';
  const bouquet = shape === 'bouquet';
  const glitter = shape === 'glitter';
  const horse = shape === 'horsetail';
  const arms = palm || bouquet ? branches(shape, radius, rand) : null;

  for (let i = 0; i < count; i++) {
    const inner = i > count * 0.77;
    const a = i * 2.39996 + rand() * 0.13;
    const v = rand() * 2 - 1;
    const h = Math.sqrt(1 - v * v);
    const spread = inner ? 0.24 + rand() * 0.24 : 0.76 + rand() * 0.32;
    const r = radius * spread;
    const dy = shape === 'crown' && !inner ? 0.27 + 0.72 * Math.abs(v) : v;
    const star = {
      x: Math.cos(a) * h * r,
      y: dy * r,
      z: Math.sin(a) * h * r,
      color: colors[inner ? 2 : rand() < 0.72 ? 0 : 1],
      life: (willow ? 2.45 : 1.84) * (0.64 + 0.48 * rand()) * (inner ? 0.76 : 1),
      phase: rand() * 6.28,
      size: 0.72 + rand() * 0.42,
      gravity: 2.25 + 1.2 * rand(),
      power: 1,
      parent: null,
    };
    if (arms) {
      const arm = arms[i % arms.length];
      const leader = i < arms.length;
      const scale = leader ? 0 : palm ? 0.045 + 0.17 * rand() : arm.scale;
      star.x = arm.x + star.x * scale;
      star.y = arm.y + star.y * scale;
      star.z = arm.z + star.z * scale;
      star.gravity = arm.gravity;
      if (bouquet && !leader) {
        star.parent = arm;
        star.color = rand() < 0.25 ? PEARL : colors[arm.color];
        star.life = arm.delay + 0.66 + rand() * 0.58;
        star.size *= 0.78;
      } else {
        star.life = palm ? 1.36 + 1.18 * rand() : arm.delay + 0.14;
        star.size *= leader ? 1.35 : 0.57;
        if (!leader) star.power = 0.42;
        star.color = leader ? PEARL : rand() < 0.8 ? colors[0] : colors[1];
      }
    } else if (horse) {
      star.x = radius * (0.07 + rand() * 0.47) + star.x * 0.54;
      star.y = radius * (0.34 + 0.58 * rand()) + star.y * 0.24;
      star.z *= 0.57;
      star.gravity = 3.6 + 1.9 * rand();
      star.life = 1.54 + 1.08 * rand();
      star.size *= 0.82;
    } else if (glitter) {
      star.x *= 0.62 + 0.6 * rand();
      star.y *= 0.65 + 0.53 * rand();
      star.life = 1.29 + 1.22 * rand();
      star.gravity += 1.25 * rand();
    }
    stars.push(star);
  }
  return {
    time, x, y, z, radius, stars, arms, glitter, horse,
    color: colors[0],
    rise: 0.98 + rand() * 0.52,
    trail: horse ? 0.97 : palm ? 0.9 : willow ? 0.79 : glitter ? 0.24 : 0.46,
    tailPower: glitter ? 0.27 : willow ? 0.89 : 0.74,
    played: false,
    drift: (rand() - 0.5) * 11,
    tilt: index % 2 ? 1 : -1,
    bounds: new THREE.Sphere(new THREE.Vector3(x, y, z), radius * 1.78),
  };
}

function rotateBurst(s) {
  const angle = (0.25 + Math.random() * 0.55) * (Math.random() < 0.5 ? 1 : -1);
  const c = Math.cos(angle);
  const d = Math.sin(angle);
  const n = s.stars.length;
  for (let i = 0; i < n + (s.arms?.length || 0); i++) {
    const p = i < n ? s.stars[i] : s.arms[i - n];
    const x = p.x;
    p.x = x * c - p.z * d;
    p.z = x * d + p.z * c;
  }
}

// All rocket heads, exhaust, flashes, and falling sparks share a single point buffer.
export function createFireworks(stage, mobile, onBurst, { launchZ = -20 } = {}) {
  const count = mobile ? 94 : 148;
  const steps = mobile ? 16 : 23;
  const shells = SCORE.map((row, i) => makeShell(row, i, count));
  const manual = shells.length;
  const taps = [
    [12, 0, 'willow'], [13, 3, 'bouquet'], [12, 4, 'palm'], [12, 1, 'peony'],
    [13, 2, 'glitter'], [12, 0, 'horsetail'], [11, 3, 'crown'],
  ].map((spec, i) => makeShell([0, 0, 0, launchZ, ...spec], 31 + i, count));
  taps[0].age = taps[1].age = Infinity;
  shells.push(taps[0], taps[1]);

  let slot = 0;
  let nextTap = 0;
  const stride = 7;
  const data = new Float32Array(stride * (count * steps + 90) * 9);
  const range = { start: 0, count: 0 };
  const packed = new THREE.InterleavedBuffer(data, stride).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.InterleavedBufferAttribute(packed, 3, 0));
  geometry.setAttribute('light', new THREE.InterleavedBufferAttribute(packed, 4, 3));
  geometry.setDrawRange(0, 0);

  const pixels = { value: 1 };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    uniforms: { pixels },
    vertexShader: `
      uniform float pixels;
      attribute vec4 light;
      varying vec3 radiance;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * eye;
        float size = light.a * pixels / max(1., -eye.z);
        gl_PointSize = clamp(size, 2., 160.);
        radiance = light.rgb * min(1., size * .5) * smoothstep(1., 6., -eye.z);
      }
    `,
    fragmentShader: `
      varying vec3 radiance;
      void main() {
        vec2 d = 2. * gl_PointCoord - 1.;
        float r2 = dot(d,d);
        float halo = max(0., 1. - r2);
        float glow = exp(-17. * r2) + .24 * halo * halo * halo;
        gl_FragColor = vec4(radiance * glow, 1.);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'new-year-fireworks';
  points.frustumCulled = false;
  points.renderOrder = 1;
  stage.scene.add(points);

  const frustum = new THREE.Frustum();
  const matrix = new THREE.Matrix4();
  let offset = 0;

  function dot(x, y, z, size, color, power) {
    if (offset + stride > data.length) return;
    data[offset++] = x;
    data[offset++] = y;
    data[offset++] = z;
    data[offset++] = power * color[0];
    data[offset++] = power * color[1];
    data[offset++] = power * color[2];
    data[offset++] = size;
  }

  function rocket(s, age) {
    for (let i = 0; i < 68; i++) {
      const f = i / 68;
      const t = 1 + (age - f * 0.64) / s.rise;
      if (t < 0) break;
      if (t > 1) continue;
      const x = s.x + s.drift * (1 - t) + 0.12 * Math.sin(t * 18) + 0.46 * f * Math.sin(i * 12.1);
      const y = s.y * t * (1.65 - 0.65 * t) - f * f;
      const z = s.z + 3 * s.tilt * (1 - t);
      dot(x, y, z, i === 0 ? 1.55 : 0.67 - 0.36 * f, i < 6 ? PEARL : GOLD, i === 0 ? 2 : 0.78 * (1 - f) ** 2);
      if (!i) dot(x, y, z, 4.1, GOLD, 0.35);
    }
  }

  const spread = new Float32Array(steps);
  const fall = new Float32Array(steps);
  function bloom(s, age) {
    if (age < 0.56) {
      const flash = Math.exp(-age * 7);
      dot(s.x, s.y, s.z, 5 + 14 * age, PEARL, 2.8 * flash);
      dot(s.x, s.y, s.z, 21, s.color, 0.58 * flash);
    }
    if (age < 1.65) dot(s.x, s.y, s.z, 2.2 * s.radius, s.color, 0.17 * (1 - age / 1.65));
    const trail = Math.min(age, s.trail);
    for (let j = 0; j < steps; j++) {
      const t = age - j * trail / steps;
      spread[j] = 1 - Math.exp(-t * 2.05);
      fall[j] = t * t;
    }
    for (let i = 0; i < s.stars.length; i++) {
      const star = s.stars[i];
      const parent = star.parent;
      const delay = parent ? parent.delay : 0;
      if (age < delay || age > star.life) continue;
      const life = (age - delay) / (star.life - delay);
      const sparkle = 0.5 + 0.5 * Math.sin(star.phase + 25 * age);
      let fade = star.power * Math.min(1, (1 - life) * 2.4) * (1 - life * 0.73 * sparkle);
      if (s.glitter) {
        const glint = 0.5 + 0.5 * Math.sin(star.phase * 3 + (12 + star.phase) * age);
        fade *= 0.15 + 0.6 * Math.max(0, 1 - 3 * age) + 1.65 * glint ** 6;
      }
      const size = star.size * (1 - life * 0.32);
      for (let j = 0; j < steps; j++) {
        const f = j / steps;
        const d = spread[j];
        const g = fall[j];
        let x = s.x + star.x * d + g * (s.horse ? 1.12 : 0.45);
        let y = s.y + star.y * d - star.gravity * g;
        let z = s.z + star.z * d;
        if (parent) {
          const t = age - f * trail - delay;
          if (t < 0) break;
          const spreadOffset = 1 - Math.exp(-t * 3.15) - d;
          x += (star.x - parent.x) * spreadOffset;
          y += (star.y - parent.y) * spreadOffset;
          z += (star.z - parent.z) * spreadOffset;
        }
        const brightness = j === 0 ? 1.72 : s.tailPower * (1 - f) ** 1.36;
        dot(x, y, z, j === 0 ? size * 1.42 : size * (1.09 - 0.42 * f), star.color, brightness * fade);
      }
    }
  }

  let narrow;
  function reframe(portrait) {
    narrow = portrait;
    for (let i = 0; i < manual; i++) {
      const s = shells[i];
      const rear = portrait && s.z < 0;
      s.x = SCORE[i][1] * (rear ? 0.44 : 1);
      s.y = SCORE[i][2] * (rear ? 1.43 : 1);
      s.bounds.center.set(s.x, s.y, s.z);
    }
  }

  let clock = -0.21;
  function update(dt, visible) {
    clock += dt;
    if (clock >= PERIOD) clock -= PERIOD;
    shells[manual].age += dt;
    shells[manual + 1].age += dt;
    if (!visible) {
      points.visible = false;
      return;
    }
    const camera = stage.camera;
    if (narrow !== (camera.aspect < 0.8)) reframe(camera.aspect < 0.8);
    camera.updateMatrixWorld();
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matrix);
    pixels.value = stage.renderer.domElement.height * 0.5 * camera.projectionMatrix.elements[5];
    offset = 0;
    for (let i = 0; i < shells.length; i++) {
      const s = shells[i];
      let age = clock - s.time;
      if (age < -PERIOD / 2) age += PERIOD;
      if (age > PERIOD / 2) age -= PERIOD;
      if (i >= manual) age = s.age;
      if (age < -s.rise || age > 2.8) continue;
      if (age >= 0 && age < dt) {
        if (s.played) rotateBurst(s);
        s.played = true;
        onBurst(s);
      }
      if (age < 0.38) rocket(s, age);
      if (age > 0 && frustum.intersectsSphere(s.bounds)) bloom(s, age);
    }
    geometry.setDrawRange(0, offset / stride);
    points.visible = offset > 0;
    if (points.visible) {
      range.count = offset;
      packed.updateRanges[0] = range;
      packed.needsUpdate = true;
    }
  }

  return {
    update,
    replay() { clock = -1.87; },
    launch(x, y) {
      const s = taps[nextTap];
      nextTap = (nextTap + 1) % taps.length;
      shells[manual + slot] = s;
      slot = 1 - slot;
      s.x = x;
      s.y = y;
      s.age = -s.rise;
      s.bounds.center.set(x, y, s.z);
    },
    finale(remaining) { clock = 16.72 - remaining; },
    dispose() {
      points.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}
