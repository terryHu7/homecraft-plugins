import { COCOA_STALL } from './cocoa-model.js';

export function isStallCustomer(stall, player) {
  if (!stall?.service || Math.abs(player.y - stall.y) > 0.25) return false;
  const dx = player.pos.x - stall.x, dz = player.pos.z - stall.z;
  const forward = dx * Math.sin(stall.yaw) + dz * Math.cos(stall.yaw);
  return forward > 0.4 * stall.scale && Math.hypot(dx, dz) <= Math.max(3, COCOA_STALL.front * stall.scale + 1.1)
    && Math.hypot(player.pos.x - stall.stand.x, player.pos.z - stall.stand.z) <= 1.8;
}
