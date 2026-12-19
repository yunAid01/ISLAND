const test=require('node:test')
const vm=require('node:vm')
const {loadScene}=require('../fixtures/scene.cjs')
test('forest pair, farmers and paths animate deterministically',()=>{
 vm.runInContext(`
 const forest=forestScene(T)
 const find=name=>forest.scene.getObjectByName(name)
 for(const name of ['bridge','ladder','shop','farm','snow','coal','farmer0','farmer1'])assert.ok(find(name),name)
 forest.tick(1)
 const pos=find('snow').position.clone()
 forest.tick(2)
 assert.ok(find('snow').position.distanceTo(pos)>.1)
 forest.tick(1)
 assert.ok(find('snow').position.equals(pos))
 forest.dispose()
 `,loadScene())
})
test('walking alternates forward reach and leaves both feet centred at rest',()=>{
 vm.runInContext(`
 for(const fps of [30,60,120]){
   const actor=person()
   let lo=0,hi=0
   for(let i=0;i<fps;i++){
     actor.animate(0,3/fps,i*1000/fps,1/fps)
     const z=actor.legs[0].position.z
     lo=Math.min(lo,z);hi=Math.max(hi,z)
     assert.ok(Math.abs(z+actor.legs[1].position.z)<.001)
   }
   assert.ok(lo<-.08&&hi>.08)
   for(let i=0;i<fps;i++)actor.animate(0,0,1000+i*1000/fps,1/fps)
   assert.ok(Math.abs(actor.legs[0].position.z)<.001)
 }
 `,loadScene())
})
test('distinct landmarks in five playable worlds and the nursery preview',()=>{
 vm.runInContext(`{
   for(const id of ['harbor-beacon','mist-glow','river-lilies','polar-arch','ember-vent']){
     const node=s.getObjectByName(id)
     assert.ok(node&&node.children.length>=3,id)
   }
   const preview=forestScene(T)
   assert.ok(preview.scene.getObjectByName('farm-wheel'))
   preview.dispose()
 }`,loadScene())
})
