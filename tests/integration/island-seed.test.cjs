'use strict'
// MAP-02: each trip rolls a new island layout seed; a friend already there keeps it, so both
// players stand on the same random island.
const test=require('node:test'),assert=require('node:assert/strict')
const {setTimeout: delay}=require('node:timers/promises')
const {withServer,login,sync}=require('../fixtures/staging.cjs')

async function players(request){
  async function start(name){
    const cookie=(await login(request,name)).headers.get('set-cookie').split(';')[0]
    return async(action)=>{const res=await sync(request,name,cookie,{action,x:24,z:0});assert.equal(res.status,200);return res.json()}
  }
  return [await start('yun'),await start('park')]
}
const waitArrival=state=>delay(Math.max(0,state.expedition.arrive-state.now)+35)

test('새로 출항하면 섬 모양 씨앗이 새로 나오고, 먼저 와 있는 친구와는 같은 씨앗을 본다',{timeout:20000},async()=>{
  await withServer({KKUIK_DEPLOYMENT:'voyage-preview'},async request=>{
    const [a,b]=await players(request)
    assert.equal((await a()).expedition.seed,0,'home island has no random seed')
    const first=await a('sail2')
    assert.ok(first.expedition.seed>0)
    await waitArrival(first)
    const joined=await b('sail2')
    assert.equal(joined.expedition.seed,first.expedition.seed,'friend arrives on the same island')
    await waitArrival(joined)
    await a('sail0');await b('sail0')
    await waitArrival(await a())
    const again=await a('sail2')
    assert.ok(again.expedition.seed>0)
    assert.notEqual(again.expedition.seed,first.expedition.seed,'a new trip, a new island')
  })
})
