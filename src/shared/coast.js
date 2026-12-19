// COAST-01: the shoreline of each adventure island (2 아마존, 3 얼음, 4 용암, 5 다람쥐).
// A wavy outline instead of a perfect circle. It only ever bulges outward from the old radius,
// and it stays put at the dock (east) and the fishing pond (north), so nothing that used to be reachable is lost.
// Shared by the server (where you may walk) and the browser (what the land looks like).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.Coast = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  const CX = 14
  const radii = Object.freeze([0, 10, 12, 11, 12, 12])
  // Each island has its own coastline character:
  // 2 아마존: big soft lobes and bays · 3 얼음: sharp angular ice points
  // 4 용암: jagged rocky edge · 5 다람쥐: five round leaf-like lobes.
  const profiles = [null, null,
    { base: .9, waves: [[2, 1.0, .7], [3, .6, 2.1], [7, .15, 4.4]] },
    { base: .8, sharp: true, waves: [[4, .8, 2.6], [6, .45, .4], [11, .2, 1.9]] },
    { base: .7, waves: [[6, .45, 4.1], [11, .35, 3.3], [17, .25, .8]] },
    { base: .9, waves: [[5, .85, 1.4], [10, .2, 5.2]] }]
  const tri = x => 2 / Math.PI * Math.asin(Math.sin(x))
  // seed 0 (or none) is the original coast. Other seeds shift each wave's phase and size a little,
  // so a new trip gets a new shoreline that still has the island's own character.
  function shift(seed, k) {
    let h = (seed >>> 0) ^ (k * 0x9E3779B1)
    h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35); h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
  function radius(land, angle, seed = 0) {
    const R = radii[land] || 0, p = profiles[land]
    if (!p) return R
    let wave = p.base, k = 0
    for (const [f, amp, ph] of p.waves) {
      const ph2 = seed ? ph + shift(seed, k) * Math.PI * 2 : ph, amp2 = seed ? amp * (.7 + .6 * shift(seed, k + 10)) : amp
      wave += amp2 * (p.sharp ? tri(f * angle + ph2) : Math.sin(f * angle + ph2)); k++
    }
    // Keep the old edge at the dock (east, angle 0) and behind the fishing pond (north, -π/2),
    // where the bank and pier are built right up to the sea.
    const a = Math.atan2(Math.sin(angle), Math.cos(angle))
    const dock = Math.min(1, Math.abs(a) / .6), pond = Math.min(1, Math.max(0, Math.abs(a + Math.PI / 2) - .45) / .8)
    return R + Math.min(2.4, Math.max(0, wave)) * dock * dock * pond * pond
  }
  // Walkable grass: a little inside the outline so feet stay off the sand edge.
  function inside(land, x, z, seed = 0) {
    const R = radii[land] || 0, d = Math.hypot(x - CX, z)
    if (d < R) return true
    return d < R + (radius(land, Math.atan2(z, x - CX), seed) - R) * .8
  }
  return { CX, radii, radius, inside }
})
