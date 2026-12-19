// BUILD-01: simple shapes for the 12 furniture items, and a per-house layout that follows the
// server list [{id,x,z,r}] (r = quarter turns). Placeholders on purpose: Gemini owns the final look.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.Furniture = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  // [shape, colour, x, y, z, w, h, d] — boxes are w×h×d, cylinders use w as radius and h as height.
  const shapes = {
    chair: [['box', 0xd29a62, 0, .22, 0, .5, .08, .5], ['box', 0xd29a62, 0, .5, -.22, .5, .5, .07], ['box', 0x9b6a3f, 0, .1, 0, .42, .2, .42]],
    table: [['box', 0xc78a55, 0, .52, 0, 1, .07, .7], ['cyl', 0x8f5f37, 0, .25, 0, .08, .5]],
    bed: [['box', 0xf7efe2, 0, .2, 0, .95, .3, 1.5], ['box', 0x8cb7e6, 0, .38, .2, .95, .08, 1], ['box', 0xffffff, 0, .4, -.52, .6, .14, .3], ['box', 0xa8744a, 0, .45, -.74, .95, .6, .06]],
    rug: [['cyl', 0xe58a8a, 0, .045, 0, .62, .03]],
    lamp: [['cyl', 0x5d6b77, 0, .45, 0, .04, .9], ['cyl', 0xffe3a3, 0, .95, 0, .2, .24]],
    plant: [['cyl', 0xc97850, 0, .15, 0, .17, .3], ['ball', 0x5db36a, 0, .48, 0, .26, .3]],
    bookshelf: [['box', 0x9b6a3f, 0, .65, 0, .9, 1.3, .32], ['box', 0x6e9de0, -.2, .85, .04, .3, .3, .26], ['box', 0xe8b14d, .2, .4, .04, .35, .3, .26]],
    wardrobe: [['box', 0xe6d3b5, 0, .8, 0, .9, 1.6, .5], ['box', 0xb88b5a, 0, .8, .26, .03, 1.4, .02]],
    frame: [['box', 0x7d5536, 0, .9, 0, .6, .45, .05], ['box', 0x9ed6e8, 0, .9, .03, .5, .35, .02]],
    clock: [['box', 0x8f5f37, 0, .7, 0, .34, 1.4, .26], ['cyl', 0xfff6e0, 0, 1.15, .14, .12, .03]],
    counter: [['box', 0xf4f1ea, 0, .45, 0, 1.2, .9, .55], ['box', 0x6c7a86, 0, .91, 0, 1.24, .04, .6]],
    tank: [['box', 0x6c7a86, 0, .25, 0, .9, .5, .45], ['box', 0x7fd3e8, 0, .75, 0, .86, .5, .42], ['ball', 0xff9a4d, .15, .78, 0, .06, .04]],
    // yard (BUILD-01 ②)
    fence: [['box', 0xfff7ea, -.42, .35, 0, .1, .7, .1], ['box', 0xfff7ea, .42, .35, 0, .1, .7, .1], ['box', 0xf3e6cf, 0, .48, 0, 1, .09, .05], ['box', 0xf3e6cf, 0, .22, 0, 1, .09, .05]],
    planter: [['box', 0xb9774a, 0, .16, 0, .7, .32, .4], ['ball', 0xff8fb0, -.18, .4, 0, .14, .12], ['ball', 0xffe07a, .18, .4, 0, .13, .12], ['ball', 0x6fbf73, 0, .36, .08, .16, .1]],
    'garden-bench': [['box', 0x8ac0d8, 0, .38, 0, 1.2, .08, .42], ['box', 0x8ac0d8, 0, .66, -.19, 1.2, .3, .06], ['box', 0x5a6b78, -.5, .17, 0, .08, .34, .38], ['box', 0x5a6b78, .5, .17, 0, .08, .34, .38]],
    lantern: [['cyl', 0x3f4a52, 0, .55, 0, .05, 1.1], ['box', 0xffe9a8, 0, 1.18, 0, .26, .3, .26], ['box', 0x3f4a52, 0, 1.36, 0, .32, .06, .32]]
  }
  function make(T, id) {
    const g = new T.Group()
    for (const [kind, color, x, y, z, w, h, d] of shapes[id] || [['box', 0xcccccc, 0, .2, 0, .4, .4, .4]]) {
      const geometry = kind === 'box' ? new T.BoxGeometry(w, h, d) : kind === 'cyl' ? new T.CylinderGeometry(w, w, h, 20) : new T.SphereGeometry(w, 14, 10)
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: .75, transparent: id === 'tank' && y > .5, opacity: id === 'tank' && y > .5 ? .55 : 1 }))
      mesh.position.set(x, y, z); if (kind === 'ball' && d !== undefined) mesh.scale.y = h / w
      mesh.castShadow = mesh.receiveShadow = true; g.add(mesh)
    }
    g.name = 'furniture-' + id
    return g
  }
  function room(T, parent) {
    const group = new T.Group(); group.name = 'furniture'; parent.add(group)
    let drawn = ''
    function draw(list = []) {
      const key = JSON.stringify(list)
      if (key === drawn) return
      drawn = key
      for (const old of [...group.children]) { group.remove(old); old.traverse(m => { m.geometry?.dispose(); m.material?.dispose() }) }
      for (const p of list) { const g = make(T, p.id); g.position.set(p.x, 0, p.z); g.rotation.y = p.r * Math.PI / 2; group.add(g) }
    }
    return { group, draw }
  }
  return { shapes, make, room }
})
