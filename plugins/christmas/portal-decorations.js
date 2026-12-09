import { readPortalProfile } from './portal-profile.js';

const red = { tex: 'paint', tint: 0xb93842 };
const snow = { tex: 'paint', tint: 0xfff2dc };
const pine = { tex: 'leaves', tint: 0x355e45 };
const gold = { tex: 'paint', tint: 0xe4be6a, emissive: 0.5 };
const cable = { tex: 'paint', tint: 0x273e34 };
const bulbs = [0xff6258, 0x6eb9ff, 0xffd46c, 0x68d39a].map(tint => ({ tex: 'paint', tint, emissive: 1.1 }));
const palette = { uA: '#103b32', uB: '#338868', uC: '#ebcb82', uWhite: '#fff4dc', uRim: '#f0d394', uHalo: '#70b58b', uGround: '#609b79' };

export function portalModel(detail = 'high') {
  const parts = [];
  const box = (x, y, z, w, h, d, look, tag = null) => parts.push({ x, y, z, w, h, d, look, tag });
  for (const side of [-1, 1]) {
    for (let stripe = 0; stripe < 11; stripe++) box(side * 1.15, stripe * 0.28, 0, 0.62, 0.28, 1.02, stripe % 2 ? snow : red);
    box(side * 1.15, 0, 0, 0.68, 0.12, 1.08, snow);
    box(side * 1.15, 3.08, 0, 0.68, 0.14, 1.08, snow);
  }
  box(0, 2.84, 0, 2.8, 0.43, 1.02, pine);
  box(0, 3.05, 0, 1.45, 0.32, 1.02, pine);
  box(0, 3.37, 0, 1.5, 0.09, 1.08, snow);
  for (const face of [-1, 1]) {
    for (const side of [-1, 1]) {
      box(side * 1.45, 0.3, face * 0.47, 0.16, 2.55, 0.22, pine);
      for (let branch = 0; branch < (detail === 'low' ? 4 : 6); branch++) {
        const bottom = 0.48 + branch * (detail === 'low' ? 0.62 : 0.42), phase = (branch + (side > 0 ? 1 : 0)) % 4;
        box(side * 1.44, bottom, face * 0.62, 0.19, 0.24, 0.18, pine);
        box(side * 1.43, bottom + 0.04, face * 0.76, 0.14, 0.17, 0.14, bulbs[phase], `christmas:bulb:${phase}:portal`);
      }
    }
    for (let segment = -5; segment <= 5; segment++) {
      const bottom = 2.71 + Math.abs(segment) * 0.045;
      box(segment * 0.25, bottom, face * 0.64, 0.27, 0.045, 0.045, cable);
      if (detail !== 'low' || segment % 2 === 0) {
        const phase = (segment + 8) % 4;
        box(segment * 0.25, bottom - 0.1, face * 0.68, 0.12, 0.14, 0.12, bulbs[phase], `christmas:bulb:${phase}:portal`);
      }
    }
    for (const side of [-1, 1]) {
      box(side * 0.19, 3.04, face * 0.64, 0.33, 0.25, 0.17, red);
      box(side * 0.13, 2.82, face * 0.65, 0.12, 0.29, 0.13, red);
    }
    box(0, 3.02, face * 0.74, 0.15, 0.27, 0.14, red);
  }
  box(0, 3.46, 0, 0.12, 0.52, 0.24, gold, 'christmas:star:0');
  box(0, 3.61, 0, 0.42, 0.2, 0.25, gold, 'christmas:star:0');
  box(0, 3.66, 0, 0.62, 0.1, 0.26, gold, 'christmas:star:0');
  return parts;
}

export function createPortalTheme(portal, layout, batch, detail) {
  const gate = portal?.root, slots = [];
  const warnings = [];
  let decorated = false, instances = 0, active = false, disposed = false;
  let profile;
  try { profile = readPortalProfile(portal); }
  catch { profile = { supported: false, reason: 'portal-inspection-failed' }; }
  if (profile.supported) {
    const [centerX, centerY, centerZ] = profile.center, [scaleX, scaleY, scaleZ] = profile.scale;
    const parts = portalModel(detail);
    const stretch = [profile.width / 1.5 * scaleX, profile.height / 2.56 * scaleY, Math.max(1, profile.depth / 0.28) * scaleZ];
    batch.at(...profile.position, profile.yaw, () => {
      for (const part of parts) batch.box(centerX * scaleX + part.x * stretch[0],
        (centerY - profile.height / 2) * scaleY + part.y * stretch[1], centerZ * scaleZ + part.z * stretch[2],
        part.w * stretch[0], part.h * stretch[1], part.d * stretch[2], part.look, { shadow: false, tag: part.tag });
    });
    decorated = true; instances = parts.length;
  }
  if (gate?.isObject3D && typeof gate.traverse === 'function' && gate.userData?.christmasPortal !== false) {
    gate.traverse(mesh => {
      const original = mesh.material;
      if (!mesh.isMesh || !original?.isShaderMaterial || !Object.keys(palette).every(key => original.uniforms?.[key]?.value?.isColor)) return;
      let themed;
      try {
        themed = original.clone();
        themed.name = 'christmas:portal';
        for (const [key, uniform] of Object.entries(original.uniforms)) {
          if (palette[key]) themed.uniforms[key].value.set(palette[key]);
          else themed.uniforms[key] = uniform;
        }
        slots.push({ mesh, original, themed });
      } catch {
        themed?.dispose(); warnings.push('portal-material-not-cloneable');
      }
    });
  }
  function setActive(value) {
    active = !!value && !disposed;
    for (const slot of slots) {
      if (active && slot.mesh.material === slot.original) slot.mesh.material = slot.themed;
      else if (!active && slot.mesh.material === slot.themed) slot.mesh.material = slot.original;
    }
  }
  return {
    setActive,
    getState() {
      const recolored = slots.filter(slot => slot.mesh.material === slot.themed).length;
      return { enabled: true, decorated, active: active && (decorated || recolored > 0), instances, recolored,
        style: decorated ? 'frame' : slots.length ? 'colors-only' : 'skipped',
        profile, warnings: warnings.slice(), reason: profile.reason };
    },
    dispose() { setActive(false); disposed = true; for (const slot of slots) slot.themed.dispose(); slots.length = 0; },
  };
}
