'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const T = require('../../public/vendor/three.min.js')
const { createFlowerBed } = require('../../src/client/garden/flower-bed.js')

const at = (mesh, i) => {
  const m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3()
  mesh.getMatrixAt(i, m); m.decompose(p, q, s); return { p, s }
}

test('any number of planted flowers draws as three instanced meshes', () => {
  const parent = new T.Group(), bed = createFlowerBed(T, parent)
  assert.equal(parent.children.length, 3)
  assert.ok(parent.children.every(m => m.isInstancedMesh))
  const list = Array.from({ length: 200 }, (_, i) => ({ x: i % 20 - 10, z: Math.floor(i / 20) - 5, slot: i % 2 }))
  bed.sync(list)
  const [stems, petals, centers] = parent.children
  assert.equal(stems.count, 200); assert.equal(centers.count, 200); assert.equal(petals.count, 1000)
  assert.equal(parent.children.length, 3, 'no meshes are added per flower')
})

test('a flower keeps the old shape, petal colour by planter and grows when watered', () => {
  const parent = new T.Group(), bed = createFlowerBed(T, parent)
  const [stems, petals, centers] = parent.children
  bed.sync([{ x: 2, z: 3, slot: 0 }, { x: -1, z: 0, slot: 1 }])
  const stem = at(stems, 0), center = at(centers, 0)
  assert.ok(stem.p.distanceTo(new T.Vector3(2, .19, 3)) < 1e-6)
  assert.ok(center.p.distanceTo(new T.Vector3(2, .43, 3.07)) < 1e-6)
  assert.ok(Math.abs(center.s.x - .105) < 1e-6)
  const c = new T.Color()
  petals.getColorAt(0, c); assert.equal(c.getHex(), 0xfff8ec)
  petals.getColorAt(5, c); assert.equal(c.getHex(), 0xff8991)

  bed.sync([{ x: 2, z: 3, slot: 0, grown: true }, { x: -1, z: 0, slot: 1 }])
  const grown = at(centers, 0)
  assert.ok(grown.p.distanceTo(new T.Vector3(2, .43 * 1.75, 3 + .07 * 1.75)) < 1e-6, 'grows from its base like before')
  assert.ok(Math.abs(grown.s.x - .105 * 1.75) < 1e-6)
  assert.ok(at(centers, 1).p.distanceTo(new T.Vector3(-1, .43, .07)) < 1e-6, 'other flower is unchanged')
})

test('a shorter list hides the extra flowers instead of leaving them', () => {
  const parent = new T.Group(), bed = createFlowerBed(T, parent)
  bed.sync([{ x: 0, z: 0, slot: 0 }, { x: 1, z: 0, slot: 0 }])
  bed.sync([{ x: 0, z: 0, slot: 0 }])
  assert.equal(parent.children[0].count, 1)
  assert.equal(parent.children[1].count, 5)
})
