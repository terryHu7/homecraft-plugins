import { FLIGHT_RADIUS, FLIGHT_HEIGHT } from './flight-path.js';

export function createSleighSpace(space) {
  const start = { x: 0, y: 0, z: 0 }, end = { x: 0, y: 0, z: 0 };
  const radius = 0.8, reach = FLIGHT_RADIUS - radius;
  return {
    clear(from, to, fromHeading = 0, toHeading = fromHeading) {
      const turn = Math.atan2(Math.sin(toHeading - fromHeading), Math.cos(toHeading - fromHeading));
      const steps = Math.max(1, Math.ceil(Math.abs(turn) / 0.08));
      const padding = reach * (1 - Math.cos(turn / steps / 2));
      for (let step = 0; step < steps; step++) {
        const first = step / steps, last = (step + 1) / steps;
        const firstYaw = fromHeading + turn * first, lastYaw = fromHeading + turn * last;
        for (let index = 0; index <= 8; index++) {
          const offset = -reach + index * reach / 4;
          start.x = from.x + (to.x - from.x) * first + Math.sin(firstYaw) * offset;
          start.y = from.y + (to.y - from.y) * first;
          start.z = from.z + (to.z - from.z) * first + Math.cos(firstYaw) * offset;
          end.x = from.x + (to.x - from.x) * last + Math.sin(lastYaw) * offset;
          end.y = from.y + (to.y - from.y) * last;
          end.z = from.z + (to.z - from.z) * last + Math.cos(lastYaw) * offset;
          if (!space.clear(start, end, radius + padding, FLIGHT_HEIGHT, Math.abs(turn) < 1e-7)) return false;
        }
      }
      return true;
    },
  };
}
