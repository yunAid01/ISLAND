// MAP-02: a fresh random layout for each trip to an adventure island (2 아마존, 3 얼음, 4 용암, 5 다람쥐).
// The server rolls a seed when someone sails there; both players get the same seed, so they see
// the same island. The seed shapes the coastline (see coast.js) and scatters the scenery here.
// Landmarks, the dock, the fishing pond and the boss ring never move: scenery keeps clear of them.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./coast.js'))
  else root.IslandLayout = make(root.Coast)
})(typeof globalThis === 'object' ? globalThis : this, function (Coast) {
  'use strict'
  // Small fast seeded random numbers (mulberry32). Same seed, same sequence.
  function rng(seed) {
    let a = seed >>> 0
    return function () {
      a = (a + 0x6D2B79F5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }
  const newSeed = (random = Math.random) => 1 + Math.floor(random() * 2147483000)
  // What grows on each island. Weighted by repeating a kind.
  const kinds = Object.freeze([null, null,
    Object.freeze(['palm', 'palm', 'bush', 'bush', 'fern', 'rock', 'flower']),
    Object.freeze(['fir', 'fir', 'ice-rock', 'ice-rock', 'snowdrift', 'crystal']),
    Object.freeze(['spire', 'spire', 'basalt', 'basalt', 'vent', 'ash-bush']),
    Object.freeze(['oak', 'oak', 'mushroom', 'leaf-pile', 'rock', 'acorn-bush'])])
  // Places the game itself uses: the dock lane, the arrival spot, the fishing pond and its deck,
  // and the boss ring at (17, 0).
  function keepClear(x, z) {
    return (x > 19.3 && Math.abs(z) < 2.8) ||
      Math.hypot(x - 14, z + 11) < 3.4 || Math.hypot(x - 14, z + 8) < 2 ||
      Math.hypot(x - 17, z) < 3.2
  }
  // Scenery for one island and seed. reserved(x, z) lets the browser add landmark footprints.
  function scatter(land, seed, { reserved = () => false, count = 38 } = {}) {
    const list = kinds[land]
    if (!list) return []
    const random = rng((seed >>> 0) * 31 + land * 7919)
    const R = Coast.radii[land], out = []
    // Clumps make it look natural: a few centres, pieces gathered around them.
    const centres = Array.from({ length: 4 + Math.floor(random() * 3) }, () => {
      const a = random() * Math.PI * 2, d = R * (.35 + random() * .55)
      return { x: Coast.CX + Math.cos(a) * d, z: Math.sin(a) * d }
    })
    for (let tries = 0; tries < count * 40 && out.length < count; tries++) {
      const c = centres[tries % centres.length], spread = 1.2 + random() * 3.2, a = random() * Math.PI * 2
      const x = +(c.x + Math.cos(a) * spread).toFixed(2), z = +(Math.sin(a) * spread + c.z).toFixed(2)
      const edge = Coast.radius(land, Math.atan2(z, x - Coast.CX), seed) - Math.hypot(x - Coast.CX, z)
      if (edge < .9 || !Coast.inside(land, x, z, seed) || keepClear(x, z) || reserved(x, z)) continue
      if (out.some(p => Math.hypot(p.x - x, p.z - z) < .9)) continue
      const kind = list[Math.floor(random() * list.length)]
      out.push({ kind, x, z, s: +(.8 + random() * .5).toFixed(2), r: +(random() * Math.PI * 2).toFixed(2) })
    }
    return out
  }
  return { rng, newSeed, kinds, keepClear, scatter }
})
