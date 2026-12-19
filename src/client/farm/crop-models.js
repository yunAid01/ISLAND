// FARM-02: what one field plot looks like — a seed mound, a sprout, a leafy clump, then the ripe
// crop (carrot, strawberry, tomato, sunflower, pumpkin), all from basic shapes.
// plot(T, make, group) adds its own child group and redraws it only when crop or stage changes.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.CropModels = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  const SOIL = 0x8a6242, STEM = 0x5f9a45, LEAF = 0x77b552
  const stages = ['empty', 'seed', 'sprout', 'leaf', 'ripe']

  // Each part: [kind, color, x, y, z, sx, sy, sz]. Balls are scaled spheres, boxes are sizes.
  const young = {
    seed: [['ball', SOIL, 0, .03, 0, .22, .07, .22], ['ball', 0xd9c08a, 0, .09, 0, .035, .03, .035]],
    sprout: [['ball', SOIL, 0, .03, 0, .22, .06, .22], ['box', STEM, 0, .14, 0, .03, .22, .03],
      ['ball', LEAF, -.07, .25, 0, .08, .03, .045], ['ball', LEAF, .07, .27, 0, .08, .03, .045]],
    leaf: [['ball', SOIL, 0, .03, 0, .24, .06, .24], ['box', STEM, 0, .22, 0, .04, .38, .04],
      ['ball', LEAF, -.12, .3, 0, .14, .05, .08], ['ball', LEAF, .12, .38, .02, .14, .05, .08],
      ['ball', LEAF, 0, .45, -.1, .08, .05, .13], ['ball', 0x8cc463, 0, .5, .06, .09, .05, .09]]
  }
  const ripe = {
    carrot: [['ball', SOIL, 0, .03, 0, .24, .06, .24], ['ball', 0xf08a2c, 0, .1, 0, .1, .16, .1],
      ['box', 0x4f8f3a, 0, .3, 0, .03, .26, .03], ['ball', 0x6fb04a, -.07, .38, 0, .05, .13, .03],
      ['ball', 0x6fb04a, .07, .38, 0, .05, .13, .03]],
    strawberry: [['ball', SOIL, 0, .03, 0, .26, .06, .26], ['ball', 0x4f9a3f, 0, .14, 0, .24, .08, .24],
      ['ball', 0xe2384a, -.12, .12, .1, .06, .07, .06], ['ball', 0xe2384a, .13, .12, -.06, .06, .07, .06],
      ['ball', 0xe2384a, .02, .12, .15, .055, .065, .055], ['ball', 0xffffff, 0, .22, 0, .05, .04, .05]],
    tomato: [['ball', SOIL, 0, .03, 0, .24, .06, .24], ['box', 0x8a6a3e, 0, .4, 0, .03, .8, .03],
      ['ball', 0x4f9a3f, 0, .45, 0, .16, .28, .16], ['ball', 0xe5482f, -.12, .35, .08, .07, .07, .07],
      ['ball', 0xe5482f, .11, .55, .07, .07, .07, .07], ['ball', 0xe5482f, .02, .62, -.12, .065, .065, .065]],
    sunflower: [['ball', SOIL, 0, .03, 0, .22, .06, .22], ['box', 0x588947, 0, .5, 0, .05, .95, .05],
      ['ball', 0x7ca84f, -.12, .45, 0, .14, .04, .08], ['ball', 0xffd65c, 0, 1.02, .03, .24, .24, .05],
      ['ball', 0x785331, 0, 1.02, .07, .12, .12, .04]],
    pumpkin: [['ball', SOIL, 0, .03, 0, .3, .06, .3], ['ball', 0xe8892c, 0, .18, 0, .3, .2, .28],
      ['ball', 0xd9771f, .02, .18, .12, .12, .19, .1], ['box', 0x6b5a2a, 0, .4, 0, .04, .1, .04],
      ['ball', 0x5f9a45, .2, .1, -.15, .14, .04, .1]]
  }

  function parts(crop, stage) {
    if (stage === 'ripe') return ripe[crop] || young.leaf
    return young[stage] || []
  }

  // Same rule as the server's farm.stage (plot = [crop index or -1, stamp]).
  function stage([crop, stamp], now, grow) {
    if (crop < 0 || !stamp) return 'empty'
    if (stamp === 1) return 'seed'
    if (now >= stamp) return 'ripe'
    return 1 - (stamp - now) / grow < .4 ? 'sprout' : 'leaf'
  }

  function plot(T, make, parent) {
    const group = new T.Group()
    group.name = 'crop-plot'
    parent.add(group)
    let drawn = ''
    function clear() {
      for (const child of [...group.children]) {
        group.remove(child) // shapes are shared by the scene cache: dispose only the own material
        child.material?.dispose?.()
      }
    }
    function draw(crop, stage) {
      const key = stage === 'empty' ? 'empty' : crop + ':' + stage
      if (key === drawn) return false
      drawn = key
      clear()
      for (const [kind, ...p] of parts(crop, stage)) make[kind](...p, group)
      return true
    }
    return { group, draw }
  }

  return { stages, stage, plot, crops: Object.keys(ripe) }
})
