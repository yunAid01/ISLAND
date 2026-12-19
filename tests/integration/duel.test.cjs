const test=require('node:test'),assert=require('node:assert/strict')
const {duel}=require('../../src/server/domain/duel.cjs')
const {fresh}=require('../../src/server/domain/voyage.cjs')
const {withServer,login,sync}=require('../fixtures/staging.cjs')
const player=slot=>({slot,x:slot?5:-5,z:1,tool:4,time:0,voyage:fresh()})
function pair(){
  const a=player(0),b=player(1)
  duel(a,b,'arena',0);duel(b,a,'arena',0)
  duel(a,b,'readyArena',10);duel(b,a,'readyArena',20)
  return [a,b]
}
test('both ready, countdown, range, cooldown, victory lock, rematch and safe return',()=>{
  const [a,b]=pair()
  a.x=-1;b.x=1
  duel(a,b,'duelHit',3019);assert.equal(b.ring.hp,5)
  a.x=-2
  duel(a,b,'duelHit',3020);assert.equal(b.ring.hp,5)
  a.tool=5
  duel(a,b,'duelHit',3500);assert.equal(b.ring.hp,4)
  duel(a,b,'duelHit',3800);assert.equal(b.ring.hp,4)
  for(let t=4400;t<=7100;t+=900){b.time=t;duel(a,b,'duelHit',t)}
  assert.equal(b.ring.hp,0);assert.equal(a.ring.match.winner,0)
  a.time=7200
  duel(b,a,'duelHit',7200);assert.equal(a.ring.hp,5)
  duel(a,b,'readyArena',7300);duel(b,a,'readyArena',7400)
  assert.equal(b.ring.hp,5);assert.equal(b.ring.match.start,10400)
  duel(a,b,'exitArena',7500)
  assert.equal(a.ring,undefined);assert.equal(a.x,-5);assert.equal(a.z,1)
  assert.equal(b.ring.match,null);assert.deepEqual(a.voyage,fresh())
})
test('timeout awards draw and stale opponents cannot take damage',()=>{
 const [a,b]=pair()
 b.time=93020
 assert.equal(duel(a,b,'duelHit',93020).winner,-1)
 const [x,y]=pair()
 duel(x,y,'duelHit',7000)
 assert.equal(x.ring.match,null);assert.equal(y.ring.hp,5)
})
test('two authenticated sessions only see arena peers and cannot start alone',async()=>{
 await withServer({KKUIK_DEPLOYMENT:'voyage-preview'},async request=>{
   async function user(name){
     const cookie=(await login(request,name)).headers.get('set-cookie').split(';')[0]
     return async action=>(await sync(request,name,cookie,{action,tool:5})).json()
   }
   const a=await user('yun'),b=await user('park')
   await a('arena');assert.equal((await b('duelHit')).peer,null)
   assert.equal((await a('readyArena')).expedition.arena.start,undefined)
   assert.equal((await b('arena')).peer.slot,0)
   assert.ok((await b('readyArena')).expedition.arena.start)
   assert.equal((await a('duelHit')).expedition.arena.opponent,5)
   assert.equal((await b('flower')).flowers.length,0)
   await b('exitArena');assert.equal((await a()).expedition.arena.start,undefined)
 })
})
