'use strict';

// One short segment per pet, measured on the browser's monotonic clock.
// Server timestamps identify duplicates only; device clocks need not agree.
function createPetMotion() {
  let start, target, received, duration;
  const intervals = [];
  function reset() {
    start = target = null;
    intervals.length = 0;
  }
  function sample(time) {
    if (!target) return null;
    const t = duration ? Math.max(0, Math.min(1, (time - received) / duration)) : 1;
    return { x: start.x + (target.x - start.x) * t, z: start.z + (target.z - start.z) * t };
  }
  function push(pet, time) {
    if (!pet) return reset();
    const gap = time - received;
    if (!target || pet.warp !== target.warp || pet.room !== target.room || gap > 1500) {
      reset();
      start = target = { ...pet };
      received = time;
      duration = 0;
      return;
    }
    if (pet.sampledAt != null && pet.sampledAt <= target.sampledAt) return;
    // Retarget from the current interpolated position, never a previous frame.
    start = sample(time);
    target = { ...pet };
    received = time;
    intervals.push(gap);
    if (intervals.length > 6) intervals.shift();
    const distance = Math.hypot(target.x - start.x, target.z - start.z);
    const buffer = Math.min(650, Math.max(85, ...intervals));
    duration = Math.max(buffer, Math.min(1000, distance * 1000 / 7));
  }
  return { reset, push, sample };
}

if (typeof module !== 'undefined') module.exports = { createPetMotion };
