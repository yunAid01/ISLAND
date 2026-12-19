'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {setTimeout:delay}=require('node:timers/promises')
const {withServer,login,sync}=require('../fixtures/staging.cjs')

test('expedition spear transmits misses and valid hits to both HTTP sessions', {timeout:12000}, async()=>{
  await withServer({KKUIK_DEPLOYMENT:'voyage-preview'},async request=>{
    async function player(name) {
      const cookie=(await login(request,name)).headers.get('set-cookie').split(';')[0]
      return async changes=>{
        const reply=await sync(request,name,cookie,{x:24,z:0,...changes})
        assert.equal(reply.status,200)
        return reply.json()
      }
    }
    const a=await player('yun'),b=await player('park')
    const crossing=await a({action:'sail1'})
    await b({action:'sail1'})
    await delay(Math.max(0,crossing.expedition.arrive-crossing.now)+45)
    await b({x:8})
    const miss=await a({x:6,action:'hit',tool:5})
    assert.equal(miss.expedition.hp,3)
    assert.equal(miss.swing,miss.now)
    assert.equal(miss.msg,'새싹 창 · 사거리 밖')
    const remote=await b({x:8})
    assert.equal(remote.peer.tool,5)
    assert.equal(remote.peer.swing,miss.swing)
    const tooSoon=await a({x:13,action:'hit',tool:5})
    assert.equal(tooSoon.expedition.hp,3)
    assert.equal(tooSoon.swing,miss.swing)
    await delay(710)
    const hit=await a({x:13,action:'hit',tool:5})
    assert.equal(hit.expedition.hp,1)
    assert.equal(hit.swing,hit.now)
    assert.equal((await b({x:8})).peer.swing,hit.swing)
  })
})
