const test=require('node:test')
const assert=require('node:assert/strict')
const T=require('../../public/vendor/three.min.js')
const home=require('../../src/shared/home-terrain.js')
test('home land expands to about 5x with existing harbour notch and pond',()=>{
 const area=home.coast.reduce((sum,[x,z],i)=>{const [a,b]=home.coast[(i+1)%home.coast.length];return sum+x*b-z*a},0)
 assert.ok(Math.abs(area)/2>6800&&Math.abs(area)/2<8600)
 assert.ok(home.coast.every(([x,z])=>Math.hypot(x,z)<home.positionBudget))
 for(const [x,z] of [[-44,1],[0,-43],[10,42],[39,14],[14,-8],[24,0],[-3.44,-3.25]])assert.ok(home.walkable(x,z),[x,z].join())
 for(const [x,z] of [[23,2],[60,0],[15,-11.35],[25.9,0]])assert.equal(home.walkable(x,z),false)
})
test('terrace has two graded routes, while abrupt edges cannot be crossed',()=>{
 assert.equal(home.heightAt(10,10),1.6)
 assert.ok(home.earthworkClearance(5,9))
 assert.equal(home.earthworkClearance(2.56,-3.25),false)
 assert.ok(home.heightAt(5.5,9.5)>0&&home.heightAt(5.5,9.5)<1.6)
 assert.equal(home.heightAt(10,7.99),0)
 for(let x=3.2;x<8.1;x+=.1)assert.ok(home.canStep(x,9.5,x+.1,9.5),x)
 for(let x=14;x<19.1;x+=.1)assert.ok(home.canStep(x,10.5,x+.1,10.5),x)
 assert.equal(home.canStep(10,7.9,10,8.1),false)
 assert.equal(home.canStep(10,10,10,7.5),false)
 assert.deepEqual(home.safeStep(10,7.9,10,8.1),{x:10,z:7.9})
 const scene=new T.Scene()
 const built=home.build(T,scene)
 assert.equal(built.slopeMeshes.length,7,'terrace tops, ramps and the hill relief')
 assert.ok(scene.getObjectByName('home-expanded-ground'))
})

test('HOME-RELIEF: open meadows rise into gentle hills you can walk over from any side',()=>{
 const S=require('../../src/client/scenery/scatter.js')
 assert.ok(home.hills.length>=8,'hills: '+home.hills.length)
 assert.ok(home.hills.some(k=>home.heightAt(k.x,k.z)>=1.5),'at least one proper hill')
 for(const k of home.hills){
  assert.ok(home.heightAt(k.x,k.z)>.6,k.id)
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   for(const d of [k.r+1.5,k.r*.5]){
    const x=k.x+d*Math.cos(a),z=k.z+d*Math.sin(a)
    assert.ok(home.walkable(x,z),k.id+' stays inside the coast')
    assert.ok(Math.hypot(x,z)>=30,k.id+' leaves the village flat')
    assert.ok(x>home.west[0].start,k.id+' stays off the western highland')
    assert.ok(!home.onRamp(x,z)&&!home.patches.some(p=>S.insidePolygon(p[2],x,z)),k.id+' keeps ramps and ground patches flat')
   }
   // Walk straight over the hill: every small step is allowed, in both directions.
   const x0=k.x-(k.r+1)*Math.cos(a),z0=k.z-(k.r+1)*Math.sin(a)
   for(let u=0;u<1;u+=.02){
    const ax=x0+(k.r+1)*2*Math.cos(a)*u,az=z0+(k.r+1)*2*Math.sin(a)*u,bx=ax+(k.r+1)*2*Math.cos(a)*.02,bz=az+(k.r+1)*2*Math.sin(a)*.02
    if(home.walkable(ax,az)&&home.walkable(bx,bz)){assert.ok(home.canStep(ax,az,bx,bz),k.id);assert.ok(home.canStep(bx,bz,ax,az),k.id)}
   }
  }
  const rim=[k.x+k.r+.01,k.z]
  if(!home.hills.some(o=>o!==k&&Math.hypot(rim[0]-o.x,rim[1]-o.z)<o.r))assert.equal(home.heightAt(...rim),0,k.id+' meets the flat ground at its rim')
 }
})
test('HOME-RELIEF: the ground mesh follows the hills, and the ramps are stone stairs',()=>{
 const scene=new T.Scene(),{group}=home.build(T,scene)
 const relief=scene.getObjectByName('home-ground-relief')
 assert.ok(relief,'hill surface')
 const pos=relief.geometry.attributes.position
 let worst=0
 for(let i=0;i<pos.count;i+=7)worst=Math.max(worst,Math.abs(pos.getY(i)-home.heightAt(pos.getX(i),pos.getZ(i))-.006))
 assert.ok(worst<1e-3,'surface matches walking height: '+worst)
 const stairs=[];group.traverse(o=>{if(/-stairs-(west|east)$/.test(o.name))stairs.push(o)})
 assert.equal(stairs.length,4,'two stairs per terrace')
 for(const st of stairs)assert.ok(st.count>=6,st.name+' has steps: '+st.count)
 for(const t of home.terraces)for(const side of ['west','east'])assert.equal(scene.getObjectByName(t.id+'-ramp-'+side).visible,false,'flat slab hidden, still tappable')
})
