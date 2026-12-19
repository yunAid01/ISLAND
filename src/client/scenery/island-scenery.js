// MAP-02: the scenery pieces scattered on adventure islands by src/shared/island-layout.js.
// Each piece is a named Three.js group (so a Blender .glb with the same name can replace it later),
// built from the page's shape helpers. `solid` says how wide a piece blocks walking (0 = walk through).
(function (root) {
  'use strict'
  const solid = Object.freeze({
    palm: .32, fir: .38, oak: .36, spire: .5, rock: .55, 'ice-rock': .55, basalt: .55, crystal: .35, mushroom: .3,
    bush: 0, fern: 0, flower: 0, snowdrift: 0, vent: 0, 'ash-bush': 0, 'leaf-pile': 0, 'acorn-bush': 0
  })
  // h = { T, ball, cone, mesh, group } from the page.
  function build(h, kind) {
    const { T, ball, cone, mesh } = h
    const g = new T.Group(); g.name = 'scenery-' + kind
    const rock = (color, x, y, z, s) => {
      const o = mesh(new T.DodecahedronGeometry(1, 0), color, x, y, z, g)
      o.scale.set(s, s * .7, s * .9); o.material.flatShading = true; o.material.roughness = .95; return o
    }
    switch (kind) {
      case 'palm': {
        cone(g, 0x7a4a32, 0, .72, 0, .1, 1.44, .17)
        for (let k = 0; k < 7; k++) {
          const a = k * 2.4, leaf = ball([0x287956, 0x56a947, 0xa5cf39][k % 3], .56 * Math.cos(a), 1.5 + .12 * (k % 3), .56 * Math.sin(a), .8, .12, .3, g)
          leaf.rotation.set(0, -a, .35 * (k % 3 - 1), 'YXZ')
        }
        for (const s of [-1, 1]) ball(0xe89031, s * .15, 1.26, .14, .14, .19, .14, g)
        break
      }
      case 'bush': ball(0x3f8f4a, 0, .3, 0, .55, .42, .5, g); ball(0x5fae52, .3, .38, .12, .38, .32, .36, g); ball(0x2f7a45, -.28, .28, -.1, .36, .3, .34, g); break
      case 'fern': for (let k = 0; k < 5; k++) { const l = ball(0x4f9d4a, .22 * Math.cos(k * 1.26), .18, .22 * Math.sin(k * 1.26), .42, .06, .14, g); l.rotation.set(0, -k * 1.26, .5) } break
      case 'rock': rock(0x8a8a80, 0, .25, 0, .6); rock(0x9a998c, .5, .12, .25, .3); break
      case 'flower': for (let k = 0; k < 5; k++) { const x = .3 * Math.cos(k * 2.5), z = .3 * Math.sin(k * 2.5); cone(g, 0x4d9a42, x, .15, z, .02, .3, .02); ball([0xff6f91, 0xffd447, 0xffffff, 0xc58bff][k % 4], x, .32, z, .09, .07, .09, g) } break
      case 'fir':
        cone(g, 0x6b4a36, 0, .35, 0, .09, .7, .14)
        for (let k = 0; k < 3; k++) { const w = .84 - .17 * k; cone(g, 0x39828b, 0, .82 + .48 * k, 0, .07, .97, w); cone(g, 0xecfaff, 0, 1 + .48 * k, 0, .045, .91, w * .94) }
        break
      case 'ice-rock': { const o = rock(0xbfe6f7, 0, .3, 0, .62); o.material.metalness = .1; o.material.roughness = .35; rock(0xe8f8ff, .45, .15, -.2, .3); break }
      case 'snowdrift': ball(0xf6fbff, 0, .05, 0, .9, .22, .6, g); ball(0xffffff, .4, .08, .2, .5, .18, .4, g); break
      case 'crystal':
        for (let k = 0; k < 3; k++) {
          const c = mesh(new T.OctahedronGeometry(.28, 0), 0x9fe3ff, .18 * (k - 1), .4 + .12 * (k % 2), .1 * k, g)
          c.scale.set(.7, 1.8 - .3 * k, .7); c.rotation.z = (k - 1) * .3
          c.material.emissive = new T.Color(0x4fb6e8); c.material.emissiveIntensity = .35; c.material.flatShading = true
        }
        break
      case 'spire': {
        const hgt = 1.1; cone(g, 0x332b40, 0, hgt / 2, 0, .3, hgt, .7).material.flatShading = true
        cone(g, 0xff8830, 0, hgt, 0, .3, .08, .32).material.emissive = new T.Color(0xb3400d)
        break
      }
      case 'basalt': rock(0x2e2833, 0, .28, 0, .62); rock(0x3b3440, -.45, .14, .2, .32); break
      case 'vent': {
        cone(g, 0x3a3038, 0, .18, 0, .18, .36, .55).material.flatShading = true
        const glow = ball(0xff7a2a, 0, .36, 0, .16, .06, .16, g); glow.material.emissive = new T.Color(0xff4a0e); glow.material.emissiveIntensity = .9
        break
      }
      case 'ash-bush': ball(0x4a3a4f, 0, .26, 0, .48, .36, .44, g); ball(0xe0703a, .2, .44, .1, .1, .1, .1, g); ball(0xe0703a, -.18, .4, -.08, .08, .08, .08, g); break
      case 'oak': {
        cone(g, 0x6b4528, 0, .62, 0, .12, 1.24, .2)
        const leaf = [0xe08a3a, 0xc8553a, 0xf2c14e]
        ball(leaf[0], 0, 1.55, 0, .92, .66, .86, g); ball(leaf[1], .28, 1.9, .14, .64, .5, .6, g); ball(leaf[2], -.3, 1.7, -.2, .5, .42, .5, g)
        break
      }
      case 'mushroom':
        cone(g, 0xf4ead4, 0, .22, 0, .1, .44, .13)
        ball(0xd9453b, 0, .48, 0, .36, .2, .36, g)
        for (let k = 0; k < 4; k++) ball(0xffffff, .2 * Math.cos(k * 1.6), .58, .2 * Math.sin(k * 1.6), .05, .03, .05, g)
        break
      case 'leaf-pile': for (let k = 0; k < 4; k++) ball([0xe08a3a, 0xc8553a, 0xf2c14e, 0xb8642e][k], .25 * Math.cos(k * 1.7), .06, .25 * Math.sin(k * 1.7), .34, .09, .28, g); break
      case 'acorn-bush':
        ball(0x7d8a3a, 0, .3, 0, .5, .38, .46, g)
        for (let k = 0; k < 3; k++) { const a = k * 2.1; ball(0x8a5a2b, .4 * Math.cos(a), .36, .4 * Math.sin(a), .08, .1, .08, g); ball(0x5b3a1e, .4 * Math.cos(a), .45, .4 * Math.sin(a), .085, .04, .085, g) }
        break
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
    return g
  }
  const api = { solid, build }
  if (typeof module === 'object' && module.exports) module.exports = api
  else root.IslandScenery = api
})(typeof globalThis !== 'undefined' ? globalThis : this)
