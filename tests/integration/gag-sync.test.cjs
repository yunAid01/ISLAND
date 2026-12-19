'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { cue, GAG_MS, REST_MS } = require('../../src/server/domain/gag.cjs')
const { gagPose, restBubble } = require('../../src/client/gag/comic.js')
const { withServer, login, sync } = require('../fixtures/staging.cjs')

const player = () => ({ x: 0, z: 0, room: 0, snack: 3, fish: 1, pet: { full: 40 }, voyage: { arrive: 0 } })

test('복슬이 화장실 연출은 연출이 끝날 때까지 한 번만 시작된다', () => {
  const u = player()
  assert.equal(cue(u, 'petGag', 1000), 'petGag')
  assert.equal(u.gag, 1000)
  assert.equal(cue(u, 'petGag', 1000 + GAG_MS - 1), null, 'pressing again mid-scene does not restart it')
  assert.equal(u.gag, 1000)
  assert.equal(cue(u, 'petGag', 1000 + GAG_MS), 'petGag')
  u.voyage.arrive = 9e9
  assert.equal(cue(u, 'petGag', 20000), null, 'not while sailing')
  assert.deepEqual([u.snack, u.fish, u.pet.full], [3, 1, 40], 'inventory and pet stay the same')
})

test('플레이어 화장실은 집 안 화장실 문 앞에서만, 한 번씩', () => {
  const u = player()
  assert.equal(cue(u, 'rest', 100), null, 'outdoors')
  Object.assign(u, { room: 1, x: 0, z: 2 })
  assert.equal(cue(u, 'rest', 100), null, 'far from the door')
  Object.assign(u, { z: -3 })
  assert.equal(cue(u, 'rest', 100), 'rest')
  assert.equal(cue(u, 'rest', 100 + REST_MS - 1), null)
  assert.equal(u.rest, 100)
  assert.equal(cue(u, 'hello', 9000), null)
})

test('연출 단계: 쭈그리기 → 💩와 뿌듯함, 문 안 → 쏴아 → 끝', () => {
  assert.deepEqual(gagPose(0), { squat: true, poop: false })
  assert.deepEqual(gagPose(1600), { squat: false, poop: true })
  assert.equal(gagPose(GAG_MS), null)
  assert.equal(gagPose(-1), null)
  assert.equal(restBubble(0), '🚪 잠시만요…')
  assert.equal(restBubble(2600), '쏴아~ 개운하다!')
  assert.equal(restBubble(REST_MS), null)
})

test('상대 화면에도 같은 연출 시각이 한 번만 전달된다', { timeout: 12000 }, async () => {
  await withServer({ KKUIK_DEPLOYMENT: 'voyage-preview' }, async request => {
    const as = async name => {
      const cookie = (await login(request, name)).headers.get('set-cookie').split(';')[0]
      return async changes => (await sync(request, name, cookie, changes)).json()
    }
    const yun = await as('yun'), park = await as('park')
    await park({})
    const first = await yun({ action: 'petGag' })
    const again = await yun({ action: 'petGag' })
    assert.equal(first.gag, again.gag, 'a repeat inside the scene keeps the first stamp')
    assert.equal((await park({})).peer.gag, first.gag)
    const door = await yun({ room: 1, x: 0, z: -3, action: 'rest' })
    assert.ok(door.rest)
    const seen = await park({ room: 1, x: 0, z: 2 })
    assert.equal(seen.peer.rest, door.rest)
    assert.deepEqual([seen.peer.room, door.snack, door.fish], [1, first.snack, first.fish])
  })
})

test('효과음은 연출 시간표의 각 지점을 지날 때 한 번씩만 난다', () => {
  const { comicCues } = require('../../src/client/gag/comic.js')
  assert.deepEqual(comicCues('rest', undefined, 30), ['door'], 'first sight right after the start plays the door')
  assert.deepEqual(comicCues('rest', 30, 60), [], 'nothing new between frames')
  assert.deepEqual(comicCues('rest', 2400, 2520), ['flush'])
  assert.deepEqual(comicCues('rest', 2520, 2600), [], 'the flush does not repeat')
  assert.deepEqual(comicCues('gag', undefined, 10), ['strain'])
  assert.deepEqual(comicCues('gag', 1400, 1800), ['plop', 'proud'], 'two points in one slow frame both play, in order')
  assert.deepEqual(comicCues('rest', undefined, 2000), [], 'a scene first seen long after it began skips the past')
  assert.deepEqual(comicCues('rest', 2900, 3100), [], 'nothing after the scene ends')
})
