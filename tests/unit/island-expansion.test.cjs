const test=require('node:test'),assert=require('node:assert/strict')
const {fresh,trip,islandRadii,dockWalk,extraEncounters}=require('../../src/server/domain/voyage.cjs')
test('expanded play spaces connect to preserved dock and contain each original creature',()=>{
 const mobs=extraEncounters()
 assert.equal(new Set(mobs.map(m=>m.kind)).size,10)
 for(let n=1;n<=5;n++){
  assert.ok(islandRadii[n]>=10)
  for(const x of [6,14,22,24])assert.ok(dockWalk(n,x,0))
  assert.ok(!dockWalk(n,n===1?25:3,n===1?4:13))
  assert.ok(dockWalk(n,14,-8))
  assert.equal(mobs.filter(m=>m.land===n&&dockWalk(n,m.x,m.z)).length,2)
 }
})
test('harbor and fishing boardwalk reject each other’s actions',()=>{
 const p={x:24,z:0,fish:0}
 assert.equal(trip(p,'fish',12,[]),'')
 assert.equal(p.bite,0)
 p.x=14;p.z=-8
 assert.equal(trip(p,'sail2',20,[]),'')
 trip(p,'fish',30,[],()=>.9)
 assert.ok(p.bite>30)
 p.x=24;p.z=0
 assert.match(trip(p,'sail2',40,[]),/출항/)
 assert.equal(p.bite,0)
})
test('two players share secondary enemy damage without changing the boss or loot',()=>{
 const encounters=[{hp:0},{hp:3}];encounters.extra=extraEncounters()
 const mob=encounters.extra[0]
 const p=()=>({x:mob.x,z:mob.z,tool:4,voyage:{...fresh(),land:1}})
 const a=p(),b=p()
 trip(a,'hit',20,encounters);assert.equal(mob.hp,1)
 trip(b,'hit',30,encounters);assert.equal(mob.hp,0)
 trip(a,'loot',40,encounters);assert.equal(a.voyage.gear,0)
 assert.equal(encounters[1].hp,3)
})
