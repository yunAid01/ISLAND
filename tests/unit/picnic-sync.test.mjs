import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { seatFor } from '../../src/client/picnic/seat.mjs'

test('sync shares only valid outdoor seats and clears each independently', {timeout:10000}, async t => {
  const server = spawn(process.execPath, ['island.cjs'], {
    env: { TEST_ISLAND: '1', ISLAND_PRIVATE: '1' }
  })
  t.after(() => server.kill())
  const [line] = await once(server.stdout, 'data')
  const url = line.toString().match(/http:\S+/)[0]
  const asset = await fetch(url + 'src/client/picnic/seat.mjs')
  assert.equal(asset.status, 200)
  assert.match(asset.headers.get('content-type'), /javascript/)
  async function sync(slot, sitting = true, pos = seatFor(slot), bench = false) {
    const res = await fetch(url + 'sync', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ id: String(slot).repeat(32), profile: slot ? 'park' : 'yun',
        room: 0, ...pos, sitting, bench })
    })
    assert.equal(res.status, 200)
    return (await res.json()).peer
  }
  await Promise.all([sync(1), sync(0)])
  for (const slot of [0, 1]) {
    const peer = await sync(slot)
    assert.equal(peer.sitting, true)
    assert.deepEqual({x:peer.x,z:peer.z}, seatFor(1-slot))
  }
  assert.equal((await sync(0, false)).sitting, true)
  assert.equal((await sync(1)).sitting, false)
  for (const pos of [{x:0,z:0}, {...seatFor(0), room:1}, seatFor(1)]) {
    await sync(0, true, pos)
    assert.equal((await sync(1)).sitting, false)
  }
  const benchSeat=slot=>({x:slot?4.65:3.35,z:3})
  await sync(0,false,benchSeat(0),true)
  const onBench=await sync(1,false,benchSeat(1),true)
  assert.equal(onBench.bench,true)
  assert.deepEqual({x:onBench.x,z:onBench.z},benchSeat(0))
  assert.equal((await sync(0,false,benchSeat(0),true)).bench,true)
  await sync(0,false,benchSeat(0))
  assert.equal((await sync(1,false,benchSeat(1),true)).bench,false)
  await sync(0,false,benchSeat(1),true)
  assert.equal((await sync(1,false,benchSeat(1),true)).bench,false)
})
