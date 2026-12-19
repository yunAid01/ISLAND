'use strict'
// Ease toward the offshore rim only near the lookout. Keep the avatar in view.
function lavaViewOffset(land,x,z){
  if(land!==4)return 0
  return 3.7*(1-THREE.MathUtils.smoothstep(Math.hypot(x-20.3,z+5.6),.45,3.75))
}
function trailOffset(i,t,dx,dz,idle){
  const beat=t*(i?.00164:.00121)+i*2.7
  const back=[1.16,1.92,2.62][i]+.36*Math.sin(beat)+idle*.94*Math.cos(beat)
  const side=[-1,1,-.35][i]*(1.08+(.48+idle*.55)*Math.sin(beat*.83))
  return {x:-back*dx+side*dz,z:-back*dz-side*dx}
}
function buildVoyage(){
  const panel=document.querySelector('#journal'), trigger=document.querySelector('#openJournal')
  let state={land:0,arrive:0}, guide, bench=false, crew=true, party=['boksl','bear','rabbit'], rain=false, gag=0, play=0
  // Local sightings live only for the current game, never in the save or sync payload.
  const owlSeen=new Set()
  let sound,restUntil=0
  function audio(){
    if(window.AudioContext){sound??=new AudioContext();sound.resume()}
  }
  // Audio needs a user gesture. Unlock it on the first tap or key so a partner's scene is audible too.
  for(const type of ['pointerdown','keydown'])addEventListener(type,audio,{once:true})
  // GAG-01 sounds, synthesized: a door thud, a flush, a strain, a plop and a proud sparkle.
  function tone(type,from,to,gain,len,at=0){
    const o=sound.createOscillator(),g=sound.createGain(),start=sound.currentTime+at
    o.type=type;o.frequency.setValueAtTime(from,start);o.frequency.exponentialRampToValueAtTime(to,start+len)
    g.gain.setValueAtTime(gain,start);g.gain.exponentialRampToValueAtTime(.0001,start+len)
    o.connect(g);g.connect(sound.destination);o.start(start);o.stop(start+len+.01)
  }
  function flush(){
    const len=.95,buffer=sound.createBuffer(1,sound.sampleRate*len,sound.sampleRate),data=buffer.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    const noise=sound.createBufferSource(),filter=sound.createBiquadFilter(),g=sound.createGain(),at=sound.currentTime
    noise.buffer=buffer;filter.type='lowpass'
    filter.frequency.setValueAtTime(2400,at);filter.frequency.exponentialRampToValueAtTime(300,at+len)
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.06,at+.12);g.gain.exponentialRampToValueAtTime(.0001,at+len)
    noise.connect(filter);filter.connect(g);g.connect(sound.destination);noise.start(at)
  }
  function comicSound(cue){
    if(!sound)return
    if(cue==='door'){tone('triangle',190,110,.07,.09);tone('square',900,700,.012,.03,.08)}
    if(cue==='flush')flush()
    if(cue==='strain')tone('sine',125,95,.035,.45)
    if(cue==='plop')tone('sine',440,140,.06,.13)
    if(cue==='proud'){tone('sine',1047,1050,.035,.12);tone('sine',1319,1320,.035,.16,.11)}
  }
  const heard={}
  function listen(key,kind,stamp,age){
    if(!stamp||!(age>=0)||age>(kind==='rest'?COMIC_REST_MS:COMIC_GAG_MS)){delete heard[key];return}
    const last=heard[key]?.stamp===stamp?heard[key].age:undefined
    for(const cue of comicCues(kind,last,age))comicSound(cue)
    heard[key]={stamp,age}
  }
  function chime(){
    if(!sound)return
    ;[523,659,784,1047].forEach((freq,i)=>{
      const o=sound.createOscillator(),g=sound.createGain(),at=sound.currentTime+.11*i
      o.frequency.value=freq;g.gain.setValueAtTime(.055,at);g.gain.exponentialRampToValueAtTime(.0001,at+.42)
      o.connect(g);g.connect(sound.destination);o.start(at);o.stop(at+.43)
    })
  }
  // Short synthesized cues: a light plip for a tease, a deeper plop for a pull.
  function fishCue(phase){
    if(!sound)return
    const [freq,end,gain,len]={tease:[880,1320,.04,.12],pull:[150,90,.07,.32],rest:[440,560,.035,.1]}[phase]||[]
    if(!freq)return
    const o=sound.createOscillator(),g=sound.createGain(),at=sound.currentTime
    o.type=phase==='pull'?'triangle':'sine'
    o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+len)
    g.gain.setValueAtTime(gain,at);g.gain.exponentialRampToValueAtTime(.0001,at+len)
    o.connect(g);g.connect(sound.destination);o.start(at);o.stop(at+len+.01)
  }
  function rest(){
    if(!room||near(0,-3)>=1.25)return tell('집 안쪽 문 앞으로 가 줘')
    restUntil=performance.now()+3000;goal=null;keys={};send('rest')
    tell('🚪 잠시만요…');setTimeout(()=>tell('쏴아~ 개운하다!'),2500)
  }
  const clock=()=>Date.now()+offset
  const sailing=()=>state.arrive>clock()
  const dock=()=>!room&&near(24,0)<2.6
  const homeLocation=()=>{
    if(dock())return '출항 항구'
    if(z< -24)return '북쪽 숲 능선'
    if(x< -49)return '서쪽 들꽃 고원'
    if(x< -23)return '과수원 언덕'
    if(z>17||globalThis.HomeTerrain?.heightAt(x,z)>0)return '해안 전망길'
    if(x>26)return '동쪽 만 산책길'
    return x>11?'낚시 데크 ↗':x< -11?'사과밭':'← 사과밭　 부두 →'
  }
  const radii=[0,10,12,11,12,12]
  let iceBell=null,lavaVolcano=null,lavaBoss=null,amazonTree=null,amazonWild=null,amazonBoss=null,icePalace=null,iceBoss=null,mistGrove=null,squirrelVillage=null,squirrelBoss=null,mistShrine=null
  const bossArenas=[]
  const extras=[]
  const pond={x:14,z:-11.35,y:.124,rx:2.65,rz:1.52}
  const inFishingWater=(a,b)=>((a-pond.x)/pond.rx)**2+((b-pond.z)/pond.rz)**2<1
  // Expedition islands are smaller than the home island, so they get a grassy bank that carries the pond.
  const bank={rx:pond.rx*1.55,rz:pond.rz*1.6}
  const onPondBank=(a,b,margin=0)=>((a-pond.x)/(bank.rx+margin))**2+((b-pond.z)/(bank.rz+margin))**2<1
  const mistTerrain=globalThis.MistTerrain
  // MAP-02: random layout per trip (seed from the server), shared with src/shared/island-layout.js.
  const shoreBuilders=[],reserves=[],scenery=[],pieces=[],builtSeed=[]
  function dressIsland(i,seed){
    if(!shoreBuilders[i]||builtSeed[i]===seed)return
    builtSeed[i]=seed
    if(seed||scenery[i])shoreBuilders[i](seed)
    if(scenery[i])lands[i].remove(scenery[i])
    const holder=new T.Group();holder.name='scenery';lands[i].add(holder);scenery[i]=holder
    const near=(x,z)=>reserves[i].some(o=>Math.hypot(x-o.x,z-o.z)<o.r)
    pieces[i]=IslandLayout.scatter(i,seed,{reserved:near})
    for(const p of pieces[i]){
      const o=IslandScenery.build({T,ball,cone,mesh},p.kind)
      o.position.set(p.x,0,p.z);o.rotation.y=p.r;o.scale.setScalar(p.s);holder.add(o)
    }
  }
  const sceneryBlocks=(a,b)=>(pieces[state.land]||[]).some(p=>{const w=IslandScenery.solid[p.kind]*p.s;return w>0&&Math.hypot(a-p.x,b-p.z)<w})
  const walkable=(a,b)=>state.land===1?mistTerrain.walkable(a,b):!(state.land===3&&iceBell?.blocks(a,b))&&!(state.land===2&&amazonTree?.blocks(a,b))&&!(state.land===5&&squirrelVillage?.blocks(a,b))&&!inFishingWater(a,b)&&(
    HomeTerrain.west[state.land].contains(a,b)||Coast.inside(state.land,a,b,state.seed||0)&&!sceneryBlocks(a,b)||onPondBank(a,b)||(a>=21&&a<=25.4&&Math.abs(b)<1.13)
  )
  const fishingSpot=()=>!room&&!inFishingWater(x,z)&&near(14,-8)<2.15
  const castPoint=isLocal=>({x:pond.x+(isLocal?.43:-.43),y:pond.y,z:pond.z+.31})
  const foe=['','몽글 유령','잎새 두꺼비','눈송이 뿔콩','불씨 푸딩','도토리 대왕']
  const send=a=>{actions.push(a);wakeSync()}
  function petEquipment(){
    return {defaultHammer:!(state.worn&18),items:(guide?.weapons||[]).flatMap((label,i)=>state.gear&(1<<i)?[{label,i,worn:!!(state.worn&(1<<i))}]:[])}
  }
  function playCompanions(){
    if(room||sailing())return tell('밖에 나와서 같이 놀자!')
    crew=true;play=performance.now();tell('복슬이랑 장난치는 중!')
  }
  function petGag(){
    if(sailing())return tell('섬에 도착한 뒤에 할 수 있어.')
    gag=performance.now();send('petGag');tell('잠깐만…!')
  }
  function open(departureOnly=false){
    if(!guide||sailing()||panel.open||departureOnly&&(!dock()||state.arena))return
    panel.setAttribute('aria-label',departureOnly?'선장과 목적지 고르기':'항해 수첩')
    keys={};goal=null;panel.replaceChildren()
    let section=panel
    function line(value,tag='p'){
      const node=document.createElement(tag);node.textContent=value;section.append(node);return node
    }
    function button(label,action){
      const b=line(label,'button')
      b.onclick=()=>{panel.close();typeof action==='function'?action():send(action)}
      return b
    }
    function category(title,expanded=false){
      section=panel
      const group=line('','details');group.open=expanded
      section=group;line(title,'summary')
    }
    function destinations(){
      if(state.otherLand!=null&&state.otherLand!==state.land)line('친구를 따라갈 목적지 · '+guide.names[state.otherLand])
      line('같은 목적지를 선택하면 함께 탐험할 수 있어요.')
      for(const n of state.land?[0]:[1,2,3,4,5])button(['⛵','☁️','🌿','❄️','🌋','🐿️'][n]+' '+guide.names[n],'sail'+n)
      if(!state.land){
        const preview=line('','aside')
        preview.style.cssText='border-top:1px solid #ccbb98;margin-top:12px;padding-top:8px'
        const show=document.createElement('button')
        show.textContent='🌰 다람쥐 숲섬 미리보기'
        show.onclick=()=>forestPreview(panel)
        preview.append(show)
      }
    }
    button('닫기 ×',()=>{}).style.float='right'
    if(departureOnly){
      line('🐶 뭉게 선장','h3')
      line('어느 섬으로 갈까?','h2')
      destinations()
      panel.showModal();panel.scrollTop=0;return
    }
    if(state.arena){
      line('⭐ 별사탕 결투장','h2')
      line('둘 다 준비하면 3초 후 시작! 하트 5개를 먼저 깎거나 90초 뒤 하트가 더 많으면 승리해요. 아이템은 그대로예요.')
      line('방향키 또는 화면 터치로 이동 · Space로 공격')
      button('4 · 별사탕 검',()=>equip(4))
      button('5 · 새싹 창',()=>equip(5))
      button('본섬으로 돌아가기','exitArena')
      panel.showModal();return
    }
    line('⚓ '+guide.names[state.land],'h2')
    category('⚓ 항해 · 탐험',!state.catch)
    if(!state.land&&!room&&!bench&&!picnic?.seat){
      button(state.arenaWaiting?'⭐ 친구가 기다려요 · 결투장 입장':'⭐ 1대1 별사탕 결투장','arena')
    }
    if(state.otherLand!=null)line('친구 위치 · '+guide.names[state.otherLand])
    if(dock()){
      destinations()
    }else{
      button('출항 항구로 길 찾기 →',()=>{
        if(room||bench||picnic?.seat)return tell('먼저 밖으로 나와 일어나 줘')
        goal=new T.Vector3(24,0,0);tell('부두에 도착하면 뭉게 선장에게 말을 걸어 줘')
      })
    }
    if(!fishingSpot())button('낚시 데크로 길 찾기 ↗',()=>{
      if(room||bench||picnic?.seat)return tell('먼저 밖으로 나와 일어나 줘')
      goal=new T.Vector3(14,0,-8);tell('북동쪽 낚시 데크에서 Space를 눌러 줘')
    })
    if(state.land)line(foe[state.land]+' · 부두에서 서쪽으로 걸어가 Space로 공격하고 장비를 주워 봐!')
    if(state.land===1||owlSeen.has(slot)){
      category('🪶 새 관찰 · 이번 접속',state.land===1)
      if(owlSeen.has(slot))line('안개 부엉이 · 관찰 완료 · 안개섬 부두')
      else if(dock())button('안개 부엉이 관찰',()=>{
        if(state.land!==1||sailing()||!dock()||owlSeen.has(slot))return
        owlSeen.add(slot)
        tell('🪶 안개 부엉이 발견! 항해 수첩에 기록했어.')
      })
      else line('두 등불이 있는 부두에서 굽은 나무를 살펴봐.')
    }
    category('🐟 방금 잡은 물고기',!!state.catch)
    if(state.catch){
      line('방금 잡은 '+guide.species[state.catch-1],'h3')
      button('가방에 보관','keep');button('복슬이 먹이','eat');button('수조에서 키우기','tank')
    }
    else line('새로 잡은 물고기가 없어요.')
    category('📖 물고기 도감 · '+state.book.toString(2).replaceAll('0','').length+' / '+guide.species.length)
    const progress=line('','progress')
    progress.max=guide.species.length
    progress.value=state.book.toString(2).replaceAll('0','').length
    progress.setAttribute('aria-label','도감에서 발견한 어종')
    const rarities=['일반','희귀','전설']
    guide.names.forEach((name,i)=>{
      const rows=guide.species.slice(i*3,i*3+3)
      if(!rows.length)return
      line(name,'h3')
      rows.forEach((species,j)=>line(rarities[j]+' · '+((state.book&(1<<(i*3+j)))?species:guide.hints?'❔ '+guide.hints[i*3+j]:'아직 발견하지 못했어요')))
    })
    category('🫧 내 수족관')
    let count=0
    guide.names.forEach((name,i)=>{
      const fish=guide.species.slice(i*3,i*3+3).filter((_,j)=>state.tank&(1<<(i*3+j)))
      if(fish.length){count+=fish.length;line(name,'h3');fish.forEach(species=>line(species))}
    })
    if(!count)line('수족관이 비어 있어요. 물고기를 잡은 뒤 수조에서 키우기를 선택해 보세요.')
    category('🏝️ 섬 생활')
    button('친구에게 별가루 톡!','prank')
    button(rain?'비 그치기':'비 내리기',()=>{rain=!rain})
    if(room)button('화장실 다녀오기',rest)
    if(!room&&!state.land){
      line('오른쪽 잔디 벤치에서 둘이 앉기 · 내 집 문 앞에서 소품 교체')
      if(near(slot?3:-3,-3.5)<2)button('가로등 / 화분 / 정리','lamp')
    }
    category('✉️ 우체통 · 받은 편지')
    for(const text of state.letters)line(text)
    const input=line('','input');input.placeholder='친구에게 남길 한마디';input.maxLength=100
    button('보내기',()=>{if(input.value.trim())send('mail:'+input.value.trim())})
    panel.showModal();panel.scrollTop=0
  }
  trigger.onclick=()=>open()
  const group=(parent=s)=>{const g=new T.Group();parent.add(g);return g}
  function block(p,c,x,y,z,w,h,d){const o=box(c,x,y,z,w,h,d);p.add(o);return o}
  function cone(p,c,x,y,z,w,h,b){const o=cyl(c,x,y,z,w,h,b,9);p.add(o);return o}
  function lavaCoast(g){
    IslandWater.ocean(T,g,{x:14,radius:100,y:-.84,palette:'lava'})
    function amber(o){
      o.material.emissive.setHex(0xff6012)
      o.material.emissiveIntensity=.87
      return o
    }
    // Inlays sit above the existing planks and never change the collision surface.
    for(const [a,b] of [[23.5,-.75],[22.68,-1.19],[21.89,-1.72],[21.2,-2.37],
      [20.73,-3.14],[20.42,-3.97],[20.3,-4.77]]){
      const height=b>=-1.25?.08:.025
      const stone=cone(g,0x393044,a,height-.026,b,.43,.05,.43)
      stone.material.flatShading=true
      const inlay=amber(block(g,0xffb537,a,height+.012,b,.19,.022,.19))
      inlay.name='amber-inlay'
      inlay.rotation.y=Math.PI/4
    }
    const lookout=group(g)
    lookout.name='basalt-lookout'
    lookout.position.set(20.3,0,-5.6)
    cone(lookout,0x393241,0,.012,0,1.1,.052,1.14)
    const rim=amber(mesh(new T.RingGeometry(.86,.91,12),0xffb336,0,.05,0,lookout))
    rim.rotation.x=-Math.PI/2
    for(const side of [-1,1]){
      const arrow=amber(block(lookout,0xffc259,side*.15,.06,-.42,.11,.03,.48))
      arrow.rotation.y=-side*.72
    }
    for(const a of [22,25.55]){
      cone(g,0x282536,a,.39,1.27,.19,.82,.24)
      amber(cone(g,0xffbe51,a,.87,1.27,.16,.21,.19))
      cone(g,0x494159,a,1.04,1.27,.13,.14,.24)
    }
    const crater=group(g)
    crater.name='offshore-crater'
    crater.position.set(21.2,0,-13.1)
    for(const [y,top,bottom,h] of [[-.45,1.46,1.68,.84],[.24,1.16,1.45,.63],[.86,.94,1.19,.69]]){
      const ledge=cone(crater,0x352840,0,y,0,top,h,bottom)
      ledge.material.flatShading=true
      ledge.rotation.y=y*.27
    }
    amber(cone(crater,0xff5026,0,1.21,0,.88,.08,.91))
    amber(cone(crater,0xffcf46,0,1.26,0,.55,.03,.6))
    for(let k=0;k<9;k++){
      const angle=k*Math.PI*2/9
      const rock=cone(crater,k%2?0x493755:0x302436,.94*Math.cos(angle),1.16,.94*Math.sin(angle),.27,.33+.18*(k%3),.39)
      rock.rotation.y=angle
    }
    for(const a of [-.39,.24,.68]){
      const vent=amber(block(crater,0xff7632,a,.59,1.1-a*a*.42,.087,1.24,.16))
      vent.rotation.set(-.37,0,a*.22)
    }
    for(let i=0;i<3;i++){
      const steam=ball(0xffdac0,.22*i,1.59+i*.34,0,.45+i*.13,.27,.31,crater)
      steam.material.transparent=true
      steam.material.depthWrite=false
      steam.material.opacity=.11-i*.03
    }
  }
  function addFishingDeck(g,bankColor){
    if(bankColor){
      const ground=mesh(new T.CylinderGeometry(1,1.08,.96,48),bankColor,pond.x,-.48,pond.z,g)
      ground.scale.set(bank.rx,1,bank.rz)
    }
    const surface=(color,y,scale)=>{
      const o=mesh(new T.CircleGeometry(1,48),color,pond.x,y,pond.z,g)
      o.rotation.x=-Math.PI/2;o.scale.set(pond.rx*scale,pond.rz*scale,1)
      return o
    }
    surface(0xa18a62,pond.y-.012,1.12)
    const water=surface(0x379daf,pond.y,1)
    water.userData.fishingWater=true
    for(let i=0;i<6;i++){
      const ripple=ball(0x8bd4d7,pond.x+(i-2.5)*.69,pond.y+.012,pond.z-.61+(i%2)*.24,.18,.008,.03,g)
      ripple.rotation.y=.14*(i%3-1)
    }
    for(let i=0;i<7;i++)block(g,i%2?0xb68154:0xd3a473,13.1+i*.3,.015,-8,.28,.11,1.75)
    const post=block(g,0x6b5039,12.25,.56,-8.68,.11,1.12,.11)
    block(g,0x42777c,12.25,1.14,-8.65,.68,.39,.12)
    ball(0xbde8e7,12.25,1.15,-8.57,.19,.085,.04,g)
    return post
  }
  addFishingDeck(outside)
  // Keep this dockside NPC outside the centre of the walkway.
  const captain=group()
  captain.name='harbor-dog-captain'
  captain.position.set(23.05,.08,-.98);captain.rotation.y=-.28;captain.scale.setScalar(1.14)
  const fur=0xffe8ba,ear=0xa96f49,navy=0x3d6471
  ball(fur,0,.46,0,.34,.45,.28,captain)
  const neck=group(captain),faceGroup=group(neck),floppy=[]
  neck.position.y=.76
  faceGroup.position.y=-.76
  ball(fur,0,1.03,0,.43,.37,.32,faceGroup)
  for(const side of [-1,1]){
    const flop=ball(ear,side*.37,.95,.01,.133,.283,.126,faceGroup)
    flop.rotation.z=.19*side;floppy.push(flop)
    ball(0x352936,side*.14,1.085,.28,.048,.067,.026,faceGroup)
    ball(0xffb0a0,side*.245,.97,.276,.061,.035,.024,faceGroup)
    ball(fur,side*.19,.135,.15,.157,.144,.193,captain)
  }
  ball(0xfff1d7,0,.936,.273,.193,.136,.122,faceGroup)
  ball(0x352936,0,.979,.379,.072,.047,.044,faceGroup)
  ball(0xe2835f,0,.695,.163,.26,.073,.174,faceGroup)
  ball(0xffd881,0,.653,.335,.061,.073,.028,faceGroup)
  ball(navy,0,1.352,.04,.345,.146,.303,faceGroup)
  ball(navy,0,1.29,.25,.29,.049,.238,faceGroup)
  ball(0xffd881,0,1.361,.306,.064,.064,.025,faceGroup)
  captain.visible=false
  const sea=group(),boat=group(),lands=[outside],monsters=[],treasures=[]
  const expeditionWater=IslandWater.ocean(T,sea,{x:15,radius:180,y:-.847,palette:'expedition'})
  // The distant band fades away before either landing becomes interactive.
  const horizon=new T.Group()
  sea.add(horizon)
  const sky=mesh(new T.PlaneGeometry(80,10),0xffffff,0,4.12,0,horizon)
  sky.name='voyage-sky'
  const skyGeo=sky.geometry
  skyGeo.setAttribute('color',new T.Float32BufferAttribute([.075,.28,.66,.075,.28,.66,.89,.94,.92,.89,.94,.92],3))
  sky.material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  for(const [X,Y,W] of [[-7,.12,2.6],[-5,.04,1.4],[4,.18,1.88],[5.4,.14,1.26]]){
    const hill=ball(0x548f9a,X,-.9,-.23,W,.7+Y,.42,horizon)
    hill.material.transparent=true
  }
  const foam=[]
  for(let i=0;i<38;i++)foam.push(ball(0xc4faf0,0,-.81,(i*7%19)-9,.6,.025,.09,sea))
  // Five rounded trunks, two crossbars, and hemp lashings. The oar uses the same hull transform.
  for(let i=0;i<5;i++){
    const z=(i-2)*.42,wood=i%2?0x9c5c36:0xb57649
    const trunk=cone(boat,wood,0,-.14,z,.225,3.85,.225)
    trunk.rotation.z=Math.PI/2
    for(const end of [-1,1])ball(0xe2ad70,end*1.93,-.14,z,.075,.18,.18,boat)
  }
  for(const x of [-1.17,1.17]){
    block(boat,0x925233,x,.115,0,.27,.15,2.04)
    for(let i=0;i<5;i++)for(const offset of [-.055,.055]){
      const z=(i-2)*.42
      const wrap=cone(boat,0xf0cf96,x+offset,-.02,z,.239,.037,.239)
      wrap.rotation.z=Math.PI/2
    }
  }
  boat.name='log-raft'
  for(const x of [-1.17,1.17]){
    for(const tilt of [-.58,.58]){
      const knot=mesh(new T.TorusGeometry(.096,.034,6,12),0xf5d69d,x,.16,.91,boat)
      knot.rotation.z=tilt
      knot.scale.set(1.46,.63,1)
    }
  }
  cone(boat,0x79452e,1.71,.57,-.77,.056,1.15,.073)
  cone(boat,0x254f57,1.71,1.08,-.77,.22,.09,.2)
  const lamp=cone(boat,0xffd479,1.71,1.32,-.77,.165,.41,.165)
  lamp.name='bow-lantern'
  lamp.material.emissive.setHex(0xff972e)
  cone(boat,0x254f57,1.71,1.61,-.77,.07,.19,.26)
  const pennant=cone(boat,0xff7956,1.49,1.82,-.77,.01,.45,.144)
  pennant.rotation.z=Math.PI/2
  cone(boat,0x724932,1.71,1.75,-.77,.019,.36,.021)
  const oar=group(boat)
  const handle=cone(oar,0xa96338,-.12,0,.55,.044,1.77,.05)
  handle.rotation.x=Math.PI/2
  const blade=block(oar,0xdca96e,-.12,0,1.54,.28,.075,.53)
  blade.name='paddle-blade'
  const tip=new T.Vector3()
  const ripple=mesh(new T.RingGeometry(.89,1,28),0xd9fffa,0,-.82,0)
  ripple.name='paddle-ring'
  ripple.rotation.x=-Math.PI/2
  ripple.material.transparent=true
  ripple.material.depthWrite=false
  const wake=group()
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const streak=ball(0xc1f6eb,-1.5-i*.85,-.815,side*(.96+i*.21),.56,.02,.065,wake)
    streak.rotation.y=side*.24
    streak.material.transparent=true
    streak.material.depthWrite=false
  }
  let fromLand=0,crossingView=0
  oar.visible=false
  const reduceRowMotion=()=>motionReduced()
  const valleyMist=[],fallRibbons=[],fallFoam=[],fallDrops=[]
  function buildMistTerrain(g){
    const {coast,lake,river,cliff,bridge}=mistTerrain
    const shape=points=>new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    const surface=(points,y,color,name)=>{
      const plane=mesh(new T.ShapeGeometry(shape(points)),color,0,y,0,g)
      plane.rotation.x=-Math.PI/2
      plane.name=name
      return plane
    }
    const land=new T.Mesh(new T.ExtrudeGeometry(shape(coast),{depth:.73,bevelEnabled:false}),[
      new T.MeshStandardMaterial({color:0x6e8c78,roughness:.96}),
      new T.MeshStandardMaterial({color:0x536376,roughness:.97})
    ])
    land.name='mist-terrain';land.rotation.x=-Math.PI/2;land.position.y=-.73
    land.receiveShadow=true;g.add(land)
    // Alternating pebble and sand shoulders make the visible top edge legible.
    const inner=coast.map(([x,z],i)=>{
      const neck=T.MathUtils.smoothstep(Math.max(x+22.7,Math.abs(z)-3),0,4)
      const scale=1-neck*(.045-.008*(i%3))
      return [x*scale,z*scale]
    })
    const sandVertices=[]
    coast.forEach((point,i)=>{
      const j=(i+1)%coast.length
      for(const [x,z] of [point,coast[j],inner[j],point,inner[j],inner[i]])sandVertices.push(x,.009,z)
    })
    const sand=new T.BufferGeometry()
    sand.setAttribute('position',new T.Float32BufferAttribute(sandVertices,3))
    sand.computeVertexNormals()
    const shoulder=mesh(sand,0xb8ad91,0,0,0,g)
    shoulder.name='mist-shore-band';shoulder.material.side=T.DoubleSide
    const shelf=cliff.map(([x,z])=>[-11.5+(x+11.5)*.9,.4+(z-.4)*.86])
    for(const [pts,bottom,height,color,name] of [[cliff,0,.84,0x636775,'mist-cliff-foot'],
      [shelf,.84,1.32,0x474e67,'mist-cliff-wall']]){
      const rock=mesh(new T.ExtrudeGeometry(shape(pts),{depth:height,bevelEnabled:false}),color,0,bottom,0,g)
      rock.name=name;rock.rotation.x=-Math.PI/2
    }
    surface(shelf,2.17,0x75967b,'mist-moss-ridge')
    const wet=surface(lake,.025,0x306e80,'mist-hidden-lake')
    wet.material.roughness=.38
    surface(river,.023,0x3d8491,'mist-river')
    surface([[-8.8,4.65],[-7.0,4.92],[-7.4,6.13],[-9,6.16]],.027,0x5eb1ad,'mist-falls-pool')
    const falls=group(g);falls.name='mist-waterfall'
    falls.position.set(-8.16,0,4.77)
    const flowRows=[[2.19,.0,.47],[1.90,.28,.50],[1.28,.51,.54],[.55,.78,.66],[.06,1.16,.87]]
    for(let lane=0;lane<5;lane++){
      const vertices=[],band=lane/5
      const point=([y,z,w],offset)=>[(offset-.5)*w*2,y,z+Math.sin(offset*18+y*2)*.044]
      for(let i=1;i<flowRows.length;i++){
        const a=point(flowRows[i-1],band),b=point(flowRows[i-1],band+.2)
        const c=point(flowRows[i],band),d=point(flowRows[i],band+.2)
        vertices.push(...a,...b,...c,...b,...d,...c)
      }
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.computeVertexNormals()
      const stream=mesh(geom,lane%2?0xd4f5f0:0x93d4dd,0,0,0,falls)
      Object.assign(stream.material,{side:T.DoubleSide,roughness:.44,transparent:true,depthWrite:false,opacity:.83})
      stream.material.emissive.setHex(0x143b40);fallRibbons.push(stream)
    }
    for(let j=0;j<7;j++){
      const x=(j-3)*.22,z=1.11+(j*5%4)*.23
      const puff=ball(j%2?0xdbf9eb:0xb7e8e6,x,.089,z,.16,.095,.14,falls)
      fallFoam.push({puff,x,z})
      const drop=ball(0xc2f1ec,(j-3)*.11,.3,1.13,.044,.058,.044,falls)
      fallDrops.push(drop)
    }
    const span=bridge.xMax-bridge.xMin
    const bridgeGroup=group(g);bridgeGroup.name='mist-boardwalk'
    for(let i=0;i<21;i++){
      const x=bridge.xMin+span*(i+.5)/21
      block(bridgeGroup,i%3?0xb29872:0xa68465,x,.026,bridge.z,span/21-.026,.07,bridge.halfWidth*2)
    }
    for(const side of [-1,1]){
      const z=bridge.z+side*(bridge.halfWidth+.08)
      block(bridgeGroup,0x655966,(bridge.xMin+bridge.xMax)/2,.31,z,span,.075,.08)
      for(const x of [bridge.xMin+.2,(bridge.xMin+bridge.xMax)/2,bridge.xMax-.2])block(bridgeGroup,0x695266,x,.21,z,.11,.44,.11)
    }
    // Low patches guide the eye from the harbour around the lake; nothing new blocks the path.
    for(const [x,z,a,b] of [[22,.4,1.2,.63],[19,2,1.66,.72],[16,3.5,1.4,.73],[13,4.6,1.5,.73],[10,6.7,1.38,.73],
      [7.2,8.4,1.3,.72],[4.4,9,1.24,.71],[3.5,12,1.3,.72],[1,14.15,1.3,.72],[-2,14.8,1.37,.72],[-5.15,14.55,1.26,.68],[-8.2,13.8,1.15,.59],[-18,14,1.5,.68]]){
      ball(0xaab79a,x,.012,z,a,.01,b,g)
    }
    const pines=[[-22,-4],[-21,-8],[-20,-12],[-17,-10],[-16,-14],[-12,-17],[-8,-19],[-4,-17],
      [-21,3],[-23,8],[-20,10],[-20,15],[-17,16],[-14,18],[-9,17],[-6,19],[-1,19],
      [4,18],[8,15],[11,12],[9,-13],[5,-11],[1,-9],[1,-2],[-2,-6],[-4,-11]]
    for(const [i,[x,z]] of pines.entries()){
      if(!mistTerrain.walkable(x,z))continue
      const h=1.42+(i*7%6)*.22,tilt=i%2===0?1:-1
      const tree=group(g);tree.name='mist-forest-tree';tree.position.set(x,0,z)
      cone(tree,0x58464f,0,h*.40,0,.14,h*.84,.23).rotation.z=tilt*.14
      cone(tree,0x66515a,-.29*tilt,h*.76,.04,.068,h*.57,.12).rotation.z=tilt*.67
      const colors=i%3===0?[0x375a64,0x47766f,0x6e9986]:[0x355867,0x488075,0x67987d]
      for(const [k,[dx,dy,dz,w,v]] of [[.20,.94,0,.49,.40],[-.31,1.10,.04,.48,.40],[.16,1.28,-.11,.44,.37],[-.04,1.45,-.03,.32,.33]].entries()){
        const crown=ball(colors[Math.min(2,k)],dx*h*tilt,dy*h,dz*h,w*h,v*h,w*h*.88,tree)
        crown.rotation.z=tilt*(k-1)*.11
      }
      if(i%3===1){
        cone(g,0xa6a088,x+.41,.17,z-.26,.06,.33,.1)
        const cap=ball(0xffcc8a,x+.41,.33,z-.26,.24,.10,.22,g);cap.material.emissive.setHex(0x6c3e22)
      }
    }
  }
  function mistLanding(g,X,Z){
    // Keep the deeper blue under this island only, below the existing foam.
    IslandWater.ocean(T,g,{x:14,radius:176,y:-.84,palette:'mist'})
    IslandWater.shore(T,g,mistTerrain.coast,-.822,1.6)
    for(const [x,z,w,h] of [[24.7,-5.3,1.5,1.16],[26.4,-5.8,1.1,.77],[26.9,-4.6,.79,.52],
      [23.1,5.9,1.26,.77],[24.6,6.4,.86,.52],[21.2,8.2,1.3,1.08]]){
      const rock=cone(g,0x36405e,x,-.77+h*.5,z,w*.75,h,w)
      rock.name='mist-reef'
      rock.rotation.y=x
      rock.material.flatShading=true
      cone(g,0x5a6482,x,-.77+h,z,w*.51,.18,w*.76).rotation.y=x
    }
    // A soft edge in local billboards keeps the path and the pond clear of global fog.
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=64
    const ctx=canvas.getContext('2d')
    const gradient=ctx.createRadialGradient(32,32,0,32,32,32)
    gradient.addColorStop(0,'white')
    gradient.addColorStop(1,'rgba(255,255,255,0)')
    ctx.fillStyle=gradient
    ctx.fillRect(0,0,64,64)
    const map=new T.CanvasTexture(canvas)
    function haze(x,y,z,w,h,color,opacity){
      const sprite=new T.Sprite(new T.SpriteMaterial({map,color,opacity,transparent:true,depthWrite:false}))
      sprite.position.set(x,y,z);sprite.scale.set(w,h,1);g.add(sprite)
      return sprite
    }
    for(const [x,z,w] of [[17,-3,8],[21,-4,9],[26,-3,7],[19,4,8],[25,5,7]]){
      const plume=haze(x,.42,z,w,1.35,0xfff8ff,.34);plume.name='mist-bank';valleyMist.push([plume,x,z])
      haze(x-1,.74,z-.18,w*.77,.54,0xe2f8ff,.24)
    }
    for(const [x,z,w] of [[-6,7,9],[-11,4,8],[-20,13,7],[6,11,8]]){const plume=haze(x,.34,z,w,1.02,0xd5ece9,.36);valleyMist.push([plume,x,z])}
    for(const [x,z] of [[22.05,1.28],[25.55,1.28]]){
      cone(g,0x684657,x,.51,z,.09,1.2,.13)
      cone(g,0x403955,x,1.08,z,.23,.1,.18)
      const lantern=cone(g,0xffd079,x,1.4,z,.18,.56,.21)
      lantern.name='mist-lantern'
      lantern.material.emissive.setHex(0xff922b)
      lantern.material.emissiveIntensity=1.15
      cone(g,0x403955,x,1.8,z,.06,.27,.34)
      ball(0xffbf68,x,1.98,z,.08,.09,.08,g)
      haze(x,1.4,z+.24,1.85,1.85,0xffab40,.55)
    }
    for(const [x,z] of [[19.3,-2.8],[20.5,-2.5],[21.9,-3.4],[19,3.1],[20.2,3.6]]){
      ball(0x456e69,x,.32,z,.69,.47,.53,g)
      ball(0x749981,x+.28,.38,z+.15,.45,.34,.39,g)
      for(const d of [-1,0,1])ball(0xd0c3e6,x+d*.21,.63,z+.31,.089,.12,.09,g)
    }
    const tree=group(g)
    tree.name='bent-tree';tree.position.set(X,0,Z)
    const wood=0x694866
    const trunk=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(-.08,.78,0),
      new T.Vector3(-.65,1.68,0),new T.Vector3(-.44,2.54,0),new T.Vector3(-.8,3,0)])
    mesh(new T.TubeGeometry(trunk,12,.215,8,false),wood,0,0,0,tree)
    cone(tree,wood,0,.28,0,.21,.56,.41)
    cone(tree,wood,-1.23,1.69,.12,.105,1.55,.17).rotation.z=1.48
    ball(0x466579,-.12,3.07,0,1.29,.58,1.02,tree)
    ball(0x75979d,-1.34,3.49,-.39,1.19,.43,.85,tree)
    ball(0x97beb9,-.22,3.64,0,1.03,.44,.87,tree)
    const owl=group(tree)
    owl.name='mist-owl';owl.position.set(-1.57,1.81,.31)
    ball(0x493959,0,.47,0,.49,.59,.38,owl)
    ball(0xf5d7b0,0,.32,.25,.31,.3,.14,owl)
    for(const side of [-1,1]){
      cone(owl,0x493959,side*.32,.97,0,.02,.39,.18).rotation.z=-side*.32
      ball(0xffecc6,side*.195,.73,.26,.244,.24,.15,owl)
      ball(0x382e49,side*.18,.74,.398,.091,.112,.055,owl)
      ball(0xffffff,side*.18-.02,.784,.45,.029,.03,.016,owl)
      ball(0xe4974d,side*.14,.02,.12,.1,.065,.1,owl)
    }
    cone(owl,0xe58f39,0,.58,.42,.084,.16,.005)
  }
  let drawMistGhost,ghostHitUntil=0
  function buildMistGhost(root){
    root.name='mist-ghost'
    const veil=group(root)
    // One continuous sheet. Only the lower folds shift between the two hems.
    const profile=[[1,.37],[.94,.58],[.8,1],[.81,1.48],[.77,1.74],[.62,1.99],[.37,2.16],[0,2.23]]
    const fabric=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),48)
    const base=fabric.attributes.position,flutter=base.clone(),colors=[]
    for(let k=0;k<base.count;k++){
      const a=Math.atan2(base.getX(k),base.getZ(k)),y=base.getY(k)
      const fold=Math.max(0,1-y/1.4)
      for(const edge of [base,flutter]){
        const phase=5*a+(edge===base?0:1.5)
        const radius=profile[k%profile.length][0]+fold*.12*Math.cos(phase)
        edge.setXYZ(k,radius*Math.sin(a)-fold*.31,y+fold*.21*Math.sin(phase),radius*Math.cos(a))
      }
      colors.push(...new T.Color(0x937add).lerp(new T.Color(0xe0fffa),Math.min(1,(y-.37)/.92)).toArray())
    }
    fabric.morphAttributes.position=[flutter]
    fabric.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    fabric.computeVertexNormals()
    const cloth=mesh(fabric,0xffffff,0,0,0,veil)
    cloth.name='ghost-cloth';cloth.material.vertexColors=true;cloth.material.emissive.setHex(0x31294b)
    const notice=group(veil),hit=group(veil),eyes=group(veil)
    notice.name='ghost-notice';hit.name='ghost-hit'
    for(const side of [-1,1]){
      ball(0x34244d,side*.29,1.75,.68,.105,.165,.09,eyes)
      ball(0xffffff,side*.29-.02,1.83,.75,.04,.045,.04,eyes)
      ball(0xff92ae,side*.48,1.55,.65,.137,.063,.055,veil)
      ball(0xc4e8ff,side*.82,1.11,.35,.175,.34,.18,veil).rotation.z=-side*.8
      ball(0x382249,side*.29,1.75,.7,.16,.05,.075,hit).rotation.z=side*.38
      for(const angle of [.55,1.15]){
        mesh(new T.OctahedronGeometry(1),0xffad30,side*1.34*Math.sin(angle),1.55+1.34*Math.cos(angle),.24,hit)
          .scale.set(.13,.23,.13)
      }
    }
    ball(0x472959,0,1.53,.8,.09,.09,.05,veil)
    ball(0xffc439,0,2.89,0,.108,.255,.108,notice)
    ball(0xffc439,0,2.52,0,.09,.09,.09,notice)
    return t=>{
      const struck=clock()<ghostHitUntil
      hit.visible=struck;eyes.visible=!struck
      notice.visible=!struck&&(near(17,0)<4.8||!!peer&&Math.hypot(peer.x-17,peer.z)<4.8)
      const still=reduceRowMotion()
      veil.rotation.z=still?0:struck?-.24:Math.sin(t*.0013)*.095
      veil.scale.y=still?1:struck?.88:notice.visible?1.06:1+.032*Math.sin(t*.002)
      cloth.morphTargetInfluences[0]=still?.5:.5+.5*Math.sin(t*.0026)
    }
  }
  for(let i=1;i<=5;i++){
    const g=group();lands.push(g);g.visible=false
    const color=[0,0x789091,0x72c975,0xabdefb,0x68516b,0xb7b35a][i]
    const accent=[0,0xffdefa,0xbfea40,0xf7fbff,0xff723d,0xe08a3a][i]
    const R=radii[i]
    if(i===1)buildMistTerrain(g)
    else{
      // COAST-01: a wavy natural shoreline with a soft rounded grass edge and a sandy beach
      // sloping into the sea, instead of a flat round disc with straight sides.
      const outline=(pad,seed)=>{const sh=new T.Shape();for(let k=0;k<=120;k++){const a=k/120*Math.PI*2,r=Coast.radius(i,a,seed)+pad;k?sh.lineTo(Math.cos(a)*r,-Math.sin(a)*r):sh.moveTo(r,0)}return sh}
      const slab=(pad,depth,bevel,hex,top,seed)=>{
        const geo=new T.ExtrudeGeometry(outline(pad,seed),{depth,steps:1,curveSegments:1,bevelEnabled:true,bevelThickness:bevel*.7,bevelSize:bevel,bevelSegments:5})
        geo.rotateX(-Math.PI/2);geo.translate(14,top-depth-bevel*.7,0);geo.computeVertexNormals()
        const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:hex,roughness:.95}));m.receiveShadow=true;return m
      }
      // Each island's edge has its own feel: a wide jungle beach, a crisp ice shelf,
      // a tall dark lava cliff, a soft golden squirrel shore.
      const edge=[0,0,{sand:0xe9d39a,pad:1.1,bevel:1.2,top:-.16,grass:.5},{sand:0xe6f4fb,pad:.5,bevel:.35,top:-.3,grass:.18},
        {sand:0x3b3236,pad:.35,bevel:.3,top:-.75,grass:.12},{sand:0xe6c27a,pad:.9,bevel:1,top:-.2,grass:.6}][i]
      // MAP-02: rebuilt with each trip's layout seed (a new coastline every time).
      const shore={floor:null,beach:null}
      shoreBuilders[i]=seed=>{
        for(const o of [shore.floor,shore.beach])if(o){g.remove(o);o.geometry.dispose()}
        const beach=slab(edge.pad,.5,edge.bevel,edge.sand,edge.top,seed);beach.name='island-beach';g.add(beach)
        const floor=slab(-edge.grass+.05,.6+(i===4?.4:0),edge.grass,color,0,seed);floor.name='island-floor'
        if(floorMap)floor.material.map=floorMap,floor.material.color.setHex(0xffffff)
        g.add(floor);Object.assign(shore,{floor,beach})
      }
      let floorMap=null
      if(typeof Ground!=='undefined'&&typeof document!=='undefined'){
        const bp=[null,null,
          {base:'#6bc467',light:'#93dd7c',deep:'#49984c',warm:'#a7cf5e',blade:'#367c3c',bladeLight:'#b6ee8b',clover:'#5ca953'},
          {base:'#c8ecfd',light:'#eefaff',deep:'#97d2f2',warm:'#daf4ff',blade:'#8bc8ec',bladeLight:'#ffffff',clover:'#a9dff8'},
          {base:'#563e59',light:'#74536b',deep:'#3b2842',warm:'#855148',blade:'#312036',bladeLight:'#a6654f',clover:'#6b475d'},
          {base:'#b9bf62',light:'#d7da7d',deep:'#8f9c49',warm:'#e0b85c',blade:'#6d7c38',bladeLight:'#ece592',clover:'#9fb053'}
        ][i]
        if(bp)floorMap=Ground.texture(T,'grass',{seed:40+i,size:256,repeat:[.24,.24],palette:bp})
      }
      shoreBuilders[i](0)
    }
    const palettes=[[],[0x97aaa2,0xb0b6a0],[0x75b765,0xf4da64],[0x93d2fa,0xf8ffff],[0x8c5d73,0xe88a51],[0xe08a3a,0xf2c14e]]
    for(let k=0;k<9&&i===1;k++){
      const t=k*2.399,dist=3.9+(k%3)*2.2
      const X=14+Math.cos(t)*dist,Z=Math.sin(t)*dist
      if(X>17&&Math.abs(Z)<2)continue
      ball(palettes[i][k%2],X,.03,Z,.42+(k%3)*.1,.07,.4,g)
    }
    extras[i]=new Map();addFishingDeck(g,i===1?null:color)
    if(i===2&&typeof createAmazonGreatTree==='function'){
      amazonTree=createAmazonGreatTree(T,g)
      amazonWild=createAmazonWildlife(T,g)
    }
    if(i===1&&typeof createMistSquirrelGrove==='function')mistGrove=createMistSquirrelGrove(T,g)
    if(i===1&&typeof createMistShrineLandmark==='function')mistShrine=createMistShrineLandmark(T,g)
    if(typeof createIslandRelief==='function')createIslandRelief(T,g,i)
    if(i===3){
      iceBell=createIceBell(T,g)
      if(typeof createIcePalace==='function')icePalace=createIcePalace(T,g)
    }
    if(i===5&&typeof createSquirrelOakVillage==='function')squirrelVillage=createSquirrelOakVillage(T,g)
    if(typeof createBossArena==='function')bossArenas[i]=createBossArena(T,g,i)
    if(i===4&&typeof createLavaVolcano==='function'){
      lavaVolcano=createLavaVolcano(T,g)
      // Glowing magma fissures across the basalt floor (decorative, zero collision).
      for(const [fx,fz,fw,fd,ry] of [[11.2,-2.8,2.1,.16,.42],[15.8,4.6,2.4,.15,-.38],[10.4,3.2,1.8,.14,.85],[18.8,-3.1,1.6,.13,-.65]]){
        const crack=block(g,0xff6218,fx,.015,fz,fw,.02,fd)
        crack.name='lava-crack';crack.rotation.y=ry
        crack.material.emissive.setHex(0xff4a0e);crack.material.emissiveIntensity=.95
      }
    }
    // Islands 2-5 get random scenery per trip instead (MAP-02, dressIsland below).
    for(let j=0;j<18&&i===1;j++){
      const a=j*(Math.PI/9)+.45,X=14+(R-.65)*Math.cos(a),Z=(R-.65)*Math.sin(a)
      if((X>21&&Math.abs(Z)<2.1)||(Z>3&&j%2)||onPondBank(X,Z,.3))continue
      // Replace the first tree north of the dock without altering its footprint.
      if(i===1&&j===16){mistLanding(g,X,Z);continue}
      if(i===1){
        if(!mistTerrain.walkable(X,Z))continue
        cone(g,0x62516a,X,.61,Z,.14,1.22,.29)
        ball(0x375969,X,1.27,Z,.95,.65,.84,g)
        ball(0x527779,X-.16,1.82,Z,.75,.65,.68,g)
        continue
      }
      if(i===4){
        const height=.68+.24*(j%3)
        cone(g,0x332b40,X,height/2,Z,.56,height,.85).material.flatShading=true
        cone(g,0xff8830,X,height,Z,.55,.078,.56).material.emissive.setHex(0xb3400d)
        cone(g,0x51445e,X,height+.17,Z,.33,.29,.53)
        continue
      }
      const tree=group(g)
      tree.position.set(X,0,Z)
      tree.rotation.y=j*2.4
      tree.scale.setScalar(.85+.09*(j%4))
      cone(tree,0x794733,0,.64,0,.117,1.28,.195)
      if(i===2){
        tree.name='river-palm'
        for(let k=0;k<7;k++){
          const a=k*2.4
          const leaf=ball([0x287956,0x56a947,0xa5cf39][k%3],.56*Math.cos(a),1.42+.14*(k%3),.56*Math.sin(a),.79,.126,.32,tree)
          leaf.rotation.set(0,-a,.35*(k%3-1),'YXZ')
        }
        for(const sign of [-1,1])ball(0xe89031,sign*.16,1.18,.145,.144,.195,.139,tree)
      }else if(i===5){
        tree.name='autumn-oak'
        const leafCol=[0xe08a3a,0xc8553a,0xf2c14e][j%3]
        ball(leafCol,0,1.55,0,.95,.68,.88,tree)
        ball([0xf2c14e,0xe08a3a,0xc8553a][j%3],.28,1.92,.14,.68,.52,.64,tree)
      }else{
        tree.name='snow-fir'
        for(let k=0;k<3;k++){
          const width=.84-.17*k
          cone(tree,0x39828b,0,.82+.48*k,0,.07,.97,width)
          cone(tree,0xecfaff,0,1+.48*k,0,.045,.91,width*.94)
        }
      }
    }
    for(let j=0;j<14;j++){
      const plank=block(g,i===4?(j%2?0x282432:0x393543):(j%2?0xc68c6b:0xedba78),22+j*.27,0,0,.26,.13,2.5)
      if(i===4)plank.name='basalt-plank'
    }
    if(i===4)lavaCoast(g)
    const m=group(g);monsters[i]=m;m.position.set(17,0,0)
    const gem=mesh(new T.OctahedronGeometry(.52),0xffcd39,17,1,0,g);treasures[i]=gem
    if(i===1){drawMistGhost=buildMistGhost(m);continue}
    if(i===2&&typeof createAmazonBoss==='function'){amazonBoss=createAmazonBoss(T,m);continue}
    if(i===3&&typeof createIceBoss==='function'){iceBoss=createIceBoss(T,m);continue}
    if(i===4&&typeof createLavaDragonBoss==='function'){lavaBoss=createLavaDragonBoss(T,m);continue}
    if(i===5&&typeof createAcornKingBoss==='function'){squirrelBoss=createAcornKingBoss(T,m);continue}
    ball(accent,0,.73,0,.95,.84,.84,m)
    for(const sign of [-1,1]){
      cone(m,i===3?0x548ecc:color,sign*.5,1.48,0,.03,.67,.27)
      ball(0x37213c,sign*.32,.89,.76,.078,.125,.078,m)
      ball(0xff8991,sign*.54,.7,.68,.137,.067,.06,m)
      ball(color,sign*.46,.17,.32,.3,.17,.33,m)
    }
    ball(0x713646,0,.64,.82,.105,.047,.045,m)
  }
  // MAP-02: footprints of everything already standing on each island (landmarks, hills, boss ring),
  // so random scenery never grows through them.
  for(let i=2;i<=5;i++){
    const box=new T.Box3(),size=new T.Vector3(),mid=new T.Vector3()
    reserves[i]=lands[i].children.flatMap(o=>{
      if(/^island-|^scenery/.test(o.name)||o.userData.fishingWater||o.name==='basalt-plank')return []
      box.setFromObject(o);if(box.isEmpty())return []
      box.getSize(size);box.getCenter(mid)
      if(size.x>9||size.z>9)return []
      return [{x:mid.x,z:mid.z,r:Math.max(size.x,size.z)/2+.5}]
    })
    dressIsland(i,0)
  }
  // Hand-built coastal details sit outside the walking surfaces. Only the
  // currently visible shore advances, using the same clock as its waves.
  function coastalDetails(){
    const motion=lands.map(()=>[])
    const place=(id,name,x,y,z)=>{
      const node=group(lands[id])
      node.name=name;node.position.set(x,y,z)
      return node
    }
    const glow=(obj,color)=>{
      obj.material.emissive.setHex(color)
      return obj
    }
    const beacon=place(0,'harbor-beacon',27.7,-.82,-3)
    for(let i=0;i<7;i++){
      const a=i*2.4
      ball(i%2?0x59717b:0x79878b,.77*Math.cos(a),.18,.66*Math.sin(a),.55,.52,.51,beacon)
    }
    for(let i=0;i<4;i++)cone(beacon,i%2?0xc94a39:0xffedc9,0,.82+i*.57,0,.67-i*.07,.58,.74-i*.07)
    cone(beacon,0x274c5c,0,2.89,0,.66,.14,.63)
    const lamp=glow(cone(beacon,0xffdf88,0,3.23,0,.375,.64,.375),0xffad38)
    for(const side of [-1,1])block(beacon,0x29546a,side*.35,3.24,.16,.052,.7,.06)
    cone(beacon,0xb93c36,0,3.78,0,.055,.46,.62)
    ball(0xffcf53,0,4.05,0,.1,.14,.1,beacon)
    motion[0].push(t=>lamp.material.emissiveIntensity=.2+1.5*Math.max(0,Math.cos(t*1.7))**6)
    const glade=place(1,'mist-glow',-8.16,0,5.85)
    for(let j=0;j<14;j++){
      const a=j*2.4,r=.6+j*.11
      const fly=glow(ball(0xffffbc,0,0,0,.049,.046,.049,glade),0xd9ff72)
      motion[1].push(t=>{
        fly.position.set(r*Math.sin(a)+.22*Math.sin(t+a),.64+.31*Math.sin(t*1.4+j),r*Math.cos(a)+.24*Math.cos(t+a))
        fly.material.emissiveIntensity=.75+.7*Math.sin(a+t*2)
      })
    }
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const x=side*(1.19+i*.34),h=.36+i%2*.21,z=-.34+i*.23
        cone(glade,0xbff2d3,x,h/2,z,.05,h,.09)
        glow(ball(0x62c9ca,x,h,z,.21,.117,.185,glade),0x124d59)
      }
    }
    const river=place(2,'river-lilies',22,-.797,-10.7)
    for(let i=0;i<8;i++){
      const pad=group(river),a=.23+i*.153
      pad.position.set(14.6*Math.cos(a)-8,0,10.7-14.6*Math.sin(a))
      const leaf=mesh(new T.CircleGeometry(.67,20,.16,5.94),i%2?0x53933e:0x7fbd52,0,0,0,pad)
      leaf.rotation.x=-Math.PI/2
      if(!(i%3)){
        for(let j=0;j<7;j++){
          const bud=group(pad);bud.rotation.y=j*.898
          ball(0xff91ac,.16,.11,0,.2,.077,.085,bud).rotation.z=.5
        }
        ball(0xffca42,0,.18,0,.089,.095,.089,pad)
      }
      const x=22+pad.position.x,z=-10.7+pad.position.z
      // Match the world-space wave phases in island-water.js.
      motion[2].push((t,still)=>{
        pad.position.y=still?0:.078*Math.sin(.43*x+.66*z-1.22*t)+.043*Math.sin(-.59*x+.28*z-.84*t)
        pad.rotation.set(.027*Math.sin(t+i),i+.14*Math.cos(t+i),.022*Math.cos(t+i))
      })
    }
    const ice=place(3,'polar-arch',22.9,-.86,-9.25)
    ice.rotation.y=-.52
    for(let i=0;i<13;i++){
      const a=i*Math.PI/12
      const x=2.2*Math.cos(a),y=3.05*Math.sin(a)
      const shard=block(ice,i%2?0x78cced:0x98e0fb,x,y,0,.92,1.05,1.02)
      shard.rotation.z=a
      ball(0xedfcff,x,y+.46,0,.62,.24,.61,ice)
      if(i>2&&i<10){
        const length=.45+.22*(i%3)
        const icicle=cone(ice,0xbefbff,x,y-.37-length/2,.37,.137,length,.008)
        glow(icicle,0x509ce2)
        motion[3].push(t=>icicle.material.emissiveIntensity=.37+.34*Math.sin(2*t-i))
      }
    }
    const vent=place(4,'ember-vent',21.2,1.24,-13.1)
    for(let i=0;i<13;i++){
      const spark=glow(ball(i%2?0xff8c17:0xffd75a,0,0,0,.056,.098,.056,vent),0xff5912)
      motion[4].push(t=>{
        const p=(i*.619+t*(.34+i%4*.044))%1
        spark.position.set(Math.cos(i*4)*(.16+p*.91),p*(3.1+i%3*.64)-2.64*p*p,Math.sin(i*4)*(.21+p*.83))
        spark.visible=p<.89
        spark.scale.setScalar(.072*Math.sin(p*Math.PI))
      })
    }
    return (id,t,still)=>{if(id>=0)for(const move of motion[id])move(still?0:t,still)}
  }
  const animateShore=coastalDetails()
  const ranges=lands.map((land,id)=>HomeTerrain.west[id].build(T,land))
  const peaks=ranges.map((range,id)=>range.getObjectByName('upland-'+id))
  for(let j=0;j<3;j++)block(outside,0xc68549,4,.37,2.63+j*.28,3,.13,.25)
  for(const X of [2.9,5.1])block(outside,0x73462f,X,.58,2.56,.15,1.22,.15)
  block(outside,0xf1ac69,4,.98,2.58,3,.37,.14)
  const decor=[-4.65,4.65].map(X=>{
    const lamp=group(outside),pot=group(outside)
    cone(lamp,0x643e31,X,1,-3,.07,2,.1)
    ball(0xffec81,X,2,-3,.3,.39,.3,lamp)
    cone(lamp,0x497b74,X,2.4,-3,.08,.34,.47)
    cone(pot,0xc05d40,X,.26,-3,.39,.54,.28)
    for(let j=-1;j<=1;j++)ball(0xff8fb3,X+j*.22,.72-j*j*.09,-3,.22,.24,.22,pot)
    return [lamp,pot]
  })
  const drops=group(),pals=[actor(),actor(),actor()],peerPals=[actor(),actor(),actor()]
  const shower=new T.InstancedMesh(new T.BoxGeometry(.014,.34,.014),new T.MeshBasicMaterial({color:0xe0faff,transparent:true,opacity:.55,depthWrite:false}),110)
  shower.frustumCulled=false
  shower.name='rain-streaks'
  drops.add(shower)
  const streakMatrix=new T.Matrix4().makeRotationZ(.18)
  const portraits=pals.map(dressPet),peerPortraits=peerPals.map(dressPet)
  const bucket=group()
  cone(bucket,0xde8961,0,.29,0,.42,.58,.31)
  cone(bucket,0x87dbdf,0,.59,0,.37,.04,.37)
  const hoop=mesh(new T.TorusGeometry(.41,.045,8,20),0xffdc9a,0,.82,0,bucket)
  const net=ball(0xddffff,0,.64,0,.38,.27,.38,bucket)
  net.material.wireframe=true
  // A leaf pin for 곰돌이 and a ribbon for 토끼, as small accessories.
  const pin=group(pals[0].head)
  pin.position.set(-.47,.49,.45)
  for(const sign of [-1,1]){
    ball(0x98df84,sign*.085,.028,0,.114,.058,.048,pin).rotation.z=sign*.48
  }
  const ribbon=group(pals[1].head)
  ribbon.position.set(.42,.5,.42)
  for(const sign of [-1,1])ball(0xfc7292,sign*.114,0,0,.135,.113,.071,ribbon).rotation.z=sign*.32
  ball(0xffdc90,0,0,.05,.069,.07,.07,ribbon)
  const puffs=Array.from({length:10},()=>ball(0xffedc0,0,0,0,.01))
  let stepDistance=0,foot=0,lastX=0,lastZ=0
  function addExtra(land,mob){
    if(land===5&&(mob.kind==='squirrel'||mob.kind==='hedgehog')&&typeof createSquirrelIslandMob==='function'){
      const sm=createSquirrelIslandMob(T,lands[land],mob.kind)
      sm.group.userData.updateDrake=sm.update
      return sm.group
    }
    if(typeof createDetailedMob==='function'&&['wisp','bat','sprout','beetle','fox','owl'].includes(mob.kind)){
      const dm=createDetailedMob(T,lands[land],mob.kind,mob.x,mob.z)
      dm.group.userData.updateRoaming=dm.update
      return dm.group
    }
    if(land===4&&(mob.kind==='salamander'||mob.kind==='golem')&&typeof createLavaDrake==='function'){
      const drake=createLavaDrake(T,lands[land],mob.kind)
      drake.group.userData.updateDrake=drake.update
      return drake.group
    }
    const o=group(lands[land])
    const wings=['bat','owl'].includes(mob.kind)
    const sturdy=['beetle','golem'].includes(mob.kind)
    const tall=['sprout','fox'].includes(mob.kind)
    const hue={wisp:0xdcc1ff,bat:0x8864ae,sprout:0x95d968,beetle:0xbc9654,
      fox:0xe5f6ff,owl:0x9dc9eb,salamander:0xed794e,golem:0x544052}[mob.kind]
    ball(hue,0,.55,0,sturdy?.92:.62,tall?.68:.47,.52,o)
    if(sturdy)block(o,hue,0,1.05,0,.94,.62,.69)
    if(wings)for(const side of [-1,1])ball(hue,side*.77,.74,0,.57,.19,.35,o)
    if(tall)for(const side of [-1,1])cone(o,hue,side*.25,1.43,0,.08,.54,.24)
    if(mob.kind==='salamander')ball(0xfca45c,0,.32,-.66,.19,.17,.7,o)
    for(const side of [-1,1])ball(0x382b42,side*.21,sturdy?1.05:.66,.47,.08,.11,.06,o)
    return o
  }
  function trails(t){
    const stride=Math.hypot(x-lastX,z-lastZ)
    if(stride<.8)stepDistance+=stride
    if(stepDistance>.86&&!room&&!sailing()&&!rain){
      const dust=puffs[foot++%puffs.length]
      dust.position.set(lastX+(foot%2?.18:-.18),.08,lastZ)
      dust.birth=t
      dust.material.color.set(state.land===3?0xe4faff:state.land===4?0xf5a45a:0xffedc0)
      stepDistance=0
    }
    lastX=x;lastZ=z
    for(const dust of puffs){
      const u=(t-dust.birth)/370
      dust.visible=u>=0&&u<1&&!room&&!sailing()
      if(dust.visible){
        dust.scale.setScalar(.103*(1-u))
        dust.position.y=.06+.31*u
      }
    }
  }
  const poop=group()
  for(let i=0;i<3;i++)ball(0x874529,0,.13+i*.17,0,.32-i*.08,.14,.28-i*.06,poop)
  const peerPoop=poop.clone();poop.parent.add(peerPoop)
  let peerSquat=false,peerHidden=null
  // GAG-01 on my partner's side: same timeline, started by the server stamp, so it plays once.
  function partnerComic(){
    const scene=peer?.gag&&peer.room===room?gagPose(clock()-peer.gag):null
    peerPoop.visible=!!scene?.poop&&friend.p.visible
    if(scene?.squat){friend.p.scale.y=.39;peerSquat=true}
    else if(peerSquat){friend.p.scale.y=.58;peerSquat=false}
    if(scene?.poop){peerPoop.position.copy(friend.p.position);peerPoop.position.x-=.63;friend.heart.visible=true}
    const line=peer?.rest&&peer.room===room?restBubble(clock()-peer.rest):null
    if(line){
      // Hide the body but keep the actor placed, so the speech bubble still finds the head.
      peerHidden??=other.p.children.map(c=>c.visible)
      other.p.children.forEach(c=>c.visible=false);other.shadow.visible=false
      const b=speeches[1]
      if(b.el.firstChild.textContent!==line)b.el.firstChild.textContent=line
      b.end=performance.now()+250
    }else if(peerHidden){other.p.children.forEach((c,i)=>c.visible=peerHidden[i]);peerHidden=null}
  }
  function kit(p){
    const root=p.p.children[0],hammer=group(root)
    hammer.name='expedition-hammer'
    hammer.position.set(.7,.71,.2)
    block(hammer,0x874731,0,.43,0,.12,1,.12)
    const head=block(hammer,0xc17a3a,0,.96,0,.81,.46,.45)
    const helm=ball(0x6acaff,0,.49,0,.81,.42,.78,p.head)
    const armor=ball(0x58b88a,0,.57,0,.61,.42,.54,root)
    return (worn,strike)=>{
      hammer.visible=!!state.land&&!sailing();helm.visible=!!(worn&8);armor.visible=!!(worn&4)
      head.material.color.set(worn&16?0xff6230:worn&2?0xffce32:0xc17a3a)
      hammer.rotation.x=.3+1.7*Math.sin(Math.min(1,(clock()-(strike||0))/440)*Math.PI)
    }
  }
  const ring=group()
  ring.visible=false
  cone(ring,0x81cfdb,0,-1.5,0,55,.35,55)
  ring.add(cyl(0xb995ed,0,-.54,0,6.48,1,6.62))
  ring.add(cyl(0xffe6ba,0,-.035,0,5.92,.068))
  for(const radius of [2.25,5.55]){
    const mark=mesh(new T.RingGeometry(radius-.077,radius,80),0xffffff,0,.012,0,ring)
    mark.rotation.x=-Math.PI/2
  }
  for(let i=0;i<28;i++){
    const a=i*Math.PI/14,X=6.15*Math.cos(a),Z=6.15*Math.sin(a)
    ball(i%2?0xff9ab4:0x8ef1ce,X,.16,Z,.29,.26,.29,ring)
    if(i%7===0){
      cone(ring,0xffca58,X,.91,Z,.05,1.8,.07)
      block(ring,i===14?0x4797e3:0xf97788,X+.35,1.66,Z,.71,.54,.08)
    }
  }
  for(let i=0;i<5;i++){
    const angle=i*Math.PI*.4
    ball(0xffb54f,.67*Math.sin(angle),.018,.67*Math.cos(angle),.31,.012,.77,ring).rotation.y=angle
  }
  const hearts=n=>'♥'.repeat(n)+'♡'.repeat(5-n)
  function locked(){
    const a=state.arena
    return !!a&&(!a.start||clock()<a.start||a.winner!=null)
  }
  function arenaDraw(t){
    const a=state.arena,now=clock()
    outside.visible=sea.visible=boat.visible=drops.visible=poop.visible=bucket.visible=false
    plant.hidden=true
    for(const actor of [buddy,friend,...pals,...peerPals])actor.p.visible=actor.shadow.visible=false
    for(const dust of puffs)dust.visible=false
    for(const [actor,target,hurt,swing] of [[me,other,a.hurt,swingId],[other,me,a.otherHurt,peer?.swing]]){
      if(!actor.p.visible)continue
      const pos=actor.p.position
      if(peer&&(locked()||now-swing<370))actor.body.rotation.y=Math.atan2(target.p.position.x-pos.x,target.p.position.z-pos.z)
      if(hurt>now){
        const u=(hurt-now)/450
        pos.y=.48*Math.sin(Math.PI*u)
        actor.head.rotation.z=.23*Math.sin(u*10)
      }
    }
    const winner=a.winner
    const label=winner!=null?(winner===-1?'무승부':winner===slot?'🏆 승리!':'한 판 더?'):
      !a.start?(a.opponent==null?'친구 입장 대기':a.otherReady?'친구 준비 완료':'준비 중'):
      now<a.start?Math.ceil((a.start-now)/1000)+'초 후 시작':Math.max(0,90-Math.floor((now-a.start)/1000))+'초'
    statusBox.textContent='나 '+hearts(a.hp)+' · '+label+' · '+(a.opponent==null?'친구 대기':hearts(a.opponent)+' 친구')
    if(winner===slot){me.heart.visible=true;me.p.position.y=.31*Math.abs(Math.sin(t*.009))}
  }
  const mine=kit(buddy),theirs=kit(friend)
  function update(d){
    const v=d.expedition
    if(!v)return
    if(v.guide)guide=v.guide
    if(v.arrive>d.now&&v.arrive!==state.arrive)fromLand=state.land
    if(v.land!==state.land||v.arrive!==state.arrive&&v.arrive>d.now){
      x=24;z=0;goal=null;keys={};bench=false;enter(0);x=24;z=0
      buddyMotion.reset();friendMotion.reset()
    }
    if(v.arena){
      const a=v.arena
      if(!state.arena||a.start!==state.arena.start||Math.hypot(x-a.x,z-a.z)>.91){
        x=a.x;z=a.z;goal=null;keys={}
        me.p.position.set(x,0,z)
      }
      if(!state.arena){if(tool!==5)equip(4);gag=0;buddy.p.scale.y=.58;landingUntil=0}
    }else if(state.arena){
      x=v.exitPoint?.x??0;z=v.exitPoint?.z??2;goal=null;keys={}
      buddyMotion.reset();friendMotion.reset()
    }
    if(v.land!==1||state.land!==1||!v.hp||v.hp>state.hp)ghostHitUntil=0
    else if(v.hp<state.hp)ghostHitUntil=d.now+650
    state=v
    if(v.land>=2)dressIsland(v.land,v.seed||0)
    decor.forEach(([lamp,pot],i)=>{const item=i===slot?v.lamp:v.otherLamp;lamp.visible=item===1;pot.visible=item===2})
    trigger.textContent=v.arena?'⚔ 장비 · 나가기':v.catch?'🐟 물고기 정리':'⛵ 항해 수첩'
    if(guide&&(v.land||v.arrive>d.now))statusBox.textContent=v.arrive>d.now?'⛵ '+guide.names[v.land]+' 항해 중':statusBox.textContent.split(' · ').slice(0,3).join(' · ')+' · '+guide.names[v.land]+' · '+foe[v.land]+' ♥ '+v.hp
  }
  let heading=0,restTime=0,peerHeading=0,peerRest=0,peerLastX=0,peerLastZ=0
  function draw(t,dt,pose){
    oar.visible=ripple.visible=wake.visible=false
    crossingView=0
    ring.visible=!!state.arena
    captain.visible=!room&&!state.arena&&!sailing()
    if(captain.visible){
      const time=reduceRowMotion()?0:t*.001
      const breath=Math.sin(time*2.45)
      neck.position.y=.76+.016*breath
      neck.rotation.set(.032*breath,.19*Math.sin(time*1.13),.048*Math.sin(time*1.67))
      const lag=.036*Math.sin(time*2.45-.42)
      floppy[0].rotation.z=-.19-lag
      floppy[1].rotation.z=.19+lag
    }
    if(state.arena){arenaDraw(t);return}
    const n=state.land, seaTrip=sailing()
    if(n===1&&!seaTrip&&!reduceRowMotion()){
      valleyMist.forEach(([sprite,X,Z],i)=>sprite.position.set(X+Math.sin(t*.00038+i)*.82,.35+Math.sin(t*.00052+i)*.06,Z))
      fallRibbons.forEach((ribbon,i)=>{ribbon.material.opacity=.74+.16*Math.cos(t*.007+i*1.4)})
      fallFoam.forEach(({puff,x,z},i)=>{
        const phase=(t*.0012+i*.22)%1
        puff.position.set(x*(1+.35*phase),.09+Math.sin(phase*Math.PI)*.036,z+phase*.43)
        puff.scale.set(.12+.13*phase,.07,.12+.14*phase)
      })
      fallDrops.forEach((drop,i)=>{
        const phase=(t*.0021+i*.151)%1
        drop.position.y=.10+.34*Math.sin(phase*Math.PI)
        drop.position.z=1.12+phase*.62
      })
    }
    if(n===3)iceBell.update(t,reduceRowMotion())
    if(clock()-state.spark<1450){me.heart.visible=true;me.p.position.y+=.25*Math.abs(Math.sin(t*.014))}
    if(peer&&clock()-peer.spark<1450){other.heart.visible=true;other.p.position.y+=.25*Math.abs(Math.sin(t*.014))}
    // Follow the server's four-second crossing, including joins partway through.
    const tripLeft=seaTrip?state.arrive-clock():0
    const edge=Math.min(4000-tripLeft,tripLeft)
    const reduced=seaTrip&&reduceRowMotion()
    const aboard=seaTrip?(reduced?1:T.MathUtils.smoothstep(edge,0,460)):0
    const travel=seaTrip&&!reduced?T.MathUtils.smoothstep(edge,460,1650):0
    crossingView=seaTrip&&!reduced?T.MathUtils.smoothstep(edge,100,1150):0
    const shore=seaTrip?(reduced||travel===1||fromLand===n?-1:tripLeft>2000?fromLand:n):n
    if(!room&&shore>=0)IslandWater.time(ranges[shore],t,reduceRowMotion())
    if(!room)animateShore(shore,t*.001,reduceRowMotion())
    if(!room&&shore===4&&lavaVolcano)lavaVolcano.update(t,reduceRowMotion())
    if(!room&&shore===2){amazonTree?.update(t,reduceRowMotion());amazonWild?.update(t,reduceRowMotion())}
    if(!room&&shore===1){mistGrove?.update(t,reduceRowMotion());mistShrine?.update(t,reduceRowMotion())}
    if(!room&&shore===3)icePalace?.update(t,reduceRowMotion())
    if(!room&&shore===5)squirrelVillage?.update(t,reduceRowMotion())
    if(!room&&shore>=1)bossArenas[shore]?.update(t,reduceRowMotion())
    sea.visible=!room&&shore!==0
    if(sea.visible){
      // Mist and lava carry their own coloured surface. Keep the far sea below both swell envelopes.
      expeditionWater.position.y=shore===1||shore===4?-1.13:-.847
      IslandWater.time(sea,t,reduceRowMotion())
      if(shore>0)IslandWater.time(lands[shore],t,reduceRowMotion())
    }
    lands.forEach((g,i)=>g.visible=!room&&i===shore)
    plant.hidden=!!room||!!n||seaTrip
    boat.visible=!room
    // Keep the stern clear of the larger expedition islands, even when moored.
    const quay=shore>0?16.5+radii[shore]:25.3
    const boatX=reduced?24.2:T.MathUtils.lerp(quay,38,travel)
    horizon.visible=travel>.72
    if(horizon.visible){
      horizon.position.set(boatX,0,-5.25)
      for(const child of horizon.children)child.material.opacity=T.MathUtils.smoothstep(travel,.72,.98)
    }
    boat.position.set(boatX,-.56+(reduced?0:Math.sin(t*.003)*.042),3.02)
    pennant.rotation.x=reduceRowMotion()?0:Math.sin(t*.004)*.24
    boat.rotation.z=reduced?0:.023*Math.cos(t*.003)
    if(sea.visible)foam.forEach((o,i)=>{
      o.visible=!horizon.visible||o.position.z>horizon.position.z+.4
      o.position.x=49-((reduced?0:t*(seaTrip?.009:.00045))+i*7.23)%49
    })
    if(seaTrip){
      const hull=boat.position
      const lift=.65*4*aboard*(1-aboard)
      const seatY=(hull.y+.19)*aboard+lift
      const seatX=24+(hull.x-24)*aboard
      const seatZ=(hull.z-.29)*aboard
      me.p.position.set(seatX+(slot?.1:-1.12)*aboard,seatY,seatZ)
      me.body.rotation.y=slot?-.22:.42
      me.shadow.visible=false
      other.p.visible=other.p.visible&&state.sharedBoat===true
      if(other.p.visible){
        other.p.position.set(seatX+(slot?-1.12:.1)*aboard,seatY,seatZ)
        other.body.rotation.y=slot?.42:-.22
      }
      friend.p.visible=friend.shadow.visible=other.shadow.visible=false
      const phase=t*Math.PI/500
      // Change stroke direction across the turnaround, not on one rendered frame.
      const strokeDirection=1-2*T.MathUtils.smoothstep(tripLeft,1790,2210)
      const pull=reduced?0:strokeDirection*Math.sin(phase),dip=reduced?0:Math.cos(phase)
      oar.visible=aboard===1
      oar.position.set(1,.48,.47)
      oar.rotation.set(.3+.26*dip,.1+.56*pull,0,'YXZ')
      buddy.p.visible=true
      buddy.p.position.set(seatX+(1+.085*pull)*aboard,seatY+.045*dip*aboard,(hull.z+.42+.075*pull)*aboard)
      buddy.body.rotation.y=-.12
      if(oar.visible){
        buddy.arms[0].rotation.x=1.08+.52*pull
        buddy.arms[1].rotation.x=.94-.46*pull
      }
      buddy.p.rotation.y=.42*pull
      buddy.shadow.visible=false
      if(oar.visible&&!reduced){
        blade.localToWorld(tip.set(0,0,.265))
        ripple.visible=tip.y<-.85
        if(ripple.visible){
          ripple.position.set(tip.x,-.82,tip.z)
          ripple.scale.setScalar(.18+(-.85-tip.y)*1.55)
          ripple.material.opacity=Math.min(1,(-.85-tip.y)*12)
        }
        const wakeOpacity=Math.abs(strokeDirection)
        wake.visible=travel>.16&&wakeOpacity>.01
        wake.position.set(hull.x,0,hull.z)
        wake.scale.x=(strokeDirection<0?1:-1)*(1+.08*dip)
        for(const streak of wake.children)streak.material.opacity=wakeOpacity
      }
    }else if(ready){me.shadow.visible=true;buddy.p.rotation.y=0}
    if(n){
      const m=monsters[n],gem=treasures[n]
      m.visible=!!state.hp
      if(n===1)drawMistGhost(t)
      else if(n===2&&amazonBoss){m.position.y=0;amazonBoss.update(t,reduceRowMotion())}
      else if(n===3&&iceBoss){m.position.y=0;iceBoss.update(t,reduceRowMotion())}
      else if(n===4&&lavaBoss){m.position.y=0;lavaBoss.update(t,reduceRowMotion())}
      else if(n===5&&squirrelBoss){m.position.y=0;squirrelBoss.update(t,reduceRowMotion())}
      else m.position.y=Math.abs(Math.sin(t*.004))*.32
      for(const mob of state.mobs||[]){
        let o=extras[n].get(mob.kind)
        if(!o){o=addExtra(n,mob);extras[n].set(mob.kind,o)}
        o.visible=!!mob.hp
        if(o.userData.updateRoaming){
          o.userData.updateRoaming(t,reduceRowMotion(),mob.x,mob.z)
        }else if(o.userData.updateDrake){
          const still=reduceRowMotion(),rt=t*.00062+mob.x
          const ox=still?0:Math.sin(rt)*.95,oz=still?0:Math.sin(rt*2)*.55
          o.position.set(mob.x+ox,0,mob.z+oz)
          o.rotation.y=still?0:Math.atan2(Math.cos(rt)*.95,Math.cos(rt*2)*1.1)
          o.userData.updateDrake(t,still)
        }else{
          const flying=['wisp','bat','owl'].includes(mob.kind)
          o.position.set(mob.x,Math.abs(Math.sin(t*(flying?.006:.003)))*(flying?.55:.16),mob.z)
          o.rotation.y=flying?Math.sin(t*.002)*.45:.16
        }
      }
      gem.visible=!state.hp&&!(state.gear&1<<n);gem.rotation.y=t*.004;gem.position.y=1+.18*Math.sin(t*.005)
    }
    if(n&&state.hp){
      for(const [model,gear,stamp] of [[me,tool,state.strike],[other,peer?.tool,peer?.strike]]){
        if(gear>=4&&clock()-stamp<350){
          const pos=model.p.position
          model.body.rotation.y=Math.atan2(17-pos.x,-pos.z)
        }
      }
    }
    mine(state.worn,state.strike);theirs(peer?.worn,peer?.strike)
    drops.visible=rain&&!room&&!reduceRowMotion()
    if(drops.visible){
      drops.position.set(x,0,z)
      for(let i=0;i<shower.count;i++){
        streakMatrix.setPosition(i*5.31%18-9,8-(i*.73+t*.008)%8,i*3.07%16-8)
        shower.setMatrixAt(i,streakMatrix)
      }
      shower.instanceMatrix.needsUpdate=true
    }
    if(bench&&sitPose){sitPose(me,t);me.p.position.y+=.39}
    if(peer?.bench&&other.p.visible&&sitPose){sitPose(other,t);other.p.position.y+=.39}
    const mx=x-lastX,mz=z-lastZ
    trails(t)
    if(Math.hypot(mx,mz)>.002){
      const turn=Math.atan2(mx,mz)-heading
      heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*7))
      restTime=0
    }else restTime+=dt
    const elapsed=play?t-play:Infinity
    // PET-01: only the picked pets walk along (slot 0 = left, 1 = right behind me).
    const followers=party.filter(id=>id!=='boksl')
    // PET-02: my partner's picked pets follow them on my screen; standing close, all our pets play.
    const peerFollowers=(peer?.pets||[]).filter(id=>id!=='boksl'&&petIds.includes(id))
    const partnerAt={x:other.p.position.x,z:other.p.position.z}
    const petsTogether=crew&&ready&&!room&&!seaTrip&&other.p.visible&&typeof PetPlay!=='undefined'&&PetPlay.near({x,z},partnerAt)
    const ringMid=petsTogether?PetPlay.middle({x,z},partnerAt):null,ringSize=followers.length+peerFollowers.length
    const petRing=k=>petsTogether?PetPlay.spot(k,ringSize,reduceRowMotion()?0:t,ringMid):null
    pals.forEach((p,index)=>{
      const i=followers.indexOf(petIds[index])
      p.p.visible=p.shadow.visible=crew&&ready&&!room&&!seaTrip&&i>=0
      if(!p.p.visible)return
      const pos=p.p.position,side=i?1:-1
      const dance=Math.max(0,elapsed-i*270)
      const playing=elapsed>=i*270&&dance<3000
      const offset=trailOffset(i,reduceRowMotion()?0:t,Math.sin(heading),Math.cos(heading),T.MathUtils.smoothstep(restTime,.4,1.9))
      const spot=playing?null:petRing(i)
      const X=playing?buddy.p.position.x+side*(1.1+.29*Math.cos(dance*.011)):spot?spot.x:x+offset.x
      const Z=playing?buddy.p.position.z+.48*Math.sin(dance*.006):spot?spot.z:z+offset.z
      const dist=Math.hypot(X-pos.x,Z-pos.z)
      const pace=playing?6.2:dist>2.6?7.4:i?4.9:5.5
      const k=dist>6?1:dist<.085?0:Math.min(1,dt*pace/dist,1-Math.exp(-dt*(i?4:5)))
      const joy=dance>3000&&dance<5400
      const tx=pos.x+(X-pos.x)*k,tz=pos.z+(Z-pos.z)*k
      const point=n===1?mistTerrain.safeStep(pos.x,pos.z,walkable(tx,tz)?tx:x,walkable(tx,tz)?tz:z):n===0?HomeTerrain.safeStep(pos.x,pos.z,tx,tz):walkable(tx,tz)?{x:tx,z:tz}:{x,z}
      pose(p,point.x,point.z,joy)
      portraits[index](elapsed<i*270?Infinity:dance,t,dist,dt)
      if(spot&&!reduceRowMotion())p.p.position.y+=PetPlay.hop(i,t)
      if(playing||joy){
        const toPet=Math.atan2(buddy.p.position.x-pos.x,buddy.p.position.z-pos.z)
        p.body.rotation.y=toPet
        const u=dance%530/530
        p.p.position.y+=(playing?1.25:.64)*u*(1-u)
        if(playing)p.arms[i].rotation.z=side*(1.17+.75*Math.sin(dance*.012))
        if(joy)p.head.rotation.z+=side*.16
      }
    })
    {
      const ox=partnerAt.x-peerLastX,oz=partnerAt.z-peerLastZ
      if(Math.hypot(ox,oz)>.002&&Math.hypot(ox,oz)<3){const turn=Math.atan2(ox,oz)-peerHeading;peerHeading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*7));peerRest=0}else peerRest+=dt
      peerLastX=partnerAt.x;peerLastZ=partnerAt.z
    }
    peerPals.forEach((p,index)=>{
      const i=peerFollowers.indexOf(petIds[index])
      p.p.visible=p.shadow.visible=crew&&ready&&!room&&!seaTrip&&other.p.visible&&i>=0
      if(!p.p.visible)return
      const pos=p.p.position
      const offset=trailOffset(i,reduceRowMotion()?0:t,Math.sin(peerHeading),Math.cos(peerHeading),T.MathUtils.smoothstep(peerRest,.4,1.9))
      const spot=petRing(followers.length+i)
      const X=spot?spot.x:partnerAt.x+offset.x,Z=spot?spot.z:partnerAt.z+offset.z
      const dist=Math.hypot(X-pos.x,Z-pos.z)
      const k=dist>6?1:dist<.085?0:Math.min(1,dt*(dist>2.6?7.4:5)/dist,1-Math.exp(-dt*4.5))
      const tx=pos.x+(X-pos.x)*k,tz=pos.z+(Z-pos.z)*k
      const point=n===1?mistTerrain.safeStep(pos.x,pos.z,walkable(tx,tz)?tx:partnerAt.x,walkable(tx,tz)?tz:partnerAt.z):n===0?HomeTerrain.safeStep(pos.x,pos.z,tx,tz):walkable(tx,tz)?{x:tx,z:tz}:partnerAt
      pose(p,point.x,point.z,!!spot)
      peerPortraits[index](Infinity,t,dist,dt)
      if(spot&&!reduceRowMotion())p.p.position.y+=PetPlay.hop(followers.length+i,t)
    })
    if(elapsed<3000)buddy.p.children[0].rotation.z=.24*Math.sin(t*.018)
    if(elapsed>3000&&elapsed<5400){buddy.heart.visible=true;buddy.express(true,t,true)}
    const remaining=landingUntil-t
    bucket.visible=remaining>0&&!room&&!seaTrip
    if(bucket.visible){
      bucket.position.set(x-.82,.06,z+.63)
      hoop.rotation.x=1.57;hoop.position.y=net.position.y=.66+Math.sin(remaining/3320*Math.PI)*.72
      me.p.position.y+=.38*Math.abs(Math.sin(remaining/3320*Math.PI*2))
    }
    if(ready&&t<restUntil)me.p.visible=me.shadow.visible=false
    else if(ready)me.p.visible=true
    poop.visible=false
    partnerComic()
    const myRestStart=restUntil-COMIC_REST_MS,together=p=>p&&p.room===room
    listen('myRest','rest',restUntil&&myRestStart,t-myRestStart)
    listen('myGag','gag',gag,t-gag)
    listen('peerRest','rest',together(peer)&&peer.rest,clock()-peer?.rest)
    listen('peerGag','gag',together(peer)&&peer.gag,clock()-peer?.gag)
    if(gag){
      const age=t-gag
      if(age<1500)buddy.p.scale.y=.39
      else {buddy.p.scale.y=.58;poop.visible=true;poop.position.copy(buddy.p.position);poop.position.x-=.63;buddy.heart.visible=true}
      if(age>3800){gag=0;tell('복슬이가 뿌듯해해!')}
    }
  }
  const benchTarget=(a,b)=>Math.abs(a-4.36)<=1.6&&Math.abs(b-2.86)<=.67
  const benchReach=(a,b)=>Math.hypot(Math.max(0,Math.abs(a-4.36)-1.42),Math.max(0,Math.abs(b-2.86)-.49))<=1.05
  function prompt(){
    if(state.arena){
      const a=state.arena
      if(a.ready)return '친구 준비 대기'
      if(a.winner!=null)return '다시 준비'
      if(!a.start)return '결투 준비'
      if(locked())return '시작 대기'
      if(tool!==4&&tool!==5)return '검 들기'
      return a.cool>clock()?'잠깐!':tool===5?'새싹 찌르기':'별사탕 베기'
    }
    if(sailing())return '항해 중'
    if(performance.now()<restUntil)return '🚪 잠시만요…'
    if(room)return ''
    if(bench)return '벤치에서 일어나기'
    if(!state.land&&benchReach(x,z))return '벤치에 앉기'
    if(state.land&&([{x:17,z:0,hp:state.hp},...(state.mobs||[])].some(e=>e.hp&&near(e.x,e.z)<=(tool===5?4.2:tool===4?2.55:2.8))))return tool===5?'새싹 찌르기':tool===4?'별사탕 베기':'망치로 통!'
    if(state.land&&!state.hp&&near(17,0)<=2.8)return '장비 줍기'
    if(fishingSpot()&&state.catch)return '물고기 정리'
    if(fishingSpot()&&fishRhythm.reel)return fishPhase()==='pull'?'놓아 주기…':'당기기!'
    if(fishingSpot())return ['낚시하기','기다리는 중','지금 낚아!'][bite]
    if(dock())return '선장에게 말 걸기'
    if(state.land&&tool===5)return '새싹 찌르기'
    if(state.land)return '항해 수첩'
    return ''
  }
  function useAction(){
    const a=prompt()
    if(!a)return false
    if(state.arena){
      if(a==='다시 준비'||a==='결투 준비')send('readyArena')
      else if(a==='검 들기')equip(4)
      else if(!locked()&&state.arena.cool<=clock())send('duelHit')
      return true
    }
    if(a==='벤치에 앉기'){bench=true;goal=null;x=slot?4.65:3.35;z=3;wakeSync()}
    if(a==='벤치에서 일어나기'){bench=false;wakeSync()}
    if(['망치로 통!','별사탕 베기','새싹 찌르기'].includes(a))send('hit')
    if(a==='장비 줍기')send('loot')
    // Pressing during a tease or a pull is allowed on purpose: the server scares the fish or strains the line.
    if(a==='당기기!'||a==='놓아 주기…'||a==='기다리는 중'&&fishPhase()==='tease')send('fish')
    if(a==='낚시하기'||a==='지금 낚아!'){audio();equip(1);if(performance.now()>=landingUntil)send('fish')}
    if(a==='선장에게 말 걸기')open(true)
    if(a==='물고기 정리'||a==='항해 수첩')open()
    return true
  }
  return {draw,update,homeLocation,get upland(){return peaks[state.land]},get raining(){return rain},get crossingView(){return crossingView},get raftPosition(){return boat.position},petEquipment,petGag,playCompanions,toggleCompanions(){crew=!crew},setParty(ids){party=[...ids]},get party(){return [...party]},get companionsFollowing(){return crew},prompt,useAction,fishCue,benchTarget,sailing,locked,walkable,fishingSpot,inFishingWater,onPondBank,castPoint,get arena(){return !!state.arena},chime,audio,rest,get resting(){return performance.now()<restUntil},tremor(t,still){return state.land===4&&!room&&!sailing()&&lavaVolcano?lavaVolcano.tremor(t,still):{x:0,y:0,z:0}},get land(){return state.land},get seated(){return bench}}
}

// CHAR-01: the two followers are pets like 복슬이 — 곰돌이 (0) and 토끼 (1). They reuse actor() joints
// and never change a player's look. Original designs drawn with basic shapes (docs/CHARACTERS.md).
const petLooks=[
  {name:'bear-pet',fur:'#d9975a',muzzle:'#ffe3bd',inner:0xffc9a3,furHex:0xd9975a,coat:0x8fcbe9,blush:'#ff9a86',nose:'#3b2426'},
  {name:'rabbit-pet',fur:'#fff4ea',muzzle:'#ffffff',inner:0xffb3c4,furHex:0xfff4ea,coat:0xc9b6f2,blush:'#ffa3b5',nose:'#f2879a'},
  // PET-01 용용이: our own chubby mint baby dragon — round nub horns, round ears, plump cheeks,
  // pink blush, a plain cream belly and tiny wings. (No antler branches, single fang, whiskers or
  // striped belly: that combination is a real city mascot and this repo is public.)
  {name:'dragon-pet',kind:'dragon',fur:'#49cf86',muzzle:'#49cf86',inner:0xfff1c4,furHex:0x49cf86,coat:0x49cf86,blush:'#ff9ea0',nose:'#1d2621'}
]
const petIds=['bear','rabbit','dragon']
function petFace(look,mood){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=384
  const g=canvas.getContext('2d'),ink='#1d1e20'
  g.scale(1.5,1.5)
  g.fillStyle=look.fur;g.fillRect(0,0,256,256)
  g.lineCap=g.lineJoin='round';g.strokeStyle=ink
  function oval(x,y,w,h,color,angle=0){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,angle,0,2*Math.PI);g.fill()
  }
  function pen(path,width=6,fill){
    const curve=new Path2D(path)
    if(fill){g.fillStyle=fill;g.fill(curve)}
    g.lineWidth=width;g.stroke(curve)
  }
  const surprise=mood==='surprise',pout=mood==='pout',grin=mood==='grin',blink=mood==='blink'
  const rabbit=look.name==='rabbit-pet',dragon=look.kind==='dragon'
  // 곰돌이: a wide round muzzle. 토끼: a small muzzle with two front teeth. 용용이: seamless chubby mint-green face.
  if(!dragon)oval(128,166,rabbit?28:46,rabbit?22:33,look.muzzle)
  for(const side of [-1,1]){
    g.save();g.translate(128,0);g.scale(side,1)
    oval(70,162,15,9,look.blush)
    if(blink||grin)pen('M28 128 Q43 116 58 128',6.5)
    else if(surprise){oval(43,126,13,16,ink);oval(39,120,5,5,'white')}
    else if(dragon){
      // Big adorable vertical-oval glossy mascot eyes with upper-left sparkle.
      oval(41,126,12.5,16.5,ink)
      oval(37,119,4.8,5.4,'white')
    }
    else{oval(44,130,10,12,ink);oval(41,125,4,4,'white')}
    if(pout)pen('M26 105 L56 114',5)
    g.restore()
  }
  if(dragon){
    // Two tiny cute nostril dots close together between the eyes.
    oval(118,148,3.2,2.8,look.nose);oval(138,148,3.2,2.8,look.nose)
    if(surprise)oval(128,179,9,11,ink)
    else if(pout)pen('M102 182 Q128 170 154 182',5)
    else if(grin)pen('M100 167 Q128 198 156 167 Z',5,'#ff9aa8')
    else pen('M104 170 Q128 188 152 170',5.2)
  }else{
    oval(128,152,12,8,look.nose)
    if(surprise)oval(128,182,9,11,ink)
    else if(pout)pen('M116 184 Q128 176 140 184',5)
    else if(grin)pen('M110 172 Q128 196 146 172 Z',5,'#ff8fa0')
    else pen('M128 160 L128 170 M114 176 Q121 182 128 172 Q135 182 142 176',5)
    if(rabbit&&!surprise&&!grin)pen('M122 178 L122 188 L134 188 L134 178 M128 178 L128 188',3,'#ffffff')
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  return texture
}

function dressPet(p,index){
  const peak=(parent,c,x,y,z,top,h,bottom)=>{const o=cyl(c,x,y,z,top,h,bottom,9);parent.add(o);return o}
  const look=petLooks[index],rabbit=index===1,dragon=look.kind==='dragon'
  p.p.name=look.name
  p.p.scale.setScalar(.6);p.shadow.scale.multiplyScalar(.6)
  p.coat.material.color.set(look.coat)
  p.coat.material.roughness=.96
  p.fur.name='portrait'
  p.fur.material[1].color.set(look.furHex)
  const faces=['rest','blink','surprise','pout','grin'].map(m=>petFace(look,m))
  p.maps[0].dispose();p.maps[1].dispose()
  // actor.animate selects the first two maps on each blink.
  p.maps[0]=faces[0];p.maps[1]=faces[1];p.faceMat.map=faces[0]
  const dragonWings=[]
  let dragonTail=null
  for(let i=0;i<2;i++){
    const side=i?1:-1
    // The shared rig animates its floppy dog ears; hide them and grow this pet's own ears on the head.
    p.ears[i].children[0].visible=false
    p.arms[i].children[0].material.color.set(look.furHex)
    p.legs[i].children[0].material.color.set(look.furHex)
    if(dragon){
      // Chunky rounded pale-lime nub horns standing upright on top of the head.
      const horn=new T.Group();horn.name='dragon-horn';horn.position.set(.23*side,.66,-.02);p.head.add(horn)
      horn.rotation.set(-.05,0,-.12*side)
      peak(horn,0xdfeb94,0,.22,0,.115,.44,.125)
      ball(0xdfeb94,0,.44,0,.116,.11,.116,horn)
      // Rounded mint-green cat-like ears flanking the horns with deeper-mint inner hollows.
      const ear=new T.Group();ear.name='dragon-ear';ear.position.set(.54*side,.50,-.04);p.head.add(ear)
      ear.rotation.z=-.38*side
      ball(0x49cf86,0,.06,0,.22,.25,.14,ear)
      ball(0x34a86a,0,.05,.08,.12,.14,.06,ear)
      // Plump lower cheeks giving the signature cute dumpling-head mascot silhouette.
      const cheek=ball(0x49cf86,.44*side,-.17,.14,.38,.32,.34,p.head)
      cheek.name='dragon-cheek'
      // Cute compact rounded baby dragon wings on the back (flap happily when moving).
      const wing=new T.Group();wing.name='dragon-wing';wing.position.set(.30*side,.66,-.28);p.body.add(wing)
      const web1=ball(0x49cf86,.20*side,.06,-.06,.24,.17,.055,wing);web1.rotation.set(.14,-.28*side,.32*side)
      const web2=ball(0xdfeb94,.24*side,.02,-.08,.16,.11,.04,wing);web2.rotation.set(.14,-.28*side,.28*side)
      dragonWings.push({wing,side})
    }else if(rabbit){
      const ear=ball(look.furHex,.27*side,.86,-.05,.16,.46,.12,p.head)
      ear.name='rabbit-ear';ear.rotation.z=-.16*side
      ball(look.inner,0,.02,.6,.55,.78,.3,ear)
    }else{
      const ear=ball(look.furHex,.55*side,.55,-.02,.22,.21,.14,p.head)
      ear.name='bear-ear'
      ball(look.inner,0,0,.55,.6,.6,.4,ear)
    }
  }
  // A round tail: fluffy white for 토끼, small and fur-coloured for 곰돌이, articulated dragon tail for 용용이.
  if(dragon){
    // 3 soft rounded pale-lime dorsal nubs down the back.
    for(let k=0;k<3;k++){
      const sp=ball(0xdfeb94,0,.86-k*.21,-.42-k*.03,.085,.10,.11,p.body)
      sp.name='dragon-spike'
    }
    // A plain soft cream belly patch.
    const belly=ball(look.inner,0,.48,.40,.34,.36,.12,p.body);belly.name='dragon-belly'
    // Cute chubby wagging baby dragon tail with a soft pale-lime tip.
    dragonTail=new T.Group();dragonTail.name='pet-tail';dragonTail.position.set(0,.34,-.40);p.body.add(dragonTail)
    const seg1=ball(look.furHex,0,-.02,-.18,.18,.16,.24,dragonTail);seg1.rotation.x=-.14
    const seg2=ball(look.furHex,0,.04,-.40,.13,.12,.20,dragonTail);seg2.rotation.x=.22
    ball(0xdfeb94,0,.11,-.56,.09,.09,.10,dragonTail)
  }else ball(rabbit?0xffffff:look.furHex,0,.5,-.46,rabbit?.17:.12,rabbit?.17:.12,rabbit?.17:.12,p.body).name='pet-tail'
  let yaw=0
  return (age,t,distance,dt)=>{
    if(distance!==undefined){
      const resting=age>=5400&&distance<.32
      const target=resting?(rabbit?-.23:.23):p.body.rotation.y
      if(!resting)yaw=target
      else yaw+=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))*(1-Math.exp(-7*dt))
      p.body.rotation.y=yaw
    }
    if(dragon){
      const lively=age<5400||(distance!==undefined&&distance>.28)
      const flap=Math.sin(t*(lively?.014:.0055))*(lively?.48:.18)
      for(const {wing,side} of dragonWings){
        wing.rotation.y=side*(.25+flap)
        wing.rotation.z=side*(.12+flap*.35)
      }
      if(dragonTail)dragonTail.rotation.y=Math.sin(t*(lively?.011:.0048))*(lively?.34:.16)
    }
    const blink=(t+index*1207)%3900<110
    p.faceMat.map=faces[age<1100?2:age<3000?3:age<5400?4:blink?1:0]
  }
}

// #66 · Isolated miniature. No changes to player, inventory or voyage state.
function forestScene(T){
 const scene=new T.Scene(),mats=new Map()
 scene.background=new T.Color(0x7ed3cd)
 const sun=new T.DirectionalLight(0xffe6b8,2)
 sun.position.set(-4,8,5)
 scene.add(sun,new T.HemisphereLight(0xfffaee,0xe8bb99,1.7))
 const sphere=new T.SphereGeometry(1,16,12),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.95,1,1,20)
 function put(p,o,x,y,z,n=''){p.add(o);o.position.set(x,y,z);o.name=n;return o}
 const group=(p,x,y,z,n)=>put(p,new T.Group(),x,y,z,n)
 function shape(p,c,x,y,z,w,h,d,geo=sphere){
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}))
   const obj=put(p,new T.Mesh(geo,mats.get(c)),x,y,z)
   obj.scale.set(w,h,d);return obj
 }
 const egg=shape,plank=(...a)=>shape(...a,box),post=(...a)=>shape(...a,cyl)
 const wood=0x935333,honey=0xe6a456,cream=0xffefc4,green=0x508944
 const sin=Math.sin,cos=Math.cos,s=scene
 post(s,0xafe5d4,0,-.69,0,7.7,.08,6.3)
 post(s,0xcf8958,0,-.38,0,7,.66,5.5)
 post(s,0xa3c857,0,-.07,0,6.95,.22,5.46)
 for(let i=0;i<26;i++){
   const z=5.1-i*.32,a=i*.242
   egg(s,0xf0cc86,.54*sin(z),.039,z,1.12,.026,.48)
   egg(s,i%2?0x83ae44:0x94bd4b,6.53*cos(a),-.12,5.07*sin(a),.57,.19,.51)
 }
 for(let i=0;i<8;i++)plank(s,i%2?honey:0xcc8645,-.48,.094,4.78+i*.32,2.22,.14,.302)
 for(const k of [-1,1]){
   for(const z of [5,6.8])post(s,wood,-.48+k,0,z,.103,.82,.103)
   const x=k*3.3
   post(s,wood,x,2,-2,1,4.25,1)
   for(let j=0;j<8;j++){
     const a=j*Math.PI/4
     egg(s,j%2?0x78412b:0xaa6037,x+.9*cos(a),.24,-2+.9*sin(a),1.08,.42,.33).rotation.y=-a
     egg(s,[green,0x619e40,0x81b33c,0xadcb49][j%4],x+1.56*cos(a),5+.32*sin(a*3),-2.5+1.42*sin(a),1.46,1.19,1.31)
   }
   egg(s,0x89b644,x,5.96,-2.5,2.03,1.21,1.68)
   post(s,wood,x,1.98,-.92,1.68,.27,1.32)
   post(s,honey,x,2.14,-.92,1.69,.13,1.34)
   const hut=group(s,x,2.2,-.95,k>0?'shop':'home')
   post(hut,cream,0,.69,0,.99,1.38,.86)
   egg(hut,k>0?0xcd5530:0x298e83,0,1.4,0,1.29,.65,1.13)
   post(hut,wood,0,2,0,.11,.4,.11).rotation.z=-.32
   egg(hut,green,.24,2.1,0,.33,.115,.13).rotation.z=.36
   egg(hut,wood,0,.4,.82,.38,.62,.09)
   egg(hut,0xffd767,.19,.38,.912,.05,.05,.05)
   for(const j of [-1,1]){
     egg(hut,wood,j*.669,.72,.6,.223,.235,.1)
     egg(hut,0xffc44e,j*.669,.72,.645,.18,.184,.09)
   }
   if(k>0)for(let i=-3;i<=3;i++)plank(hut,i%2?cream:0xdf5937,i*.209,1,.97,.21,.09,.51).rotation.x=.37
 }
 const bridge=group(s,0,0,0,'bridge')
 for(let j=-8;j<=8;j++){
   const y=1.76+.44*(j/8)**2,x=j*.25
   plank(bridge,j%2?honey:0xc37c41,x,y,-.61,.24,.105,.83).rotation.z=.055*j
   for(const z of [-1,-.22]){
     if(j%4===0)post(bridge,wood,x,y+.25,z,.052,.69,.052)
     plank(bridge,0x794027,x,y+.51,z,.268,.052,.056).rotation.z=.055*j
   }
 }
 const ladder=group(s,-3.3,1.15,.64,'ladder')
 ladder.rotation.x=-.38
 for(const k of [-1,1])post(ladder,wood,k*.34,0,0,.068,2.46,.068)
 for(let i=-3;i<=3;i++)plank(ladder,honey,0,i*.31,0,.73,.095,.115)
 const farm=group(s,3.69,0,1.74,'farm')
 for(let i=0;i<12;i++){
   const x=(i%4-1.5)*.63,z=Math.floor(i/4)*.55-.6,h=1.13-.32*Math.floor(i/4)
   egg(farm,0x985338,x,.085,z,.39,.13,.33)
   post(farm,green,x,h/2,z,.034,h,.034)
   egg(farm,green,x+.098,h*.6,z,.158,.069,.074).rotation.z=.46
   if(i>=8)continue
   for(let j=0;j<9;j++)egg(farm,0xffbc16,x+.17*cos(j*.698),h+.17*sin(j*.698),z,.123,.067,.065).rotation.z=j*.698
   egg(farm,0x72361d,x,h,z+.048,.129,.129,.082)
 }
 for(let i=0;i<21;i++){
   const a=i*.31,x=5.73*cos(a),z=4.4*sin(a)
   if(Math.abs(x)<1.52||x>2&&z>0)continue
   egg(s,green,x,.23,z,.61,.42,.52)
   for(let j=-1;j<=1;j++)egg(s,j?cream:0xff9167,x+j*.26,.5,z+.29,.102,.1,.103)
 }

 function squirrel(i){
   const farmer=i>1,k=i%2?1:-1,fur=farmer?0xbd6936:i?0x302d3b:0xfff9ed
   const shirt=farmer?0xed9146:i?0xb5dc62:0x69c8ef
   const root=group(s,0,.065,0,farmer?'farmer'+(i-2):i?'coal':'snow')
   const torso=group(root,0,.42,0),head=group(torso,0,.48,0),tail=group(torso,k*.25,-.11,-.27)
   const feet=[],eyes=[],cheeks=[],paws=[]
   egg(root,0xb59857,0,.004,0,.47,.014,.32)
   egg(tail,fur,k*.18,.35,-.16,.35,.51,.315).rotation.z=-k*.38
   egg(tail,fur,k*.35,.73,-.13,.34,.31,.32)
   egg(tail,i===1?0x685766:cream,k*.41,.75,.09,.197,.19,.102)
   egg(torso,shirt,0,0,0,.375,.393,.332)
   egg(torso,cream,0,-.036,.236,.244,.26,.12)
   egg(head,fur,0,.02,0,.468,.398,.385)
   for(const side of [-1,1]){
     feet.push(egg(root,fur,side*.174,.108,.085,.148,.113,.176))
     egg(head,fur,side*.308,.318,0,.136,.184,.119)
     egg(head,0xf59987,side*.311,.337,.071,.078,.113,.062)
     cheeks.push(egg(head,fur,side*.278,-.086,.165,.221,.201,.193))
     egg(head,0xff998d,side*.304,-.089,.35,.079,.044,.023)
     const eye=group(head,side*.184,.045,.358)
     eyes.push(eye)
     egg(eye,0x231925,0,0,0,.054,.073,.032)
     egg(eye,0xffffff,-.013,.024,.027,.016,.017,.009)
     egg(head,cream,side*.061,-.089,.366,.087,.072,.053)
     paws.push(egg(torso,fur,side*.146,.017,.35,.089,.106,.098))
     egg(torso,wood,side*.103,.055,-.308,.04,.24,.04)
   }
   egg(head,0x472332,0,-.048,.421,.045,.034,.031)
   const nut=group(torso,0,.004,.394)
   egg(nut,0xb46128,0,0,0,.108,.14,.094)
   egg(nut,0x653721,0,.082,0,.123,.071,.111)
   post(nut,wood,.013,.163,0,.019,.074,.019).rotation.z=-.32
   if(farmer){
     post(head,honey,0,.361,0,.515,.065,.43)
     egg(head,0xffc862,0,.413,0,.32,.176,.292)
     plank(torso,0x3f8a80,0,-.066,.33,.39,.34,.042)
     root.position.set(3.68+k*1.07,.06,2.97)
     root.scale.setScalar(.84)
   }
   return t=>{
     const u=t-i*.28, step=sin(u*1.35),pace=farmer?0:Math.abs(cos(u*1.35))
     const beat=u*8.1,peek=Math.max(0,cos(u*1.35))**12
     if(!farmer){
       root.position.x=k*.65+.26*cos(u*1.35)
       root.position.z=2.14+.69*step
       root.rotation.y=Math.atan2(-.26*step,.69*cos(u*1.35))
     }
     feet.forEach((foot,j)=>{
       const sign=j?1:-1
       foot.position.z=.085+sign*.142*sin(beat)*pace
       foot.position.y=.108+.093*Math.max(0,sign*cos(beat))*pace
       eyes[j].scale.y=1-.94*Math.max(0,cos(2*u))**64
       cheeks[j].scale.x=.221+.033*(1-pace)
       paws[j].position.y=.017+(farmer?.13*sin(u*3):.39*peek)
     })
     torso.position.y=.42+.046*pace*cos(beat)**2+.013*sin(3*u)
     torso.rotation.x=farmer?.3+.28*sin(u*2):.075*pace
     tail.rotation.z=k*(.14*sin(3*u-.48)+.083*sin(beat-.4)*pace)
     head.rotation.z=.081*sin(u*2)+k*.17*peek
     nut.visible=farmer||peek<.42
   }
 }
 // A fivefold woodland footprint around the existing village, with a
 // southern inlet under the arrival pier and terraced banks to the north.
 const expansion=Math.sqrt(5)
 const meadow=group(s,0,0,0,'forest-outskirts')
 meadow.userData.areaScale=5
 post(meadow,0xc88b57,0,-.52,0,7*expansion,.55,5.5*expansion)
 post(meadow,0x84b956,0,-.25,0,7*expansion,.19,5.5*expansion)
 for(let k=0;k<28;k++){
   const a=k*2*Math.PI/28,x=11.6*cos(a),z=8.9*sin(a)
   if(z>3&&Math.abs(x)<3)continue
   const h=z<0?1.56+.7*sin(k*2.42):.48
   egg(meadow,0x96815a,x,-.27,z,2.82,h,2.19)
   egg(meadow,k%2?0x79aa42:0x96c253,x,-.13,z,2.85,h,2.25)
   if(z>4)continue
   post(meadow,wood,x,h+.42,z,.24,1.35,.24)
   egg(meadow,k%3?green:0xe6953a,x,h+1.62,z,1.25,1.47,1.11)
   egg(meadow,k%3?0xa7c746:0xffbe44,x-.21,h+2.27,z,1.03,1.05,.99)
 }
 for(let j=0;j<9;j++)egg(meadow,0x5cb3bd,-.45+.45*sin(j*.61),-.112,5.85+j*.75,1.45+j*.17,.042,1.11)
 const wheel=group(farm,1.81,1.35,-.54,'farm-wheel')
 post(farm,wood,1.81,.68,-.64,.079,1.38,.079)
 for(let j=0;j<6;j++){
   const vane=group(wheel,0,0,0)
   vane.rotation.z=j*Math.PI/3
   plank(vane,j%2?cream:0xd75235,.31,.072,0,.49,.144,.055)
 }
 egg(wheel,honey,0,0,.045,.136,.136,.077)
 const actors=[0,1,2,3].map(squirrel)
 return {scene,tick(t){wheel.rotation.z=-t*1.27;for(const move of actors)move(t)},dispose(){
   for(const geo of [sphere,box,cyl])geo.dispose()
   for(const mat of mats.values())mat.dispose()
 }}
}
function forestPreview(panel){
 const forest=forestScene(THREE),camera=new THREE.OrthographicCamera(-8,8,6,-6,.1,80)
 const renderer=new THREE.WebGLRenderer({antialias:true})
 renderer.setSize(900,720,false)
 const canvas=renderer.domElement
 canvas.style.cssText='display:block;width:100%;border-radius:18px;margin:10px 0'
 canvas.setAttribute('aria-label','나무집과 흔들다리, 해바라기밭과 숲 친구들')
 panel.replaceChildren()
 const title=document.createElement('h2')
 title.textContent='다람쥐 숲섬 · 미리보기'
 panel.append(title,canvas)
 let frame,paused=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let clock=0,last=performance.now()
 function draw(){
   forest.tick(clock)
   renderer.render(forest.scene,camera)
 }
 function view(x,y,z,width){
   camera.position.set(x+1.5,y+6,z+14)
   camera.lookAt(x,y,z)
   camera.zoom=16/width
   camera.top=6.4;camera.bottom=-6.4
   camera.updateProjectionMatrix()
   draw()
 }
 function control(label,fn){
   const b=document.createElement('button')
   b.textContent=label;b.onclick=fn;panel.append(b);return b
 }
 control('섬 전체',()=>view(0,1,0,34))
 control('숲 마을',()=>view(0,2.5,.45,16))
 control('두 친구',()=>view(0,.83,2.13,4.45))
 control('해바라기밭',()=>view(3.65,.74,2.2,4.85))
 control('나무 위 가게',()=>view(2.5,3,-.6,5.9))
 const pause=control(paused?'재생':'멈춤',()=>{
   paused=!paused;pause.textContent=paused?'재생':'멈춤'
   if(!paused){last=performance.now();loop(last)}else cancelAnimationFrame(frame)
 })
 control('닫기 ×',()=>panel.close())
 function loop(now){
   if(paused||!panel.open)return
   if(now-last>=32){clock+=Math.min(.08,(now-last)/1000);last=now;draw()}
   frame=requestAnimationFrame(loop)
 }
 panel.addEventListener('close',()=>{
   cancelAnimationFrame(frame);forest.dispose();renderer.dispose();renderer.forceContextLoss()
 },{once:true})
 panel.scrollTop=0
 view(0,2.5,.45,16)
 loop(last)
}
