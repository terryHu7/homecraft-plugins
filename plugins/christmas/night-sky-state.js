export function createWishMeteorClock(reducedMotion, random = Math.random) {
  let wait = 45 + random() * 45, age = -1, count = 0;
  return {
    update(dt, allowed) {
      if (!allowed || reducedMotion) { age = -1; wait = Math.max(wait, 15); return false; }
      if (age >= 0) {
        age += Math.min(0.1, Math.max(0, dt));
        if (age >= 1.6) { age = -1; wait = 45 + random() * 45; }
      } else {
        wait -= Math.min(0.1, Math.max(0, dt));
        if (wait <= 0) { age = 0; count++; }
      }
      return age >= 0;
    },
    get age() { return age; },
    getState() { return { active: age >= 0, age, nextIn: wait, count }; },
  };
}
