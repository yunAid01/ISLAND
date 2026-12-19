const test=require('node:test'),assert=require('node:assert/strict')
const {withServer,login,sync}=require('../fixtures/staging.cjs')
test('isolated preview requires invitation, binds profiles and keeps data off production',async()=>{
  const start=check=>withServer({KKUIK_DEPLOYMENT:'voyage-preview'},check)
  await start(async request=>{
    assert.equal((await request('src/client/voyage.js')).status,401)
    assert.match(await (await request('')).text(),/검수판/)
    assert.equal((await login(request,'third')).status,403)
    const cookie=(await login(request,'yun')).headers.get('set-cookie').split(';')[0]
    assert.equal((await sync(request,'park',cookie)).status,403)
    assert.equal((await (await sync(request,'yun',cookie,{x:24,action:'sail4'})).json()).expedition.land,4)
    const other=(await login(request,'park')).headers.get('set-cookie').split(';')[0]
    const state=await (await sync(request,'park',other,{x:24,action:'sail4'})).json()
    assert.equal(state.peer.slot,0)
    await sync(request,"yun",cookie,{tool:5})
    const guest=await (await sync(request,"park",other,{})).json()
    assert.equal(guest.peer.tool,5)
  })
  await start(async request=>{
    const cookie=(await login(request,'yun')).headers.get('set-cookie').split(';')[0]
    assert.equal((await (await sync(request,'yun',cookie)).json()).expedition.land,0)
  })
})
