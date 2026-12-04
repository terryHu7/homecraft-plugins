export const SANTA_CRUISE_SPEED = 7.5;
export const SANTA_MAX_SPEED = 12;
export const SANTA_STOP_MIN_DISTANCE = 0.8;
export const SANTA_STOP_MAX_DISTANCE = 5;

export function santaWithinReach(player, position) {
  const range = Math.hypot(position.x - player.pos.x, position.z - player.pos.z);
  const height = position.y + 0.7 - (player.y + 1.62);
  return range >= SANTA_STOP_MIN_DISTANCE && range <= SANTA_STOP_MAX_DISTANCE && Math.abs(height) <= 4 && Math.hypot(range, height) <= 6;
}

export function createApproachRecovery(enabled = true) {
  let lastFailure = -Infinity;
  return {
    failedAttempts: 0, fallback: false,
    fail(seconds) {
      if (!Number.isFinite(seconds) || this.fallback || seconds - lastFailure < 1.2) return this.fallback;
      lastFailure = seconds;
      this.failedAttempts = Math.min(3, this.failedAttempts + 1);
      this.fallback = enabled && this.failedAttempts === 3;
      return this.fallback;
    },
    succeed() { if (!this.fallback) { this.failedAttempts = 0; lastFailure = -Infinity; } },
    reset() { this.failedAttempts = 0; this.fallback = false; lastFailure = -Infinity; },
  };
}

export function createPursuitTracker() {
  let lastX = 0, lastY = 0, lastZ = 0, initialized = false;
  return {
    vx: 0, vz: 0, speed: 0, leadX: 0, leadZ: 0, teleported: false,
    sample(x, y, z, seconds) {
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || !Number.isFinite(seconds) || seconds <= 0) return;
      const deltaX = x - lastX, deltaZ = z - lastZ;
      const jumped = initialized && (Math.hypot(deltaX, deltaZ) > Math.max(6, seconds * 24) || Math.abs(y - lastY) > 3);
      if (jumped) this.teleported = true;
      if (initialized && !jumped) {
        const blend = 1 - Math.exp(-seconds * 8);
        this.vx += (deltaX / seconds - this.vx) * blend;
        this.vz += (deltaZ / seconds - this.vz) * blend;
      } else { this.vx = 0; this.vz = 0; }
      this.speed = Math.hypot(this.vx, this.vz);
      const prediction = Math.min(0.65, this.speed > 0 ? 2.5 / this.speed : 0);
      this.leadX = this.vx * prediction; this.leadZ = this.vz * prediction;
      lastX = x; lastY = y; lastZ = z; initialized = true;
    },
    reset() { initialized = false; this.vx = 0; this.vz = 0; this.speed = 0; this.leadX = 0; this.leadZ = 0; this.teleported = false; },
  };
}
