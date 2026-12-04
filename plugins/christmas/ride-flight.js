export function createSleighPilot(home, bounds, clear) {
  const position = { x: home.x, y: home.y, z: home.z }, next = { ...position }, vertical = { ...position };
  let heading = 0, speed = 0, returning = false, returnPhase = 'rise', blocked = false, landed = false;
  let blockReason = null;
  const ceiling = Math.max(80, home.y + 16);
  function allowed(target, targetHeading) {
    if (target.x < bounds.x0 + 4 || target.x > bounds.x1 - 4 || target.z < bounds.z0 + 4 || target.z > bounds.z1 - 4) { blockReason = 'world-boundary'; return false; }
    if (!clear(position, target, heading, targetHeading)) { blockReason = 'obstacle'; return false; }
    return true;
  }
  return {
    position,
    update(seconds, input) {
      const delta = Number.isFinite(seconds) ? Math.max(0, Math.min(0.05, seconds)) : 0;
      next.x = position.x; next.y = position.y; next.z = position.z; blocked = false; blockReason = null;
      let nextHeading = heading;
      if (returning) {
        speed = 0;
        if (returnPhase === 'rise') {
          next.y = Math.min(ceiling, position.y + delta * 9);
          if (next.y >= ceiling - 0.01) returnPhase = 'home';
        } else if (returnPhase === 'home') {
          const distance = Math.hypot(home.x - position.x, home.z - position.z), fraction = distance ? Math.min(1, delta * 12 / distance) : 1;
          next.x += (home.x - position.x) * fraction; next.z += (home.z - position.z) * fraction;
          if (distance > 0.1) nextHeading = Math.atan2(home.x - position.x, home.z - position.z);
          if (fraction === 1) returnPhase = 'land';
        } else {
          next.y = Math.max(home.y, position.y - delta * 7);
          if (next.y <= home.y + 0.01) { landed = true; nextHeading = 0; }
        }
      } else {
        landed = false;
        const targetSpeed = -Math.max(-1, Math.min(1, input.z || 0)) * (input.run ? 14 : 10);
        speed += Math.max(-delta * 9, Math.min(delta * 9, targetSpeed - speed));
        nextHeading -= Math.max(-1, Math.min(1, input.x || 0)) * delta * 1.5;
        next.x += Math.sin(nextHeading) * speed * delta; next.z += Math.cos(nextHeading) * speed * delta;
        next.y += ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * delta * 6;
        next.y = Math.max(home.y, Math.min(ceiling, next.y));
      }
      if (!allowed(next, nextHeading)) {
        const reason = blockReason;
        vertical.x = position.x; vertical.y = next.y; vertical.z = position.z;
        if (next.y !== position.y && allowed(vertical, heading)) position.y = next.y;
        else if (nextHeading !== heading && allowed(position, nextHeading)) heading = nextHeading;
        blockReason = reason;
        speed = 0; blocked = true; landed = false;
        if (returning) { returning = false; returnPhase = 'rise'; }
        return;
      }
      position.x = next.x; position.y = next.y; position.z = next.z; heading = nextHeading;
    },
    returnHome() { returning = true; returnPhase = 'rise'; landed = false; },
    stop() { speed = 0; returning = false; landed = false; },
    reset() { position.x = home.x; position.y = home.y; position.z = home.z; heading = 0; speed = 0; returning = false; landed = false; blocked = false; blockReason = null; returnPhase = 'rise'; },
    get heading() { return heading; },
    get speed() { return speed; },
    get landed() { return landed; },
    get returning() { return returning; },
    getState() { return { position: { ...position }, heading, speed, returning, blocked, blockReason, landed, ceiling }; },
  };
}
