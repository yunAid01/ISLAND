'use strict'

// Player-planted flowers. Each used to be seven meshes (one draw call each), so a full
// garden of 200 added 1,400 draw calls. Here every stem, petal and centre shares one
// instanced mesh per part, which keeps the garden at three draw calls.
const FLOWER_CAPACITY = 200
const GROWN_SCALE = 1.75
const PETALS = 5

function createFlowerBed(T, parent, capacity = FLOWER_CAPACITY) {
  const part = (geometry, color, count) => {
    const mesh = new T.InstancedMesh(geometry, new T.MeshStandardMaterial({ color }), count)
    mesh.count = 0
    mesh.frustumCulled = false // instances span the island; the geometry's bounds do not
    parent.add(mesh)
    return mesh
  }
  const round = new T.SphereGeometry(1, 12, 9)
  const stems = part(new T.CylinderGeometry(.032, .032, .38, 5), 0x428348, capacity)
  const petals = part(round, 0xffffff, capacity * PETALS)
  const centers = part(round, 0xffbc32, capacity)
  const petalColors = [new T.Color(0xfff8ec), new T.Color(0xff8991)]
  const matrix = new T.Matrix4(), place = new T.Vector3(), size = new T.Vector3(), still = new T.Quaternion()
  const drawn = []

  // Same layout as the old flower(): offsets from the flower's base, scaled together when grown.
  function put(mesh, i, f, grow, dx, dy, dz, sx, sy = sx) {
    place.set(f.x + dx * grow, dy * grow, f.z + dz * grow)
    size.set(sx * grow, sy * grow, sx * grow)
    mesh.setMatrixAt(i, matrix.compose(place, still, size))
  }

  function draw(i, f) {
    const grow = f.grown ? GROWN_SCALE : 1
    put(stems, i, f, grow, 0, .19, 0, 1)
    for (let j = 0; j < PETALS; j++) {
      const k = i * PETALS + j
      put(petals, k, f, grow, .15 * Math.cos(j * 1.257), .43 + .15 * Math.sin(j * 1.257), 0, .11)
      petals.setColorAt(k, petalColors[f.slot ? 1 : 0])
    }
    put(centers, i, f, grow, 0, .43, .07, .105)
  }

  function sync(list) {
    const shown = Math.min(list.length, capacity)
    let changed = shown !== stems.count
    for (let i = 0; i < shown; i++) {
      const f = list[i], key = f.x + ',' + f.z + ',' + f.slot + ',' + !!f.grown
      if (drawn[i] === key) continue
      drawn[i] = key; draw(i, f); changed = true
    }
    drawn.length = shown
    if (!changed) return
    stems.count = centers.count = shown
    petals.count = shown * PETALS
    for (const mesh of [stems, petals, centers]) mesh.instanceMatrix.needsUpdate = true
    if (petals.instanceColor) petals.instanceColor.needsUpdate = true
  }

  return { sync }
}

if (typeof module !== 'undefined') module.exports = { createFlowerBed, FLOWER_CAPACITY }
