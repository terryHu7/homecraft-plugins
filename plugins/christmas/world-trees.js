import * as THREE from 'three';

const cube = new THREE.Box3(new THREE.Vector3(-0.5, -0.5, -0.5), new THREE.Vector3(0.5, 0.5, 0.5));

export function readWorldTrees(world) {
  const trees = [], palms = new Map();
  function part(mesh, index) {
    const matrix = new THREE.Matrix4();
    mesh.getMatrixAt(index, matrix);
    const bounds = cube.clone().applyMatrix4(matrix.clone().premultiply(mesh.matrixWorld));
    return { mesh, index, matrix, bounds };
  }
  function register(id, kind, trunk, leaves, x, y, z) {
    const canopy = leaves.reduce((box, leaf) => box.union(leaf.bounds), new THREE.Box3());
    const base = kind === 'palm' ? canopy : leaves[0].bounds;
    const width = base.max.x - base.min.x, depth = base.max.z - base.min.z, height = canopy.max.y - y;
    if (![x, y, z, width, depth, height].every(Number.isFinite) || width < 0.6 || depth < 0.6 || height < 1.2 || height > 20) return;
    const tips = kind === 'palm' ? leaves.map(({ matrix, mesh }) => {
      const transform = matrix.clone().premultiply(mesh.matrixWorld);
      const first = new THREE.Vector3(-0.48, -0.5, 0).applyMatrix4(transform), second = new THREE.Vector3(0.48, -0.5, 0).applyMatrix4(transform);
      const tip = Math.hypot(first.x - x, first.z - z) > Math.hypot(second.x - x, second.z - z) ? first : second;
      return { x: tip.x, y: tip.y, z: tip.z };
    }) : [];
    trees.push({ id, kind, x, y, z, width, depth, height, tips, crownY: base.min.y, crownX: (base.min.x + base.max.x) / 2,
      crownZ: (base.min.z + base.max.z) / 2, parts: [trunk, ...leaves] });
  }
  const grove = world.groups?.forest;
  const anchors = world.forest?.treeBounds || [];
  if (grove && anchors.length) {
    grove.updateWorldMatrix(true, true);
    for (const mesh of grove.children) {
      const layers = mesh.geometry?.getAttribute('iLayers'), tiles = world.tiles.layer;
      if (!mesh.isInstancedMesh || mesh.count !== anchors.length * 5 || !layers) continue;
      anchors.forEach(({ x, z }, treeIndex) => {
        const index = treeIndex * 5;
        if (layers.getY(index) !== tiles.log || ![1, 2, 3, 4].every(step => layers.getY(index + step) === tiles.hedge)) return;
        const trunk = part(mesh, index), center = trunk.bounds.getCenter(new THREE.Vector3());
        if (Math.hypot(center.x - x, center.z - z) > 0.01) return;
        register(`forest:${treeIndex}`, 'forest', trunk, [1, 2, 3, 4].map(step => part(mesh, index + step)), x, trunk.bounds.min.y, z);
      });
    }
  }
  for (const group of Object.values(world.groups || {})) {
    group.updateWorldMatrix(true, true);
    group.traverse(mesh => {
      if (!mesh.isInstancedMesh) return;
      mesh.userData.tags?.forEach((tag, index) => {
        if (typeof tag !== 'string' || !tag.startsWith('tree:palm:')) return;
        const last = tag.lastIndexOf(':'), id = tag.slice(0, last), role = tag.slice(last + 1);
        if (!palms.has(id)) palms.set(id, { trunk: [], leaf: [] });
        if (role === 'trunk' || role === 'leaf') palms.get(id)[role].push(part(mesh, index));
      });
    });
  }
  for (const [id, { trunk, leaf }] of palms) {
    if (trunk.length !== 1 || !leaf.length) continue;
    const bounds = trunk[0].bounds, center = bounds.getCenter(new THREE.Vector3());
    register(id, 'palm', trunk[0], leaf, center.x, Math.round(bounds.min.y * 10) / 10, center.z);
  }
  return trees;
}

export function createTreeSwap(tree, shadowMap) {
  let hidden = false;
  return active => {
    if (!tree || hidden === active) return;
    hidden = active;
    for (const { mesh, index, matrix } of tree.parts) {
      mesh.setMatrixAt(index, active ? new THREE.Matrix4().makeScale(0, 0, 0).copyPosition(matrix) : matrix);
      mesh.instanceMatrix.needsUpdate = true;
    }
    if (shadowMap) shadowMap.needsUpdate = true;
  };
}

export function replacementContext(context, tree) {
  const { grid, obstacles = [], nav } = context;
  const ownFoot = obstacles.find(item => item.treeId === tree.id);
  const ownsVoxel = (x, y, z) => {
    if (tree.kind !== 'forest' || !grid.index || grid.groupNames?.[grid.groups?.[grid.index(x, y, z)]] !== 'forestCollision') return false;
    const type = grid.type(x, y, z)?.name;
    if (type === 'log') return x === Math.floor(tree.x) && z === Math.floor(tree.z) && y >= tree.y && y < tree.parts[0].bounds.max.y;
    return type === 'hedge' && tree.parts.slice(1).some(({ bounds: { min, max } }) =>
      x >= Math.floor(min.x + 1e-5) && x < Math.ceil(max.x - 1e-5) && z >= Math.floor(min.z + 1e-5) && z < Math.ceil(max.z - 1e-5)
      && y >= Math.floor(min.y) && y < Math.round(max.y));
  };
  return { ...context, obstacles: obstacles.filter(item => item !== ownFoot),
    boxes: context.boxes?.filter(box => box.treeId !== tree.id),
    grid: { get: (x, y, z) => grid.get(x, y, z) && !ownsVoxel(x, y, z) },
    nav: { isBlocked(x, z) {
      if (!nav?.isBlocked?.(x, z)) return false;
      if (ownFoot && x >= ownFoot.x0 - 0.25 && x <= ownFoot.x1 + 0.25 && z >= ownFoot.z0 - 0.25 && z <= ownFoot.z1 + 0.25) return false;
      return !ownsVoxel(Math.floor(x), Math.floor(tree.y), Math.floor(z));
    } },
  };
}
