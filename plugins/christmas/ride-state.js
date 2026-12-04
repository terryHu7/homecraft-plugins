export function huntProgress(entries) {
  let total = 0, found = 0;
  for (const entry of entries) if (entry.kind === 'huntGifts') { total++; if (entry.claimed) found++; }
  return { total, found, complete: total > 0 && found === total };
}

export function createSleighMotion(home, safe, bounds) {
  const position = { x: home.x, y: home.y, z: home.z }, next = { ...position };
  let heading = 0, speed = 0, route = [], cursor = 0, blocked = false;
  function allowed(point) {
    return Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.z)
      && point.y >= 0.4 && point.y <= 80 && Math.hypot(point.x - home.x, point.z - home.z) <= 36
      && point.x >= bounds.x0 + 3 && point.x < bounds.x1 - 3 && point.z >= bounds.z0 + 3 && point.z < bounds.z1 - 3;
  }
  return {
    position,
    get heading() { return heading; },
    get speed() { return speed; },
    get returning() { return cursor < route.length; },
    get docked() { return Math.hypot(position.x - home.x, position.y - home.y, position.z - home.z) < 0.08; },
    get blocked() { return blocked; },
    follow(points) { if (!points?.length || !points.every(allowed)) return false; route = points; cursor = 0; speed = 0; return true; },
    stop() { speed = 0; route = []; cursor = 0; },
    update(seconds, input) {
      const dt = Number.isFinite(seconds) ? Math.max(0, Math.min(0.05, seconds)) : 0;
      blocked = false;
      if (cursor < route.length) {
        const target = route[cursor], distance = Math.hypot(target.x - position.x, target.y - position.y, target.z - position.z);
        const fraction = distance ? Math.min(1, dt * 7 / distance) : 1;
        next.x = position.x + (target.x - position.x) * fraction; next.y = position.y + (target.y - position.y) * fraction; next.z = position.z + (target.z - position.z) * fraction;
        if (Math.hypot(target.x - position.x, target.z - position.z) > 0.01) heading = Math.atan2(target.x - position.x, target.z - position.z);
        speed = 7;
        if (fraction === 1) cursor++;
      } else {
        heading -= Math.max(-1, Math.min(1, input.x || 0)) * dt * 1.5;
        const desired = Math.max(-1, Math.min(1, -(input.z || 0))) * (input.run ? 12 : 8);
        speed += Math.max(-dt * 10, Math.min(dt * 10, desired - speed));
        next.x = position.x + Math.sin(heading) * speed * dt; next.z = position.z + Math.cos(heading) * speed * dt;
        next.y = position.y + ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * 4 * dt;
      }
      if (!allowed(next) || !safe(position, next)) { speed = 0; route = []; cursor = 0; blocked = true; return; }
      position.x = next.x; position.y = next.y; position.z = next.z;
      if (cursor >= route.length && route.length) { route = []; cursor = 0; speed = 0; }
    },
  };
}
