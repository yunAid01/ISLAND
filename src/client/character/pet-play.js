// PET-02: our pets play together when the two of us stand close (both screens use the same rule,
// driven by time, so nothing extra is sent). Pets run in a ring around the point between us,
// chasing each other, and hop now and then.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.PetPlay = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  const RANGE = 5.5
  const near = (a, b) => !!a && !!b && Math.hypot(a.x - b.x, a.z - b.z) < RANGE
  const middle = (a, b) => ({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 })
  function spot(i, total, t, mid) {
    const angle = t * .0011 + i * 2 * Math.PI / Math.max(total, 1)
    const r = 1.7 + .25 * Math.sin(t * .003 + i * 1.7)
    return { x: mid.x + r * Math.sin(angle), z: mid.z + r * Math.cos(angle) }
  }
  // A short hop in each ~1.9 s beat, offset per pet.
  function hop(i, t) {
    const u = ((t + i * 610) % 1900) / 1900
    return u < .28 ? 3 * (u / .28) * (1 - u / .28) * .8 : 0
  }
  return { RANGE, near, middle, spot, hop }
})
