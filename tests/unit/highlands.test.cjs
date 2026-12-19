const test=require('node:test'),assert=require('node:assert/strict')
const home=require('../../src/shared/home-terrain.js'),mist=require('../../src/shared/mist-terrain.js')
const voyage=require('../../src/server/domain/voyage.cjs')
const T=require('../../public/vendor/three.min.js')
const base=[7984,1612.375,450.6875,388.8125,450.6875]
for(let id=0;id<5;id++)test('highlands '+id+' measures five times original walkable area and matches surface',()=>{
 const area=home.west[id],allowed=id?(x,z)=>voyage.dockWalk(id,x,z):home.walkable
 const {start,length,rows}=area
 let gain=0
 for(let i=1;i<rows.length;i++)gain+=(rows[i-1].width+rows[i].width)*length/(rows.length-1)
 assert.ok(Math.abs(gain/base[id]-4)<.045)
 const scene=new T.Scene()
 area.build(T,scene)
 const top=scene.getObjectByName('upland-'+id)
 scene.updateMatrixWorld()
 let highest=0,prev=start+1
 for(let i=0;i<100;i++){
   const x=start-length*i/100,z=0,h=area.height(x,z)
   assert.ok(allowed(x,z),[x,z].join())
   if(id===0)assert.ok(home.canStep(prev,0,x,0))
   if(id===1)assert.ok(Math.abs(mist.safeStep(prev,0,x,0).x-x)<.01)
   assert.ok(Math.abs(x)<home.positionBudget)
   prev=x
   highest=Math.max(h,highest)
   const ray=new T.Raycaster(new T.Vector3(x,30,z),new T.Vector3(0,-1,0))
   if(i%7===1)assert.ok(Math.abs(ray.intersectObject(top,false)[0].point.y-h)<.002)
 }
 assert.ok(highest>1.2)
 assert.ok(!allowed(start-length-1,0))
 assert.ok(!allowed(start-length/2,250))
})
