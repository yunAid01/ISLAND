const http=require('http'),fs=require('fs'),crypto=require('crypto')
const { decideProfile } = require('./src/server/domain/profile.cjs');
const {duel}=require('./src/server/domain/duel.cjs')
const farm = require('./src/server/domain/farm.cjs');
const Items = require('./src/shared/items.js');
const pantry = require('./src/server/domain/pantry.cjs');
const Closet = require('./src/shared/closet.js');
const Pets = require('./src/shared/pets.js');
const dex = require('./src/server/domain/dex.cjs');
const shop = require('./src/server/domain/shop.cjs');
const voyage = require('./src/server/domain/voyage.cjs')
const IslandLayout = require('./src/shared/island-layout.js')
// MAP-02: the layout seed of each adventure island, rolled when someone sails there alone.
const islandSeeds = [0, 0, 0, 0, 0, 0]
const HomeTerrain=require('./src/shared/home-terrain.js')
const House=require('./src/server/domain/home.cjs')
const MistTerrain=require('./src/shared/mist-terrain.js')
const gag = require('./src/server/domain/gag.cjs')
const encounters = [0,3,4,5,6,7].map(hp=>({hp,max:hp}))
encounters.extra=voyage.extraEncounters()
const assets = new Map([
  ['src/client/farm/sunflower.js', ['src/client/farm/sunflower.js', 'application/javascript;charset=utf-8']],
  ['src/shared/items.js', ['src/shared/items.js', 'application/javascript;charset=utf-8']],
  ['src/shared/closet.js', ['src/shared/closet.js', 'application/javascript;charset=utf-8']],
  ['src/client/character/closet-view.js', ['src/client/character/closet-view.js', 'application/javascript;charset=utf-8']],
  ['src/client/dex/dex.js', ['src/client/dex/dex.js', 'application/javascript;charset=utf-8']],
  ['src/client/shop/shop.js', ['src/client/shop/shop.js', 'application/javascript;charset=utf-8']],
  ['src/client/map/island-map.js', ['src/client/map/island-map.js', 'application/javascript;charset=utf-8']],
  ['src/client/home/furniture.js', ['src/client/home/furniture.js', 'application/javascript;charset=utf-8']],
  ['src/shared/pets.js', ['src/shared/pets.js', 'application/javascript;charset=utf-8']],
  ['src/shared/island-layout.js', ['src/shared/island-layout.js', 'application/javascript;charset=utf-8']],
  ['src/shared/coast.js', ['src/shared/coast.js', 'application/javascript;charset=utf-8']],
  ['src/client/farm/crop-models.js', ['src/client/farm/crop-models.js', 'application/javascript;charset=utf-8']],
  ['src/client/island-water.js', ['src/client/island-water.js', 'application/javascript;charset=utf-8']],
  ['src/client/coast-beach.js', ['src/client/coast-beach.js', 'application/javascript;charset=utf-8']],
  ['src/client/home-districts.js', ['src/client/home-districts.js', 'application/javascript;charset=utf-8']],
  ['src/shared/home-terrain.js', ['src/shared/home-terrain.js', 'application/javascript;charset=utf-8']],
  ['src/shared/outfit-code.js', ['src/shared/outfit-code.js', 'application/javascript;charset=utf-8']],
  ['src/shared/mist-terrain.js', ['src/shared/mist-terrain.js', 'application/javascript;charset=utf-8']],
  ['src/client/voyage.js', ['src/client/voyage.js', 'application/javascript;charset=utf-8']],
  ['src/client/gag/comic.js', ['src/client/gag/comic.js', 'application/javascript;charset=utf-8']],
  ['src/client/bag/bag-view.js', ['src/client/bag/bag-view.js', 'application/javascript;charset=utf-8']],
  ['src/client/bag/bag.js', ['src/client/bag/bag.js', 'application/javascript;charset=utf-8']],
  ['src/client/bag/bag.css', ['src/client/bag/bag.css', 'text/css;charset=utf-8']],
  ['src/client/menu/menu.css', ['src/client/menu/menu.css', 'text/css;charset=utf-8']],
  ['', ['public/index.html', 'text/html;charset=utf-8']],
  ['src/client/pet-motion.js', ['src/client/pet-motion.js', 'application/javascript;charset=utf-8']],
  ['src/client/character/wardrobe.js', ['src/client/character/wardrobe.js', 'application/javascript;charset=utf-8']],
  ['src/client/character/pet-play.js', ['src/client/character/pet-play.js', 'application/javascript;charset=utf-8']],
  ['src/client/character/separation.js', ['src/client/character/separation.js', 'application/javascript;charset=utf-8']],
  ['src/client/scenery/scatter.js', ['src/client/scenery/scatter.js', 'application/javascript;charset=utf-8']],
  ['src/client/camera/follow-cam.js', ['src/client/camera/follow-cam.js', 'application/javascript;charset=utf-8']],
  ['src/client/scenery/ground-texture.js', ['src/client/scenery/ground-texture.js', 'application/javascript;charset=utf-8']],
  ['src/client/scenery/wind.js', ['src/client/scenery/wind.js', 'application/javascript;charset=utf-8']],
  ['src/client/scenery/atmosphere.js', ['src/client/scenery/atmosphere.js', 'application/javascript;charset=utf-8']],
  ['src/client/audio/island-audio.js', ['src/client/audio/island-audio.js', 'application/javascript;charset=utf-8']],
  ['src/client/scenery/island-scenery.js', ['src/client/scenery/island-scenery.js', 'application/javascript;charset=utf-8']],
  ['src/client/audio/island-music.js', ['src/client/audio/island-music.js', 'application/javascript;charset=utf-8']],
  ['src/client/touch/drag.js', ['src/client/touch/drag.js', 'application/javascript;charset=utf-8']],
  ['src/client/garden/flower-bed.js', ['src/client/garden/flower-bed.js', 'application/javascript;charset=utf-8']],
  ['src/client/landmark/ice-bell.js', ['src/client/landmark/ice-bell.js', 'application/javascript;charset=utf-8']],
  ['src/client/landmark/lava-volcano.js', ['src/client/landmark/lava-volcano.js', 'application/javascript;charset=utf-8']],
  ['src/client/landmark/amazon-rainforest.js', ['src/client/landmark/amazon-rainforest.js', 'application/javascript;charset=utf-8']],
  ['src/client/landmark/ice-and-mist.js', ['src/client/landmark/ice-and-mist.js', 'application/javascript;charset=utf-8']],
  ['src/client/landmark/squirrel-island.js', ['src/client/landmark/squirrel-island.js', 'application/javascript;charset=utf-8']],
  ['src/client/landmark/world-relief.js', ['src/client/landmark/world-relief.js', 'application/javascript;charset=utf-8']],
  ['src/client/landmark/home-landmarks.js', ['src/client/landmark/home-landmarks.js', 'application/javascript;charset=utf-8']],
  ['src/client/picnic/seat.mjs', ['src/client/picnic/seat.mjs', 'application/javascript;charset=utf-8']],
  ['three.min.js', ['public/vendor/three.min.js', 'application/javascript']],
  ['src/client/profile/profile.js', ['src/client/profile/profile.js', 'application/javascript;charset=utf-8']],
  ['src/client/profile/profile.css', ['src/client/profile/profile.css', 'text/css;charset=utf-8']]
]);
const hosted = process.env.NODE_ENV === 'production' ||
  ['KKUIK_DEPLOYMENT', 'PORT', 'RENDER', 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'ALLOWED_PROFILE_YUN_USER_ID', 'ALLOWED_PROFILE_PARK_USER_ID'].some(name => name in process.env)
const privateMode=!hosted && process.env.ISLAND_PRIVATE==='1'
const key = hosted ? '/' : '/' + crypto.randomBytes(10).toString('hex') + '/'
const localPort = privateMode ? 38476 : 38475
const port = process.env.TEST_ISLAND ? 0 : hosted ? Number(process.env.PORT || 8080) : localPort
const urls=hosted||privateMode||process.env.TEST_ISLAND?{}:require('os').networkInterfaces()
const links=Object.values(urls).flat().filter(a=>a.family==='IPv4'&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>'http://'+a.address+':'+port+key)
const { hostedProgress, openProgress, validLook, validSuits } = require('./src/server/storage/progress.cjs');
const localProgress = hosted ? null : openProgress(process.env.ISLAND_SAVE_DIR)
const preview = process.env.KKUIK_DEPLOYMENT === 'voyage-preview'
function previewProgress(){
  const store=openProgress(fs.mkdtempSync(require('path').join(require('os').tmpdir(),'voyage-')))
  let tail=Promise.resolve()
  return apply=>{
    const task=tail.then(()=>apply(store))
    tail=task.catch(()=>{})
    return task
  }
}
const runSync = preview ? previewProgress() : hosted ? hostedProgress() : apply => apply(localProgress)
const sessionTrips=new Map()
const fishing=p=>({teases:p.bite&&p.teases?.length?p.teases:undefined,reel:p.reel?{until:p.reel.until,pulls:p.reel.pulls,need:p.reel.need,progress:p.reel.progress,strain:p.reel.strain}:undefined})
const users=new Map(),chat=[];let serial=0
// Flowers are the bulk of a sync reply. Send them only to a client whose tag is stale.
const flowerEpoch=crypto.randomBytes(4).toString('hex');let flowerSerial=0

// OPEN-01: just the two of us play, so the hosted game opens with the character picker.
// ISLAND_LOGIN=on brings back the Supabase login gate.
// Preview mode and a server without its save database keep the gate, so they still fail closed.
const openStart = hosted && !preview && process.env.ISLAND_LOGIN !== 'on' &&
  ['production', 'staging'].includes(process.env.KKUIK_DEPLOYMENT) && !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SECRET_KEY
const gate = hosted && !openStart ? require('./src/server/auth/gate.cjs').createGate(process.env, users) : null
const picnic = import('./src/client/picnic/seat.mjs')
const server=http.createServer(async(q,r)=>{
 r.setHeader('Cache-Control','no-store')
 r.setHeader('Referrer-Policy','no-referrer')
 // Health probe for Render and the deploy workflow: answered before the login gate,
 // reveals only the running commit so a deploy can prove the right code is live.
 if(q.method==='GET'&&q.url==='/healthz'){
   r.setHeader('Content-Type','application/json')
   return r.end(JSON.stringify({ok:true,commit:/^[0-9a-f]{40}$/.test(process.env.RENDER_GIT_COMMIT||'')?process.env.RENDER_GIT_COMMIT:null,save:runSync.health?.()??null}))
 }
 let session
 if (gate) {
   try { session = await gate(q, r) }
   catch { r.writeHead(503); return r.end() }
   if (!session) return
 }
 if(privateMode){
   const host='127.0.0.1:'+server.address().port
   if(q.headers.host!==host || (q.headers.origin && q.headers.origin!=='http://'+host)){
     r.writeHead(403);return r.end()
   }
 }
 // Only the local launcher can request the current invitation.
 if(!hosted && q.url==='/_launch' && q.method==='GET' && q.socket.remoteAddress==='127.0.0.1'
    && q.headers.host==='127.0.0.1:'+port && q.headers['x-island-launch']==='kkuik' && !q.headers.origin){
   r.setHeader('Content-Type','application/json')
   return r.end(JSON.stringify({key,links,privateMode}))
 }
 if(!q.url.startsWith(key)){r.writeHead(404);return r.end()}
 if(openStart&&q.url==='/session'&&q.method==='GET'){r.setHeader('Content-Type','application/json');return r.end(JSON.stringify({open:true}))}
 if(openStart&&q.url==='/logout'&&q.method==='POST'){r.writeHead(204);return r.end()}
 if(preview && q.url==='/' && q.method==='GET'){
   const html=fs.readFileSync(__dirname+'/public/index.html','utf8')
   r.setHeader('Content-Type','text/html;charset=utf-8')
   return r.end(html.replaceAll('🌿 꾸익 섬','⛵ 검수판 · 임시 저장').replace("'저장됨'","'임시 저장'"))
 }
 const path=q.url.slice(key.length)
 const asset = assets.get(path);
 if (q.method === 'GET' && asset) {
   r.setHeader('Content-Type', asset[1]);
   const stream = fs.createReadStream(__dirname + '/' + asset[0]);
   stream.on('error', () => { if (!r.headersSent) r.writeHead(404); r.end(); });
   return stream.pipe(r);
 }
 try{
 if(path!=='sync'||q.method!=='POST'||q.headers['content-type']!=='application/json')throw Error()
 let body=''
 for await(const b of q){body+=b;if(body.length>450000)throw Error()}
 let {id,x,z,room,sitting,bench,look,suits,tool,action,say,nonce,after,profile,join,flowerTag,dexOpen,pets}=JSON.parse(body),now=Date.now()
 if (session) {
   if (profile !== session.profile) { r.writeHead(403); return r.end() }
   id = session.player
 }
 if(!/^[a-f0-9]{32}$/.test(id)||!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x,z)>HomeTerrain.positionBudget||(Math.hypot(x,z)>60&&!HomeTerrain.west.some(region=>region.contains(x,z)))||![0,1,2].includes(room)||typeof id!=='string'||(action!=null&&typeof action!=='string'))throw Error()
 await runSync(async progress => {
 const flowers = progress.flowers
 now = Date.now()
 for(const [k,u] of users)if(now-u.time>15000)users.delete(k)
 let u=users.get(id),msg=''
 const arrived=!u||!!join
 const decision = decideProfile(profile, id, users);
 if (decision.status !== 200) { r.writeHead(decision.status); return r.end(); }
 const chosen = decision.slot;
 if(!u){
 const saved = progress.restore(profile, now);
 u={slot:chosen,fish:0,snack:3,...saved}
 if(saved) join=true
 users.set(id,u);if(u.slot===1&&x===-1&&z===2)x=1}
 const arenaAction=action
 if(u.ring){
   room=0;sitting=false;bench=false
   const match=u.ring.match
   const active=match&&match.winner==null&&now>=match.start
   const step=Math.min(1.6,Math.max(0,now-u.time)*.0056)
   const distance=Math.hypot(x-u.x,z-u.z)
   if(!active||Math.hypot(x,z)>5.65||join){x=u.x;z=u.z}
   else if(distance>step){x=u.x+(x-u.x)*step/distance;z=u.z+(z-u.z)*step/distance}
   action=''
 }
 const v=u.voyage??=sessionTrips.get(profile)??voyage.fresh()
 const onHome=!v.land&&v.arrive<=now&&!room&&!u.ring
 if(onHome){
   const oldValid=HomeTerrain.walkable(u.x,u.z)
   if(!HomeTerrain.walkable(x,z)||!join&&oldValid&&!HomeTerrain.canStep(u.x,u.z,x,z)){
     x=oldValid?u.x:0;z=oldValid?u.z:0
   }
 }else if(!v.land&&Math.hypot(x,z)>28){x=0;z=0}

 if(v.land||v.arrive>now){
   room=0;sitting=false
   if(v.arrive>now||join||!(voyage.dockWalk(v.land,x,z,islandSeeds[v.land]))){x=24;z=0}
   if(['flower','fruit','water'].includes(action))action=''
 }
 u.bench=!!(bench&&!v.land&&!room&&!sitting&&x===(u.slot?4.65:3.35)&&z===3)
 const seat = sitting === true && room === 0 ? (await picnic).seatFor(u.slot) : null
 u.sitting = !!seat && x === seat.x && z === seat.z
 Object.assign(u,{x,z,time:now,room})
 gag.cue(u,action,now)
 if(!join || !u.look) if(validLook(look)) u.look=look
 if(!join || !u.suits) if(validSuits(suits)) u.suits=suits
 if(Array.isArray(pets)) u.pets=Pets.normalize(pets.slice(0,8)) // PET-02: shown on my partner's screen
 if(typeof say==='string'&&say.trim() && Number.isSafeInteger(nonce) ){
 let ackKey=id+':'+nonce
 if(!chat.some(m=>m.ackKey===ackKey)){
 chat.push({ackKey,id,seq:++serial,slot:u.slot,text:say.trim().slice(0,160)});if(chat.length>40)chat.shift()}}
 u.tool=[1,2,3,4,5].includes(tool)?tool:0
 if(action==='practice'&&!v.land&&!room&&!u.bench&&!u.sitting&&u.tool>=4&&now>=(u.cool||0)){
   u.swing=now;u.cool=now+(u.tool===4?390:680)
 }
 if(['fish','flower','water'].includes(action))u.swing=now
 if(/^hello([0-9]|1[0-3])$/.test(action)){u.greet=now;u.pal=+action.slice(5)}
 if(action==='water'&&!room){
 let f=flowers.find(v=>!v.grown&&Math.hypot(v.x-x,v.z-z)<2)
 if(f){f.grown=true;flowerSerial++;msg='꽃이 활짝 피었어!'}else msg='새로 심은 꽃 가까이에서 물을 줘'}
 if(action==='heart')u.heart=now
 if(!room&&action==='flower'&&Math.hypot(x,z)<=28&&(!onHome||HomeTerrain.heightAt(x,z)===0)&&flowers.length<200&&!flowers.some(p=>Math.hypot(p.x-x,p.z-z)<.55)){flowers.push({x,z,slot:u.slot});flowerSerial++}
 if(!room&&action==='fruit'&&Math.hypot(x+16,z)<3){
 if(now<(u.harvest||0))msg='열매가 익고 있어'
 else{u.harvest=now+20000;u.snack+=Math.min(2,Items.room('apple',u.snack));u.farmMotion={kind:'apple',at:now};msg='사과 2개를 땄어'}}
 const farmAction=farm.act(progress.farm,u,action,now)
 if(farmAction){
   const {act,crop}=farmAction, info=farm.crops[crop];
   u.farmMotion={kind:act,at:now,crop};
   msg={plant:info.name+' 씨앗을 심었어!',water:'물이 스며들었어. '+Math.round(info.grow/1000)+'초 뒤에 열려!',pick:info.name+' '+info.yield+'개를 가방에 넣었어!'}[act];
   if(act==='pick'&&dex.note(u,crop,now))msg+=' · 📖 도감에 새로 적었어';
 }
 const pet=u.pet??={full:52,last:now}
 const petTerrain=onHome?HomeTerrain:v.land===1&&v.arrive<=now?MistTerrain:null
 if(action==='call'||pet.room!==room){pet.warp=now;pet.room=room;pet.x=x+(u.slot?.76:-.76);pet.z=z+(z>3?-1:1)}
 const leader=u,dt=Math.min(.25,(now-pet.last)/1000)
 pet.last=now
 pet.full=Math.max(0,pet.full-dt*.06)
 if(pet.room!==leader.room){pet.room=leader.room;pet.x=leader.x;pet.z=leader.z}
 if(petTerrain&&!petTerrain.walkable(pet.x,pet.z)){pet.x=leader.x;pet.z=leader.z}
 const dx=leader.x-pet.x,dz=leader.z-pet.z,dist=Math.hypot(dx,dz)
 if(dist>1.28){
   const f=Math.min(dist-1.28,dt*6)/dist,tx=pet.x+f*dx,tz=pet.z+f*dz
   if(petTerrain)Object.assign(pet,petTerrain.safeStep(pet.x,pet.z,tx,tz))
   else if(!v.land||voyage.dockWalk(v.land,tx,tz,islandSeeds[v.land])){pet.x=tx;pet.z=tz}
   else if(!voyage.dockWalk(v.land,pet.x,pet.z,islandSeeds[v.land])){pet.x=x;pet.z=z}
 }
 // FARM-02 ③: eat / give to 복슬이 / cook from my bag.
 let care;const used=pantry.act(u,pet,action,now,[...users.values()].find(p=>p!==u))||Closet.act(u,action)||shop.act(u,action,now)||House.act(progress.home,u,action);if(used){msg=used.msg;care=used.care;if(used.motion==='cook'&&dex.note(u,action.slice(5),now))used.msg+=' · 📖 도감에 새로 적었어';msg=used.msg;if(used.motion)u.farmMotion={kind:used.motion,at:now}}
 else if(action==='feed'||action==='pat'){
 if(room!==pet.room||Math.hypot(x-pet.x,z-pet.z)>2.6)msg='먼저 복슬이를 불러 줘'
 else if(action==='feed'&&pet.full>95)msg='복슬이는 배가 불러'
 else if(action==='feed'&&!u.snack&&!u.fish)msg='사과나 물고기가 필요해'
 else{care=action==='pat'?'pat':u.snack?'fruit':'fish';if(action==='feed'){if(u.snack)u.snack--;else u.fish--;pet.full=Math.min(100,pet.full+25)}
 pet.happy=now+2200;msg=action==='feed'?'냠냠! 복슬이가 잘 먹었어':'복슬이가 기분 좋아해!'}}
 const partner=[...users.values()].find(p=>p!==u)
 const arena=duel(u,partner,arenaAction,now)
 const otherProfile=profile==='yun'?'park':'yun'
 const partnerV=partner?.voyage||sessionTrips.get(otherProfile)||progress.restore(otherProfile,now)?.voyage
 if(action==='prank'&&partner&&!partner.ring&&partnerV?.land===v.land&&partner.room===room&&Math.hypot(partner.x-x,partner.z-z)<2.6){
   u.swing=now;partner.spark=now;msg='톡! 별가루 장난 성공'
 }else if(action==='prank')msg='친구 옆에서 해 봐'
 const before=v.land
 for(const e of [...encounters,...encounters.extra])if(e.respawn&&e.respawn<=now){e.hp=e.max;delete e.respawn}
 msg=voyage.trip(u,action,now,encounters)||msg
 if(before!==v.land){
   if(v.land>=2&&partnerV?.land!==v.land)islandSeeds[v.land]=IslandLayout.newSeed()
   const crossing=partner?.crossing
   if(crossing?.from===before&&crossing.to===v.land&&crossing.arrive>now+1000){
     v.arrive=crossing.arrive
     u.crossing=crossing
   }else{
     u.crossing={from:before,to:v.land,arrive:v.arrive}
   }
 }
 const peer=partnerV?.land===v.land&&!!u.ring===!!partner?.ring?partner:null
 // Sharing a destination is not proof of boarding. Keep the passenger link in memory only.
 const sharedBoat=!!(peer&&u.crossing&&peer.crossing===u.crossing&&u.crossing.arrive>now)
 const guide={names:voyage.names,species:voyage.species,hints:voyage.fishHints,weapons:voyage.weapons}
 const expedition={...v,seed:islandSeeds[v.land]||0,sharedBoat,arena,arenaWaiting:!!partner?.ring,exitPoint:arenaAction==='exitArena'?{x:u.x,z:u.z}:undefined,letters:partnerV?.letters||[],otherLamp:partnerV?.lamp||0,otherLand:partnerV?.land,
   hp:encounters[v.land].hp,mobs:encounters.extra.filter(e=>e.land===v.land).map(({kind,name,x,z,hp})=>({kind,name,x,z,hp})),strike:u.strike,spark:u.spark,guide:join?guide:undefined}

 const saveStatus = await progress.save(profile, u)
 const tag=flowerEpoch+':'+flowerSerial
 sessionTrips.set(profile,v)
 const appearance = { look: u.look, suits: u.suits }
 r.end(JSON.stringify({expedition,now,saveStatus,appearance,ack:chat.some(m=>m.ackKey===id+':'+nonce)?nonce:null,
 chat:chat.filter(m=>m.seq>(Number(after)||0)).map(m=>({seq:m.seq,slot:m.slot,text:m.text,mine:m.id===id})),care,links:arrived?links:undefined,slot:u.slot,flowerTag:tag,flowers:flowerTag===tag?undefined:flowers,farm:farm.view(progress.farm),farmMotion:u.farmMotion,bag:Items.view(u),shells:u.shells||0,shop:!u.room&&Math.hypot(u.x-shop.stall[0],u.z-shop.stall[1])<7?shop.stock(now):undefined,dex:(dex.sync(u,now),dexOpen===true?dex.view(u):undefined),closet:u.closet||Closet.starter(),home:u.room?progress.home[u.room]:!u.voyage?.land?progress.home.yard:undefined,msg,fish:u.fish,snack:u.snack,bite:u.bite?(now>=u.bite?2:1):0,...fishing(u),gag:u.gag,rest:u.rest,pet:{sampledAt:pet.last,warp:pet.warp,x:pet.x,z:pet.z,room:pet.room,happy:pet.happy>now,full:Math.round(pet.full),mine:true},swing:u.swing,caught:u.caught,peer:peer&&{pets:peer.pets,farmMotion:peer.farmMotion,spark:peer.spark,bench:peer.bench,worn:peer.voyage.worn,strike:peer.strike,sitting:peer.sitting,caught:peer.caught,catchSpecies:peer.voyage.catch,bite:peer.bite?(now>=peer.bite?2:1):0,...fishing(peer),gag:peer.gag,rest:peer.rest,tool:peer.tool,swing:peer.swing,greet:peer.greet,pal:peer.pal,pet:{sampledAt:peer.pet.last,warp:peer.pet.warp,x:peer.pet.x,z:peer.pet.z,room:peer.room,happy:peer.pet.happy>now},suits:peer.suits,x:peer.x,z:peer.z,room:peer.room,look:peer.look,slot:peer.slot,heart:now-peer.heart<1800}}))

 }).catch(error => {
   const conflict = error.code === 'CHECKPOINT_CONFLICT'
   r.writeHead(conflict ? 409 : 503)
   r.end()
 })
 }catch{r.writeHead(400);r.end()}
}).on('error',err=>{
 if(hosted || err.code!=='EADDRINUSE' || process.env.TEST_ISLAND) throw err
 const fail=()=>{
   console.error('포트 '+port+'에서 꾸익 섬을 확인하지 못했습니다. 다른 서버는 시작하지 않습니다.')
   process.exitCode=1
 }
 const req=http.get('http://127.0.0.1:'+port+'/_launch',{headers:{'X-Island-Launch':'kkuik'},agent:false},res=>{
   let data=''
   res.on('data',chunk=>{data+=chunk;if(data.length>8192)req.destroy(new Error('invalid response'))})
   res.on('error',fail)
   res.on('end',()=>{
     clearTimeout(timer)
     try{
       const info=JSON.parse(data)
       if(Boolean(info.privateMode)!==privateMode){
         console.error('Different access mode already running. Close that server first.')
         process.exitCode=1;return
       }
       if(res.statusCode!==200 || typeof info.key!=='string'|| !/^\/[a-f0-9]{20}\/$/.test(info.key)) return fail()
       console.log('기존 꾸익 섬 서버를 사용합니다.')
       show('http://127.0.0.1:'+port+info.key,info.links)
     }catch{fail()}
   })
 })
 const timer=setTimeout(()=>req.destroy(new Error('timeout')),2500)
 req.on('error',()=>{clearTimeout(timer);fail()})
}).listen(port,privateMode||process.env.TEST_ISLAND?'127.0.0.1':'0.0.0.0',()=>{
 if(hosted && !process.env.TEST_ISLAND) return
 const local='http://127.0.0.1:'+server.address().port+key
 show(local,links)
})
function show(local,links){
 if(privateMode) console.log('Private mode - this PC only:',local)
 else
 console.log(local,'\n같은 Wi-Fi 초대 주소',links.join('\n'),'\n게임 중에는 이 창을 열어 두세요.')
 if(!process.env.TEST_ISLAND && !process.env.ISLAND_NO_BROWSER)require('child_process').exec('start "" '+local)
}
