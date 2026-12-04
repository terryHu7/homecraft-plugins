import * as THREE from 'three';
import { BoxBatch } from '@engine/world/blocks.js';
import { collectHatTargets } from './hat-targets.js';
import { createSantaParts } from './outfit.js';
import { createSnowmanParts } from './snowman-outfit.js';

const red = { tex: 'paint', tint: 0xb74642 };
const shade = { tex: 'paint', tint: 0x953d3e };
const white = { tex: 'paint', tint: 0xf2eee1 };

export function createHats(host, root, options = { hats: true, outfit: true }) {
  const groups = new Map();
  let bindings = [], mesh = null, active = false, disposed = false;
  let playerUnlocked = false, photoSelection = null, worldSelection = null;
  const targetMatrix = new THREE.Matrix4(), scratch = new THREE.Matrix4(), inverse = new THREE.Matrix4();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);

  function releaseMesh() {
    mesh?.removeFromParent(); mesh?.geometry.dispose(); mesh?.dispose?.();
    mesh = null; bindings = [];
  }
  function release() {
    for (const group of groups.values()) group.lease.release();
    groups.clear(); releaseMesh();
  }
  function update() {
    if (!active || !mesh) return;
    root.updateWorldMatrix(true, false); inverse.copy(root.matrixWorld).invert();
    let changed = false, visible = false;
    for (const binding of bindings) {
      const target = binding.target;
      const shown = target.lease.active && target.anchor.readMatrix(targetMatrix);
      visible ||= shown;
      if (!shown && binding.shown === false) continue;
      binding.shown = shown; changed = true;
      if (shown) targetMatrix.premultiply(inverse);
      for (let index = 0; index < binding.locals.length; index++) {
        mesh.setMatrixAt(binding.start + index, shown ? scratch.multiplyMatrices(targetMatrix, binding.locals[index]) : hidden);
      }
    }
    mesh.visible = visible;
    if (changed) mesh.instanceMatrix.needsUpdate = true;
  }
  function refresh() {
    if (!active || disposed || host.signal?.aborted) return;
    const wanted = new Set(), targets = [];
    function add(character, key, variant, slot, priority, build, mask = false) {
      wanted.add(key);
      let group = groups.get(key);
      if (group && group.variant !== variant) { group.lease.release(); groups.delete(key); group = null; }
      if (!group) {
        const parts = build();
        if (!parts.length && !mask) return;
        const lease = character.wearables.equip({ id: `christmas:${key}`, slots: [slot], priority });
        group = { variant, lease, parts: parts.map(part => ({ ...part, lease })) };
        groups.set(key, group);
      }
      targets.push(...group.parts);
    }
    if (options.hats && playerUnlocked) for (const target of collectHatTargets(host.characters, 12, false)) {
      add(target.character, `creature:${target.character.id}`, 'santa', 'hat', 0, () => [target]);
    }
    const player = host.characters?.player;
    if (player) {
      const world = worldSelection || { outfit: playerUnlocked ? 'santa' : 'original', clothing: options.outfit, hat: options.hats };
      function select(selection, layer, priority) {
        if (!selection) return;
        for (const slot of ['clothing', 'hat']) {
          const enabled = selection.outfit !== 'original' && selection[slot];
          if (!enabled && layer !== 'photo') continue;
          const variant = enabled ? selection.outfit : 'original';
          add(player, `${layer}:${slot}`, variant, slot, priority, () => {
            if (variant === 'snowman') return createSnowmanParts(player, { clothing: slot === 'clothing', hat: slot === 'hat' });
            if (variant !== 'santa') return [];
            if (slot === 'clothing') return createSantaParts(player);
            const anchor = player.getAnchor('head.top');
            return anchor?.size ? [{ anchor, kind: 'player', slot, width: anchor.size.width, depth: anchor.size.depth }] : [];
          }, layer === 'photo');
        }
      }
      select(world, 'world', 0); select(photoSelection, 'photo', 100);
    }
    for (const [key, group] of groups) if (!wanted.has(key)) { group.lease.release(); groups.delete(key); }
    if (targets.length === bindings.length && targets.every((target, index) => target === bindings[index].target)) { update(); return; }
    releaseMesh();
    if (!targets.length) return;
    const batch = new BoxBatch(host.world.tiles.layer), ranges = [];
    let count = 0;
    for (const target of targets) {
      const start = count;
      const box = (horizontal, bottom, depth, width, height, length, look) => {
        batch.box(horizontal * target.width, bottom * target.width, depth * target.depth, width * target.width, height * target.width, length * target.depth, look, { shadow: false });
        count++;
      };
      if (target.boxes) for (const piece of target.boxes) box(...piece);
      else {
        box(0, 0, 0, 1, 0.15, 1, white);
        box(0, 0.15, 0, 0.88, 0.2, 0.86, red);
        box(0.06, 0.34, 0, 0.7, 0.19, 0.66, red);
        box(0.16, 0.52, 0, 0.48, 0.16, 0.46, red);
        box(0.32, 0.61, 0, 0.28, 0.15, 0.3, red);
        box(0.46, 0.5, 0, 0.22, 0.2, 0.23, shade);
        box(0.49, 0.35, 0, 0.3, 0.26, 0.3, white);
        box(0.49, 0.39, 0, 0.35, 0.16, 0.24, white);
      }
      ranges.push({ target, start, count: count - start });
    }
    mesh = batch.build(host.world.materials)[0];
    mesh.name = 'christmas:hats'; mesh.castShadow = false; mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(mesh);
    bindings = ranges.map(range => ({ ...range, locals: Array.from({ length: range.count }, (_, index) => {
      const local = new THREE.Matrix4(); mesh.getMatrixAt(range.start + index, local); return local;
    }) }));
    update();
  }
  return {
    setActive(value) { if (disposed) return; active = !!value; if (active) refresh(); else release(); },
    setPlayerUnlocked(value) { if (playerUnlocked === !!value) return; playerUnlocked = !!value; refresh(); },
    setWorldSelection(value) { worldSelection = value ? { outfit: value.outfit, clothing: !!value.clothing, hat: !!value.hat } : null; refresh(); },
    setPhotoSelection(value) { photoSelection = value ? { outfit: value.outfit, clothing: !!value.clothing, hat: !!value.hat } : null; refresh(); },
    refresh, update,
    dispose() { if (disposed) return; disposed = true; active = false; release(); },
    getState() {
      const visible = active ? bindings.filter(binding => binding.target.lease.active) : [];
      const hats = visible.filter(binding => binding.target.slot === 'hat');
      return { count: hats.length, kinds: hats.map(binding => binding.target.kind), playerUnlocked, outfit: visible.some(binding => binding.target.slot === 'clothing'), worldSelection: worldSelection ? { ...worldSelection } : null, photoSelection: photoSelection ? { ...photoSelection } : null, drawMeshes: mesh ? 1 : 0, instances: mesh?.count || 0 };
    },
  };
}
