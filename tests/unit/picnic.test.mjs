import test from 'node:test'
import assert from 'node:assert/strict'
import { seatFor, canSit, toggleSeat, onMat } from '../../src/client/picnic/seat.mjs'

const outside = { room: 0, x: -3, z: 4.5 }
test('both profiles can sit at once in either order', () => {
  for (const order of [[0, 1], [1, 0]]) {
    const [a, b] = order.map(slot => toggleSeat(null, { ...outside, slot }))
    assert.ok(a && b)
    assert.ok(Math.abs(a.x - b.x) >= 1.35)
    assert.equal(a.z, b.z)
    assert.equal(toggleSeat(a, { ...outside, slot: order[0] }), null)
    assert.deepEqual(b, seatFor(order[1]))
  }
})
test('near any side outdoors only', () => {
  for (const [x,z] of [[-5.8,3],[-1.5,3],[-3,1.2],[-3,4.7]])
    assert.ok(canSit({ room: 0, x, z }))
  assert.ok(!canSit({ ...outside, room: 1 }))
  assert.ok(!canSit({ ...outside, x: 0 }))
  assert.equal(toggleSeat(null, { ...outside, slot: 2 }), null)
})


import { picnicControls, sitPose } from '../../src/client/picnic/seat.mjs'

test('Space consumes only picnic actions, retains seat and ignores repeats', () => {
  const c = picnicControls()
  const p = { ...outside, slot: 0 }
  assert.equal(c.use({ ...p, x: 5 }), false)
  assert.equal(c.prompt(p), '앉기')
  assert.equal(c.use(p), true)
  assert.equal(c.prompt(p), '일어나기')
  assert.equal(c.use(p, true), true)
  assert.equal(c.seat, seatFor(0))
  assert.equal(c.use(p), true)
  assert.equal(c.seat, null)
  c.use(p)
  c.reset()
  assert.equal(c.seat, null)
})

test('sit after walk animation without accumulating offsets', () => {
  const limbs = () => [{ rotation: {}, position: {} }, { rotation: {}, position: {} }]
  const rig = { body: { position: {}, rotation: { set() {} } }, legs: limbs(), arms: limbs() }
  sitPose(rig, 0)
  const y = rig.body.position.y
  sitPose(rig, 0)
  assert.equal(rig.body.position.y, y)
  assert.ok(y < 0)
  assert.ok(rig.legs.every(l => l.rotation.x < -1))
})

test('seats clear wide hair and bear ears while keeping arms on the mat', () => {
  const left = seatFor(0).x, right = seatFor(1).x
  // person() scales the head to 94%. Include both side hair and ears.
  const radius = 0.94 * Math.max(0.626 + 0.26, 0.57 + 0.263)
  assert.ok(right - left > 2 * radius)
  assert.ok(left - 0.69 >= -5.196 && right + 0.69 <= -2.074)
})

test('outlined feet rest on the mat throughout the breathing cycle', () => {
  const limbs = () => [{ rotation: {}, position: {} }, { rotation: {}, position: {} }]
  let pitch
  const body = { position: {}, rotation: { set(x) { pitch = x } } }
  const rig = { body, legs: limbs(), arms: limbs() }
  for (const phase of [0, Math.PI / 2, 3 * Math.PI / 2]) {
    sitPose(rig, phase / 0.003)
    // actor() leg pivot, rotated foot center and vertical extent of its ellipsoid.
    const angle = pitch + rig.legs[0].rotation.x
    const center = body.position.y + rig.legs[0].position.y * Math.cos(pitch)
      - rig.legs[0].position.z * Math.sin(pitch)
      - 0.17 * Math.cos(angle) - 0.045 * Math.sin(angle)
    const extent = 1.075 * Math.hypot(0.17 * Math.cos(angle), 0.215 * Math.sin(angle))
    const gap = center - extent - (0.043 + 0.03 / 2)
    assert.ok(gap >= 0 && gap < 0.03, 'foot clearance: ' + gap)
  }
})

test('hands meet in front and both feet extend past the coat on the blanket', () => {
  const limbs = () => [-1,1].map(() => ({ position: {}, rotation: {} }))
  const rig = { body: { position: {}, rotation: { set() {} } }, arms: limbs(), legs: limbs() }
  sitPose(rig, 0)
  for (const [i, side] of [-1,1].entries()) {
    const { position, rotation } = rig.arms[i]
    const handX = position.x + side * 0.064 * Math.cos(rotation.z) + 0.18 * Math.sin(rotation.z)
    assert.ok(Math.abs(handX) < 0.13 && position.z >= 0.4)
    const forward = rig.legs[i].position.z
    assert.ok(forward >= 0.3)
    assert.ok(seatFor(i).z + forward + 0.38 <= 4.146)
  }
})

test('sandwich follows the hands, reuses meshes and hides on standing', async () => {
  const { picnicSnack } = await import('../../src/client/picnic/seat.mjs')
  const T = (await import('../../public/vendor/three.min.js')).default
  const player = { body: new T.Group(), arms: [new T.Group(), new T.Group()] }
  picnicSnack(T, player, true, 0)
  const snack = player.body.children[0]
  const y = snack.position.y
  picnicSnack(T, player, true, 1500)
  assert.equal(player.body.children.length, 1)
  assert.ok(snack.visible && snack.position.y > y)
  assert.ok(player.arms[0].position.y > 0.7)
  picnicSnack(T, player, false, 2000)
  assert.equal(snack.visible, false)
})

test('only taps on the mat itself count as mat taps', () => {
  assert.equal(onMat(-3.635, 2.975), true)
  assert.equal(onMat(-2.08, 4.14), true)
  assert.equal(onMat(-1.9, 2.975), false)
  assert.equal(canSit({ room: 0, x: -1.9, z: 2.975 }), true)
})
