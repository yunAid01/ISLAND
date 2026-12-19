// Exercise real Three.js transforms without a browser or GPU. No pixel assertions.
const test=require('node:test')
const assert=require('node:assert/strict')
test('all island scenes, sailing and journal initialize with real Three.js objects',()=>{
const fs=require('fs'),vm=require('vm'),html=fs.readFileSync('public/index.html','utf8')
const noop=()=>{}
function dummy(tag=''){return new Proxy({tag,append(n){this.children.push(n)},replaceChildren(){this.children=[]},open:false,textContent:'',style:{setProperty:noop},children:[],querySelectorAll:()=>[],getBoundingClientRect:()=>({width:1,height:1}),showModal(){this.open=true},close(){this.open=false}}, {get:(o,k)=>k in o?o[k]:()=>dummy()})}
const ctx={console,matchMedia:()=>({matches:false}),THREE:{...require(process.cwd()+'/public/vendor/three.min.js'),WebGLRenderer:class{constructor(){return dummy()}}},devicePixelRatio:1,innerWidth:960,innerHeight:640,document:dummy(),Option:class{},Path2D:class{},requestAnimationFrame:noop,location:{pathname:'/private/'},performance,sessionStorage:{getItem:noop},localStorage:{},crypto,setTimeout,clearTimeout,addEventListener:noop}
for(const m of html.matchAll(/\bid=["']?([\w-]+)/g))ctx[m[1]]=dummy()
ctx.document.body=dummy();ctx.document.createElement=tag=>dummy(tag);ctx.window=ctx
ctx.document.querySelector=k=>ctx[k.slice(1)]||dummy()
ctx.document.getElementById=k=>ctx[k]||dummy()
ctx.assert=assert
vm.createContext(ctx)
vm.runInContext(fs.readFileSync('src/shared/mist-terrain.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/shared/home-terrain.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/shared/outfit-code.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/shared/items.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/shared/pets.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/shared/coast.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/shared/island-layout.js','utf8'),ctx)
vm.runInContext(fs.readFileSync('src/shared/closet.js','utf8'),ctx)
for(const f of ['gag/comic.js','island-water.js','coast-beach.js','home-districts.js','voyage.js','bag/bag-view.js','bag/bag.js','profile/profile.js','pet-motion.js','garden/flower-bed.js','touch/drag.js','landmark/ice-bell.js','landmark/lava-volcano.js','landmark/amazon-rainforest.js','landmark/ice-and-mist.js','landmark/squirrel-island.js','landmark/world-relief.js','landmark/home-landmarks.js','character/wardrobe.js','character/separation.js','character/pet-play.js','character/closet-view.js','dex/dex.js','shop/shop.js','map/island-map.js','home/furniture.js','scenery/scatter.js','scenery/ground-texture.js','scenery/atmosphere.js','scenery/wind.js','scenery/island-scenery.js','audio/island-audio.js','audio/island-music.js','camera/follow-cam.js','farm/sunflower.js','farm/crop-models.js'])vm.runInContext(fs.readFileSync('src/client/'+f,'utf8'),ctx)
const js=html.split('<script>')[1].split('</script>')[0].replace("import('./src/client/picnic/seat.mjs')",'new Promise(()=>{})')
vm.runInContext(js,ctx)
vm.runInContext(`ready=true
for(const [weapon,duration] of [[4,380],[5,620]]){
 const serial=Date.now()+offset+weapon
 function poseAt(u){
   me.animate(0,0,1000,1/60)
   me.hold(weapon,serial,1000+duration*u)
   return [me.body.rotation.y,me.body.rotation.x,me.arms[1].position.z]
 }
 const neutral=poseAt(0), windup=poseAt(.22), hit=poseAt(.49)
 assert.ok(weapon===4 ? (windup[0]-neutral[0])*(hit[0]-neutral[0])<0 : hit[2]-windup[2]>.17)
 assert.deepEqual(poseAt(1),neutral)
 me.animate(0,0,1000,1/60)
 assert.equal(me.arms[1].rotation.y,0)
}
const outlines=new Set()
for(let id=1;id<=15;id++){
 const model=catchModel(id)
 const box=new T.Box3().setFromObject(model)
 assert.ok(box.min.x<-.45&&box.max.x>.25)
 outlines.add(box.getSize(new T.Vector3()).toArray().map(v=>v.toFixed(3)).join('/'))
 assert.ok(model.getObjectByName('swimmer'))
}
assert.equal(outlines.size,15)
const homePaths=outside.getObjectByName('home-districts')
assert.ok(outside.getObjectByName('home-waves').getObjectByName('rolling-shore-foam'))
assert.ok(s.getObjectByName('moving-water-mist'))
assert.equal(outside.getObjectByName('home-shallows').visible,false,'the old static shelf cannot cut through the lifted water')

assert.ok(homePaths?.getObjectByName('village-plaza'),'shared plaza belongs to the home scene')
assert.ok(homePaths.getObjectByName('home-route-wharf').material.color.getHex()!==homePaths.getObjectByName('home-route-fishing').material.color.getHex())
for(const id of ['apricot','mint','orchard'])assert.ok(homePaths.getObjectByName('home-route-'+id))

{
 const oldX=x,oldZ=z
 const updateHarbor=(land,arrive=0)=>voyage.update({now:Date.now(),expedition:{land,hp:3,letters:[],arrive,book:0,guide:{names:['꾸익 섬','안개섬','아마존 강섬','얼음섬','용암섬'],species:[],weapons:[]}}})
 updateHarbor(0)
 assert.ok(outside.getObjectByName('garden-details')?.isInstancedMesh)
 assert.ok(outside.getObjectByName('harbor-glow')?.isSprite)
 assert.ok(ground.material.map && lawn.material.map && beach.material.map)
 assert.ok(s.getObjectByName('voyage-sky'))
 assert.equal(voyage.raining,false)
 assert.ok(s.getObjectByName('rain-streaks')?.isInstancedMesh)

 x=0;z=2;assert.notEqual(voyage.prompt(),'선장에게 말 걸기')
 x=24;z=0;frame(900)
 const captain=s.getObjectByName('harbor-dog-captain')
 assert.ok(captain?.visible)
 assert.equal(voyage.prompt(),'선장에게 말 걸기')
 const before=actions.length
 assert.equal(voyage.useAction(),true)
 assert.ok(journal.open)
 assert.ok(journal.children.some(n=>n.textContent==='어느 섬으로 갈까?'))
 assert.equal(journal.children.filter(n=>n.tag==='button').length,6,'close plus five voyages')
 assert.ok(!journal.children.some(n=>n.tag==='details'),'opens destinations directly, not the full journal')
 assert.equal(actions.length,before,'opening is not a departure')
 const mist=journal.children.find(n=>n.tag==='button'&&n.textContent.includes('안개섬'))
 mist.onclick()
 assert.equal(actions.pop(),'sail1')
 assert.ok(!journal.open)
 updateHarbor(1);x=24;z=0
 voyage.useAction()
 const back=journal.children.find(n=>n.tag==='button'&&n.textContent.includes('꾸익 섬'))
 assert.equal(journal.children.filter(n=>n.tag==='button').length,2,'close plus return')
 back.onclick()
 assert.equal(actions.pop(),'sail0')
 updateHarbor(1,Date.now()+3000);frame(920)
 assert.ok(!captain.visible,'captain stays ashore')
 assert.equal(voyage.prompt(),'항해 중')
 voyage.useAction();assert.ok(!journal.open)
 updateHarbor(0);x=oldX;z=oldZ
}
for(const lookCode of ['03001','01201','00000','11112']){
  me.style(lookCode,0)
  for(let n=0;n<20;n++)me.animate(.072,0,20*n,.02)
  assert.ok(me.body.rotation.y>1.4)
  assert.ok(me.legs.some(leg=>leg.position.y>.34))
  me.express(true,400,true)
  me.animate(0,0,1060,.016)
  me.express(true,1060,true)
  assert.ok(me.arms[0].rotation.z < -1.5)
  for(let n=0;n<65;n++)me.animate(0,0,1100+n*16,.016)
  me.express(false,2200,true)
  assert.ok(Math.abs(me.legs[0].rotation.x)<.001)
  assert.ok(Math.abs(me.arms[0].rotation.z)<.25)
  me.p.updateMatrixWorld(true)
  me.p.traverse(child=>assert.ok(child.matrixWorld.elements.every(Number.isFinite)))
}
for(const actor of [me,other])for(const n of [4,5]){
 actor.hold(n,Date.now()-170,2200)
 assert.ok(actor.mount.children[n-1].visible)
 assert.ok(actor.mount.children.slice(5).some(g=>g.visible))
 actor.hold(0,null,2900)
 assert.ok(actor.mount.children.every(g=>!g.visible))
}
for(const actor of [me,other]){
 const serial=Date.now()+offset
 const draw=(n,t)=>actor.hold(n,serial,t)
 draw(4,10000);const swordReady=actor.mount.quaternion.clone()
 draw(4,10185);assert.ok(swordReady.angleTo(actor.mount.quaternion)>.5)
 draw(4,10400);assert.ok(swordReady.angleTo(actor.mount.quaternion)<.05)
 draw(5,11000)
 const support=actor.arms[0],primary=actor.arms[1]
 const origin=actor.mount.position.clone().applyQuaternion(primary.quaternion).add(primary.position)
 const axis=new T.Vector3(0,1,0).applyQuaternion(actor.mount.quaternion).applyQuaternion(primary.quaternion)
 const wrist=new T.Vector3(-.064,-.18,.045).normalize().applyQuaternion(support.quaternion)
 wrist.multiplyScalar(.30*support.scale.y).add(support.position).sub(origin)
 const along=wrist.dot(axis)
 assert.ok(along>0&&along<1)
 assert.ok(wrist.addScaledVector(axis,-along).length()<.11,'support hand stays near the spear shaft')
 globalThis.matchMedia=()=>({matches:true})
 const quietSerial=Date.now()+offset+1
 actor.hold(4,quietSerial,12000);const still=actor.mount.quaternion.clone()
 actor.hold(4,quietSerial,12185)
 assert.ok(still.angleTo(actor.mount.quaternion)<.001)
 globalThis.matchMedia=()=>({matches:false})
}
{
// The harbor belongs to the home scene and the clear deck stays between its lights.
const shallows=outside.getObjectByName('home-shallows')
assert.ok(shallows?.geometry.attributes.color,'shallow water fades into open sea')
const rim=shallows.geometry.attributes.position
for(let i=0;i<rim.count;i++){
 const a=rim.getX(i),b=rim.getZ(i)
 assert.ok(Math.hypot(a,b)>21.78+tideLine(Math.atan2(b,a)),'shallows stay outside walkable grass')
}
const lamps=outside.children.filter(o=>o.name==='harbor-lantern')
assert.equal(lamps.length,4)
for(const lamp of lamps)assert.ok(Math.abs(lamp.position.z)>1.13)
lightHome(12)
const daylight=sun.intensity
lightHome(21)
assert.ok(sun.intensity<daylight)
assert.ok(lamps.every(o=>o.material.emissiveIntensity>0))
lightHome(12)
assert.equal(sun.intensity,daylight)
assert.ok(lamps.every(o=>o.material.emissiveIntensity===0))
}
buddy.express(true,1,true)
assert.equal(buddy.faceMat.map,buddy.maps[4])
buddy.animate(0,0,2000,.016)
assert.notEqual(buddy.faceMat.map,buddy.maps[4])
for(let i=0;i<=5;i++){
voyage.update({now:Date.now(),expedition:{land:i,hp:3,letters:[],arrive:0,worn:8,book:0,guide:{names:['a','b','c','d','e','f'],species:[],weapons:[]}}})
frame(1000+i*20)
assert.equal(voyage.land,i)
if(i===4){
 const crater=s.getObjectByName('offshore-crater')
 assert.ok(crater,'Lava Island has a crater beyond its shore')
 const island=crater.parent
 const deck=island.children.filter(o=>o.name==='basalt-plank')
 assert.equal(deck.length,14)
 assert.ok(deck.every(o=>o.geometry.parameters.depth===2.5&&o.material.color.getHex()<0x505050))
 const path=island.children.filter(o=>o.name==='amber-inlay')
 assert.ok(path.length>=6)
 for(const marker of path){
   assert.ok(voyage.walkable(marker.position.x,marker.position.z))
   assert.ok(marker.material.emissiveIntensity>0)
 }
 assert.equal(path[0].position.x,23.5)
 assert.equal(path[0].position.z,-.75)
 assert.ok(Math.hypot(crater.position.x-14,crater.position.z)>13.7)
 assert.ok(!voyage.walkable(crater.position.x,crater.position.z))
 assert.ok(voyage.walkable(24,0)&&voyage.walkable(21,0)&&voyage.walkable(14,-8))
 const oldX=x,oldZ=z
 x=20.3;z=-5.6
 frame(1081)
 cam.updateMatrixWorld()
 const summit=crater.localToWorld(new T.Vector3(0,1.6,0)).project(cam)
 assert.ok(Math.abs(summit.y)<.85,'lookout keeps the crater below the top of the frame')
 x=14;z=-8
 assert.ok(voyage.fishingSpot())
 x=oldX;z=oldZ;frame(1082)
}
{const bell=s.getObjectByName('landmark:ice-bell');assert.equal(!!bell&&bell.parent.visible,i===3,'ice bell shows only on ice island')
 const vol=s.getObjectByName('landmark:lava-volcano');assert.equal(!!vol&&vol.parent.visible,i===4,'lava volcano shows only on lava island')
 const boss=s.getObjectByName('lava-dragon-boss');assert.equal(!!boss&&boss.parent.visible,i===4,'lava dragon boss shows only on lava island')
 const tree=s.getObjectByName('landmark:amazon-great-tree');assert.equal(!!tree&&tree.parent.visible,i===2,'amazon great tree shows only on amazon island')
 const wild=s.getObjectByName('amazon-wildlife');assert.equal(!!wild&&wild.parent.visible,i===2,'amazon wildlife shows only on amazon island')
 const jboss=s.getObjectByName('amazon-jungle-boss');assert.equal(!!jboss&&jboss.parent.visible,i===2,'amazon jungle boss shows only on amazon island')
 const palace=s.getObjectByName('landmark:ice-palace');assert.equal(!!palace&&palace.parent.visible,i===3,'ice palace shows only on ice island')
 const iboss=s.getObjectByName('ice-crystal-boss');assert.equal(!!iboss&&iboss.parent.visible,i===3,'ice crystal boss shows only on ice island')
 const grove=s.getObjectByName('mist-squirrel-grove');assert.equal(!!grove&&grove.parent.visible,i===1,'mist squirrel grove shows only on mist island')
 const oak=s.getObjectByName('landmark:squirrel-oak-house');assert.equal(!!oak&&oak.parent.visible,i===5,'squirrel oak house shows only on squirrel island')
 const king=s.getObjectByName('squirrel-acorn-king');assert.equal(!!king&&king.parent.visible,i===5,'acorn king boss shows only on squirrel island')
 const shrine=s.getObjectByName('landmark:mist-shrine');assert.equal(!!shrine&&shrine.parent.visible,i===1,'mist shrine shows only on mist island')
 if(i>=1){const relief=s.getObjectByName('island-relief-'+i);assert.ok(relief&&relief.parent.visible,'3D island relief shows on expedition island '+i)}
 if(i>=1){const arena=s.getObjectByName('boss-arena-'+i);assert.ok(arena&&arena.parent.visible,'boss arena shows on expedition island '+i)}
 if(i===2){assert.equal(voyage.walkable(tree.position.x,tree.position.z),false);assert.ok(voyage.walkable(tree.position.x+3.5,tree.position.z))}
 if(i===3){assert.equal(voyage.walkable(bell.position.x-1.15,bell.position.z),false);assert.ok(voyage.walkable(bell.position.x,bell.position.z))}}
assert.equal(outside.visible,i===0)
{
 const points=[]
 for(const [player,ang,local] of [[me,angleLocal,true],[other,angleGuest,false]]){
   const t=20000+i*2500
   player.p.visible=true;player.p.position.set(14,0,-8)
   player.p.updateMatrixWorld(true)
   ang(0,0,t);ang(1,0,t+1);ang(1,0,t+1400)
   const target=voyage.castPoint(local)
   assert.ok(voyage.inFishingWater(target.x,target.z))
   assert.ok(!voyage.inFishingWater(14,-8))
   assert.ok(!voyage.inFishingWater(24,0))
   assert.ok(player.body.rotation.y>2.9||player.body.rotation.y < -2.9,'angler faces pond')
   points.push(target)
 }
 assert.notEqual(points[0].x,points[1].x)
 const liveLines=s.children.flatMap(g=>g.visible?g.children.filter(o=>o.isLine):[])
 assert.ok(liveLines.filter(line=>{
   const a=line.geometry.getAttribute('position'),i=a.count-1
   return voyage.inFishingWater(a.getX(i),a.getZ(i))&&a.getY(i)>=points[0].y
 }).length>=2,'both final line tips float over water')
 assert.ok(s.children.some(g=>g.visible&&g.children.some(o=>o.userData.fishingWater)),'active island renders water')
}
{
 // Every expedition island must carry the whole pond on land, with no scenery standing in the water.
 const islands=s.children.filter(g=>g.children.some(o=>o.userData.fishingWater)&&g.children.some(o=>o.name==='mist-terrain'||o.name==='island-floor'))
 assert.equal(islands.length,5)
 const mistIsland=islands[0]
 if(i===1||i===4){
   const farSea=s.getObjectByName('moving-water-expedition')
   const nearSea=islands[i-1].getObjectByName(i===1?'moving-water-mist':'moving-water-lava')
   assert.ok(nearSea.position.y-farSea.position.y>.242,'overlapping swell envelopes cannot cut through each other')
 }

 assert.ok(mistIsland.getObjectByName('mist-owl'),'owl perches at the arrival tree')
 assert.ok(mistIsland.getObjectByName('bent-tree').position.z< -2)
 assert.ok(mistIsland.getObjectByName('mist-bank').material.opacity<.4)
 const rocks=mistIsland.children.filter(o=>o.name==='mist-reef')
 if(i===1)assert.ok(rocks.length>=3&&rocks.every(o=>!voyage.walkable(o.position.x,o.position.z)),'reefs stay in the sea')
 const lights=mistIsland.children.filter(o=>o.name==='mist-lantern')
 assert.equal(lights.length,2)
 assert.ok(lights.every(o=>Math.abs(o.position.z)>1.13&&o.material.emissiveIntensity>0))
 for(const g of islands.slice(1))assert.ok(!g.getObjectByName('mist-owl')&&!g.getObjectByName('mist-bank'))
 const pond=islands[0].children.find(o=>o.userData.fishingWater)
 for(const [j,g] of islands.entries()){
   const bankGround=g.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&Math.abs(o.position.y+.48)<.01)
   if(g!==mistIsland)assert.ok(g.getObjectByName('island-floor')&&g.getObjectByName('island-beach'),'wavy grass + beach')
   for(let k=0;k<32;k++){
     const a=k*Math.PI/16,px=pond.position.x+1.12*pond.scale.x*Math.cos(a),pz=pond.position.z+1.12*pond.scale.y*Math.sin(a)
     assert.ok(g===mistIsland?MistTerrain.walkable(px,pz):Math.hypot(px-Coast.CX,pz)<Coast.radius(j+1,Math.atan2(pz,px-Coast.CX))||bankGround.some(o=>((px-o.position.x)/o.scale.x)**2+((pz-o.position.z)/o.scale.z)**2<1),'pond rim rests on land')
   }
   assert.ok(!g.children.some(o=>o.geometry?.type==='CylinderGeometry'&&o.position.y>.3&&voyage.inFishingWater(o.position.x,o.position.z)),'no tree stands in the pond')
 }
}
openJournal.onclick()
assert.ok(journal.open)
journal.close()
}
{
const journalGuide={names:['본섬','안개섬'],species:['어종 A','어종 B','어종 C','어종 D','어종 E','어종 F'],weapons:[]}
openCrew.onclick()
assert.ok(crewPanel.open&&!care.open)
assert.ok(voyage.companionsFollowing)
crewToggle.onclick()
assert.equal(voyage.companionsFollowing,false)
assert.match(crewState.textContent,/쉬는 중/)
crewToggle.onclick()
assert.equal(voyage.companionsFollowing,true)
// PET-01: 복슬이 + up to two; a fourth pet waits until one rests.
const pick=id=>crewPick.children.find(b=>b.pet===id)
assert.equal(crewPick.children.length,4)
assert.equal(pick('boksl').disabled,true)
pick('dragon').onclick()
assert.deepEqual([...voyage.party],['boksl','bear','rabbit'],'넷째는 못 데려온다')
pick('rabbit').onclick();pick('dragon').onclick()
assert.deepEqual([...voyage.party],['boksl','bear','dragon'])
assert.match(pick('dragon').textContent,/✅ 용용이/)
pick('dragon').onclick();pick('rabbit').onclick()
crewPanel.close()
openCare.onclick()
assert.ok(care.open&&!crewPanel.open)
assert.match(careGearNote.textContent,/기본/)
care.close()
const sections=()=>journal.children.filter(n=>n.tag==='details')
const section=(title)=>sections().find(n=>n.children[0].textContent.includes(title))
const scene=(v)=>voyage.update({now:Date.now(),expedition:{land:0,arrive:0,letters:[],worn:0,book:0,tank:0,...v,guide:journalGuide}})
scene({land:1,hp:3,catch:0})
const observe=()=>section('새 관찰')?.children.find(n=>n.tag==='button')
const savedSlot=slot
x=14;z=-8;openJournal.onclick()
assert.ok(!observe(),'no observation from the fishing deck')
journal.close()
x=24;z=0;slot=0;openJournal.onclick()
const sighting=observe()
assert.ok(sighting)
sighting.onclick()
openJournal.onclick()
assert.ok(!observe(),'no duplicate observation')
assert.match(section('새 관찰').children[1].textContent,/안개 부엉이/)
journal.close()
slot=1;openJournal.onclick()
assert.ok(observe(),'the other player can observe independently')
journal.close()
slot=savedSlot
scene({catch:2,book:3,tank:1});openJournal.onclick()
assert.ok(!section('항해').open)
assert.ok(section('방금 잡은').open)
assert.ok(section('방금 잡은').children.some(n=>n.textContent==='방금 잡은 어종 B'))
assert.ok(section('도감').children.some(n=>n.textContent==='희귀 · 어종 B'))
assert.ok(section('도감').children.some(n=>n.textContent==='전설 · 아직 발견하지 못했어요'))
assert.equal(section('수족관').children.slice(1).map(n=>n.textContent).join('|'),'본섬|어종 A')
assert.ok(section('우체통').children.some(n=>n.tag==='input'))
const previousBusy=busy;busy=true
section('방금 잡은').children.find(n=>n.textContent==='수조에서 키우기').onclick()
busy=previousBusy
assert.equal(journal.open,false)
assert.equal(actions.pop(),'tank')
scene({catch:0});openJournal.onclick()
assert.ok(section('항해').open)
assert.ok(!section('방금 잡은').open)
journal.close()
}
assert.ok(s.getObjectByName('mist-waterfall').children.length>=14,'waterfall includes flow ribbons and impact spray')
assert.ok(s.getObjectByName('mist-forest-tree').children.filter(o=>o.geometry?.type==='SphereGeometry').length>=4,'layered asymmetric canopy')
for(const name of ['mist-terrain','mist-hidden-lake','mist-river','mist-boardwalk','mist-waterfall','mist-moss-ridge'])assert.ok(s.getObjectByName(name),name)
const oldTerrainNow=Date.now()
voyage.update({now:oldTerrainNow,expedition:{land:1,letters:[],arrive:0,hp:3,mobs:[]}})
for(const [a,b] of [[-18,-6],[-20,6],[-14,13.8],[24,0],[14,-8]])assert.ok(voyage.walkable(a,b))
for(const [a,b] of [[-3,9],[-14,14.9],[-12,0],[25,4]])assert.equal(voyage.walkable(a,b),false)
voyage.update({now:oldTerrainNow,expedition:{land:0,letters:[],arrive:0,hp:3,mobs:[]}})
x=23;z=0;frame(1100);assert.ok(followPoint.x>23*.96)
for(let t=1116;t<1900;t+=16)frame(t)
assert.ok(Math.abs(followPoint.x-(cameraView==="close"?23:23*.96))<.001,"camera settles on the player (close view follows exactly)")
tool=4
voyage.update({now:Date.now(),expedition:{land:0,letters:[],arena:{x:-3,z:0,hp:5}}})
frame(2000)
assert.equal(voyage.prompt(),'결투 준비')
assert.equal(outside.visible,false)
assert.ok(voyage.locked())
voyage.update({now:Date.now(),expedition:{land:0,letters:[],arena:{x:-3,z:0,hp:4,opponent:3,start:Date.now()-10}}})
frame(2100)
assert.equal(voyage.prompt(),'별사탕 베기')
voyage.update({now:Date.now(),expedition:{land:0,letters:[],exitPoint:{x:1,z:2}}})
frame(2200)
assert.equal(x,1)
assert.equal(outside.visible,true)
voyage.update({now:Date.now(),expedition:{land:0,letters:[],arrive:Date.now()+4000}})
frame(2300)
assert.ok(voyage.sailing())
assert.equal(outside.visible,false)
assert.equal(voyage.prompt(),'항해 중')
peer={room:0,slot:1,x:24,z:0,tool:0}
const tripEnd=Date.now()+4000
voyage.update({now:Date.now(),expedition:{land:0,letters:[],arrive:tripEnd,sharedBoat:false}})
frame(2316)
assert.equal(other.p.visible,false,'a friend on shore is not a boat passenger')
voyage.update({now:Date.now(),expedition:{land:0,letters:[],arrive:tripEnd,sharedBoat:true}})
frame(2332)
assert.equal(other.p.visible,true,'confirmed passenger stays visible')
const rowingAngle=buddy.p.rotation.y
frame(2390)
assert.notEqual(buddy.p.rotation.y,rowingAngle,'Boksul moves with the stroke while sailing')
globalThis.matchMedia=()=>({matches:true})
frame(2420)
assert.equal(buddy.p.rotation.y,0,'reduced motion holds the rowing pose')
globalThis.matchMedia=()=>({matches:false})
voyage.update({now:Date.now(),expedition:{land:0,letters:[],arrive:0,sharedBoat:false}})
frame(2450)
assert.equal(other.p.visible,true,'friend appears normally on shore')
{
 x=14;z=-8
 assert.equal(voyage.homeLocation(),'낚시 데크 ↗')
 x=24;z=0
 assert.equal(voyage.homeLocation(),'출항 항구')
 const raft=s.getObjectByName('log-raft')
 assert.ok(raft?.getObjectByName('bow-lantern'),'the moored raft carries its light')
 const blade=raft.getObjectByName('paddle-blade'),wake=s.getObjectByName('paddle-ring')
 const tip=()=>blade.localToWorld(new T.Vector3(0,0,.265))
 const now=Date.now
 Date.now=()=>10000
 offset=0
 const trip={land:1,letters:[],arrive:14000,hp:3,mobs:[],sharedBoat:true}
 voyage.update({now:10000,expedition:trip})
 frame(2500)
 assert.equal(outside.visible,true,'board at the departure dock')
 assert.ok(me.p.position.z<1.13)
 cameraView='map' // these checks are about the overview camera's raft-crossing view
 Date.now=()=>12000
 frame(3000)
 assert.ok(tip().y<-.85,'blade reaches the sea')
 const hammer=buddy.p.getObjectByName('expedition-hammer')
 assert.equal(hammer.visible,false,'the hammer is stowed while rowing')
 assert.ok(wake.visible)
 assert.ok(Math.abs(wake.position.x-tip().x)<.4)
 assert.ok(me.p.position.distanceTo(raft.position)<1.4)
 assert.ok(other.p.position.distanceTo(raft.position)<1.4)
 assert.ok(buddy.p.visible&&buddy.p.position.distanceTo(other.p.position)>.85,'rower has room')
 assert.ok(me.p.position.distanceTo(other.p.position)>1.1,'passengers have separate seats')
 assert.ok(cam.position.y<16,'lower view at sea')
 // Sample the server's half-way boundary on consecutive desktop frames, when
 // the old direction flip was close to its largest possible visible jump.
 Date.now=()=>11992
 frame(3250)
 const beforeTurn=buddy.p.rotation.y, beforeTip=tip()
 Date.now=()=>12008
 frame(3266)
 assert.ok(Math.abs(buddy.p.rotation.y-beforeTurn)<.065,'rower eases through the midpoint without a one-frame snap')
 assert.ok(tip().distanceTo(beforeTip)<.25,'paddle blade also stays continuous')
 frame(3500)
 assert.ok(tip().y>-.85,'blade clears the sea on recovery')
 assert.equal(wake.visible,false)
 globalThis.matchMedia=()=>({matches:true})
 frame(3600)
 assert.equal(cam.position.y,16)
 assert.equal(wake.visible,false)
 globalThis.matchMedia=()=>({matches:false})
 Date.now=()=>13990
 frame(4000)
 assert.ok(me.p.position.z<1.13,'step back onto the destination dock')
 Date.now=()=>14001
 frame(4100)
 assert.equal(voyage.sailing(),false)
 assert.equal(cam.position.y,16)
 assert.equal(wake.visible,false)
 assert.equal(raft.visible,true)
 assert.equal(hammer.visible,true,'restore equipment after landing')
 Date.now=now
}
const selectBeforeSpear=document.querySelector
document.querySelector=selector=>selector==='dialog[open]'?null:selectBeforeSpear(selector)
use.click=()=>use.onclick()
const press=(key,code)=>onkeydown({key,code,target:{tagName:'BODY'},preventDefault(){}})
voyage.update({now:Date.now(),expedition:{land:1,hp:3,mobs:[],letters:[],arrive:0}})
x=6;z=0
press('5','Digit5');assert.equal(tool,5)
assert.equal(voyage.prompt(),'새싹 찌르기')
press(' ','Space');assert.equal(actions.pop(),'hit')
assert.equal(journal.open,false,'out-of-range Space does not open the journal')
x=24;z=0;assert.equal(voyage.prompt(),'선장에게 말 걸기')
x=14;z=-8;assert.equal(voyage.prompt(),'낚시하기')
voyage.update({now:Date.now(),expedition:{land:0,letters:[],arrive:0,arena:{x:-3,z:0,hp:5,opponent:5,start:Date.now()-50,cool:0}}})
assert.equal(voyage.prompt(),'새싹 찌르기')
press(' ','Space');assert.equal(actions.pop(),'duelHit')
{
 const realTime=Date.now
 let ghostTime=realTime()
 Date.now=()=>ghostTime
 const syncGhost=hp=>voyage.update({now:Date.now(),expedition:{land:1,hp,mobs:[],letters:[],arrive:0}})
 syncGhost(3);x=24;z=0;peer=null;goal=null;keys={}
 frame(5000)
 const ghost=s.getObjectByName('mist-ghost')
 assert.ok(ghost,'Mist has its own cloth ghost')
 const cloth=ghost.getObjectByName('ghost-cloth'),notice=ghost.getObjectByName('ghost-notice'),hit=ghost.getObjectByName('ghost-hit')
 const pose=()=>[cloth.parent.rotation.z,cloth.parent.scale.y,cloth.morphTargetInfluences[0]]
 const idle=pose()
 assert.ok(!notice.visible&&!hit.visible)
 frame(6200);assert.notDeepEqual(pose(),idle)
 assert.equal(ghost.position.toArray().join(','),'17,0,0')
 peer={x:19,z:0};frame(6300);assert.ok(notice.visible)
 peer=null;x=19;globalThis.matchMedia=()=>({matches:true})
 frame(6400);const still=pose();assert.ok(notice.visible)
 frame(7400);assert.deepEqual(pose(),still)
 syncGhost(2);frame(7500);assert.ok(hit.visible&&!notice.visible)
 assert.deepEqual(pose(),still)
 ghostTime+=500;syncGhost(2)
 ghostTime+=180;frame(7550);assert.ok(!hit.visible&&notice.visible,'same HP must not restart a hit')
 syncGhost(1);frame(7580);assert.ok(hit.visible)
 syncGhost(0);frame(7600);assert.equal(ghost.visible,false)
 syncGhost(3);frame(7700);assert.ok(ghost.visible&&!hit.visible&&notice.visible)
 Date.now=realTime
}
`,ctx)
})
