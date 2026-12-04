const unsupported = reason => ({ supported: false, reason });

export function readPortalProfile(portal) {
  const gate = portal?.root;
  if (!gate?.isObject3D || typeof gate.updateWorldMatrix !== 'function') return unsupported('missing-portal-root');
  gate.updateWorldMatrix(true, true);
  const matrix = gate.matrixWorld.elements;
  if (!matrix.every(Number.isFinite)) return unsupported('invalid-portal-transform');
  const scale = [Math.hypot(matrix[0], matrix[1], matrix[2]), matrix[5], Math.hypot(matrix[8], matrix[9], matrix[10])];
  if (scale.some(value => value < 0.1 || value > 4) || [matrix[1], matrix[4], matrix[6], matrix[9]].some(value => Math.abs(value) > 0.001)
    || Math.abs(matrix[0] * matrix[8] + matrix[2] * matrix[10]) > 0.001 || matrix[0] * matrix[10] - matrix[2] * matrix[8] <= 0) return unsupported('unsupported-portal-transform');
  const pose = { position: [matrix[12], matrix[13], matrix[14]], yaw: Math.atan2(-matrix[2], matrix[0]), scale };
  const custom = gate.userData?.christmasPortal;
  if (custom === false) return unsupported('portal-opt-out');
  let dimensions;
  if (custom) {
    dimensions = { shape: custom.shape, width: custom.width, height: custom.height, depth: custom.depth ?? 0.28,
      center: custom.center ?? [0, custom.height / 2, 0], source: 'metadata' };
  } else {
    const candidates = [];
    gate.traverse(mesh => { if (mesh.isMesh && mesh.name === 'portal-vortex') candidates.push(mesh); });
    if (candidates.length !== 1) return unsupported('unrecognized-portal-geometry');
    const mesh = candidates[0], vertices = mesh.geometry?.getAttribute('position');
    if (!vertices || vertices.count < 12 || vertices.count > 65536) return unsupported('unsupported-portal-geometry');
    const transform = gate.matrixWorld.clone().invert().multiply(mesh.matrixWorld).elements;
    const samples = [];
    const minimum = [Infinity, Infinity, Infinity], maximum = [-Infinity, -Infinity, -Infinity];
    for (let index = 0; index < vertices.count; index++) {
      const localX = vertices.getX(index), localY = vertices.getY(index), localZ = vertices.getZ(index);
      const point = [transform[0] * localX + transform[4] * localY + transform[8] * localZ + transform[12],
        transform[1] * localX + transform[5] * localY + transform[9] * localZ + transform[13],
        transform[2] * localX + transform[6] * localY + transform[10] * localZ + transform[14]];
      if (!point.every(Number.isFinite)) return unsupported('invalid-portal-geometry');
      samples.push(point);
      for (let axis = 0; axis < 3; axis++) { minimum[axis] = Math.min(minimum[axis], point[axis]); maximum[axis] = Math.max(maximum[axis], point[axis]); }
    }
    const width = maximum[0] - minimum[0], height = maximum[1] - minimum[1], depth = maximum[2] - minimum[2];
    const center = minimum.map((value, axis) => (value + maximum[axis]) / 2);
    let crown = 0;
    for (const point of samples) if (point[1] > maximum[1] - height * 0.1) crown = Math.max(crown, Math.abs(point[0] - center[0]) * 2);
    const shape = crown < width * 0.8 ? 'oval' : crown > width * 0.95 ? 'rectangular' : null;
    dimensions = { shape, width, height, depth, center, source: 'geometry' };
  }
  const { shape, width, height, depth, center } = dimensions;
  if (!['oval', 'rectangular'].includes(shape) || ![width, height, depth].every(Number.isFinite)
    || width < 0.5 || width > 8 || height < 0.8 || height > 10 || depth < 0 || depth > 4
    || !Array.isArray(center) || center.length !== 3 || !center.every(Number.isFinite)
    || width * scale[0] > 12 || height * scale[1] > 12) return unsupported('unsupported-portal-dimensions');
  return { supported: true, ...pose, ...dimensions, reason: null };
}
