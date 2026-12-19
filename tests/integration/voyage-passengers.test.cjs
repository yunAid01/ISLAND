const test=require('node:test'),assert=require('node:assert/strict')
const {setTimeout: delay}=require('node:timers/promises')
const {withServer,login,sync}=require('../fixtures/staging.cjs')

async function players(request){
  async function start(name){
    const cookie=(await login(request,name)).headers.get('set-cookie').split(';')[0]
    return async (action)=> {
      const res=await sync(request,name,cookie,{action,x:24,z:0})
      assert.equal(res.status,200)
      return res.json()
    }
  }
  return [await start('yun'),await start('park')]
}
const waitArrival=state=>delay(Math.max(0,state.expedition.arrive-state.now)+35)

test('shore friends do not appear aboard, and real boarding shares the boat', {timeout:16000}, async()=>{
  await withServer({KKUIK_DEPLOYMENT:'voyage-preview'},async request=>{
    const [a,b]=await players(request)
    await b()
    const solo=await a('sail3')
    assert.equal(solo.expedition.sharedBoat,false)
    await waitArrival(solo)
    await a()
    const follower=await b('sail3')
    assert.equal(follower.peer.slot,0,'friend is already visible on the destination island')
    assert.equal(follower.expedition.sharedBoat,false)
    await waitArrival(follower)
    await a()
    const leading=await a('sail0')
    const boarding=await b('sail0')
    assert.equal(boarding.expedition.arrive,leading.expedition.arrive)
    assert.equal(boarding.expedition.sharedBoat,true)
    assert.equal((await a()).expedition.sharedBoat,true)
  })
})

test('returning from different islands never forms a shared boat', {timeout:10000}, async()=>{
  await withServer({KKUIK_DEPLOYMENT:'voyage-preview'},async request=>{
    const [a,b]=await players(request)
    await a('sail1')
    const other=await b('sail2')
    await waitArrival(other)
    await a('sail0')
    assert.equal((await b('sail0')).expedition.sharedBoat,false)
    assert.equal((await a()).expedition.sharedBoat,false)
  })
})
