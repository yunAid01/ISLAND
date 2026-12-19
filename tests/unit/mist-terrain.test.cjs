const test=require('node:test')
const assert=require('node:assert/strict')
const ground=require('../../src/shared/mist-terrain.js')
const server=require('../../src/server/domain/voyage.cjs')

test('Mist expands west with a distinct bounded coast while preserving the fishing dock',()=>{
 const cost=ground.coast.reduce((area,[x,z],i)=>{
  const [nx,nz]=ground.coast[(i+1)%ground.coast.length]
  assert.ok(Math.hypot(x,z)<28,'coast fits the existing server position budget')
  return area+x*nz-z*nx
 },0)
 assert.ok(Math.abs(cost)/2>4.5*Math.PI*100)
 for(const [x,z] of [[24,0],[23,.8],[14,-8],[-18,-6],[-20,6],[7,17]])assert.ok(server.dockWalk(1,x,z),[x,z].join())
 for(const [x,z] of [[25,4],[18,16],[-26,16],[14,-11.35],[-3,9],[-14,14.9],[-12,0]])assert.ok(!server.dockWalk(1,x,z),[x,z].join())
 assert.equal(server.dockWalk(2,-18,-6),false,'other islands do not grow')
})

test('the boardwalk crosses water without opening adjacent river cells',()=>{
 const {bridge}=ground
 for(const x of [-15,-14,-13,-12,-11,-10,-9])assert.ok(server.dockWalk(1,x,bridge.z))
 assert.equal(server.dockWalk(1,-14,bridge.z+.95),false)
 const at=ground.safeStep(-14,bridge.z,-14,bridge.z+2)
 assert.equal(at.x,-14)
 assert.ok(at.z<=bridge.z+bridge.halfWidth)
 assert.ok(Math.abs(ground.safeStep(-12,bridge.z,-10,bridge.z).x+10)<1e-8)
})
