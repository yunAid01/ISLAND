'use strict'
const {west}=require('../../shared/home-terrain.js')
const MistTerrain=require('../../shared/mist-terrain.js')
const Coast=require('../../shared/coast.js')
const names = ['꾸익 섬','안개섬','아마존 강섬','얼음섬','용암섬','다람쥐 섬']
const species = ['은빛 멸치','분홍 복어','해달별 가오리','안개 송사리','달빛 해파리','구름고래','줄무늬 테트라','비취 아로와나','왕관 피라루쿠','눈꽃 빙어','오로라 연어','유리 일각고래','숯검정 망둥이','불꽃 도미','용암 비단잉어','도토리 붕어','단풍 송어','황금 도토리 메기']
// What an undiscovered fish looks like from the deck. Same order as species.
const shadows = ['햇빛에 반짝이는 작은 그림자','동글동글 부푼 분홍 그림자','별 모양으로 넓게 퍼지는 그림자',
 '안개 사이로 살랑이는 꼬리','희미하게 빛나는 둥근 갓','수면이 구름처럼 부풀어 올라',
 '무리 지어 반짝이는 줄무늬','초록빛으로 길게 뻗은 몸','왕관 같은 비늘의 커다란 그림자',
 '눈송이처럼 투명한 몸','물속에서 색이 바뀌는 비늘','얼음 아래로 길게 뻗은 뿔',
 '까만 돌 틈에서 톡 튀어나와','붉게 일렁이는 지느러미','수면 아래로 주황빛이 흘러','갈색 도토리처럼 통통한 그림자','단풍잎처럼 붉게 반짝이는 지느러미','황금 수염이 길게 일렁이는 그림자']
// Rarity follows the odds in trip(): 72% common, 24% rare, 4% legendary.
// The journal already groups fish by island, so the hint only says how often and what to look for.
const fishHints = shadows.map((look,i)=>['자주','가끔','아주 드물게'][i%3]+' 보여요 · '+look)
const weapons = ['나무망치','별빛 망치','덩굴 갑옷','빙하 투구','불꽃 망치','도토리 방패']
const fresh = () => ({land:0, arrive:0, gear:0, worn:0, book:0, tank:0, catch:0, letters:[], lamp:0})
function valid(v){
  if(!v || typeof v!=='object' || Object.keys(v).sort().join()!==Object.keys(fresh()).sort().join())return false
  const limits={land:5,arrive:Number.MAX_SAFE_INTEGER,gear:63,worn:63,book:262143,tank:262143,catch:18,lamp:2}
  return Object.entries(limits).every(([k,m])=>Number.isSafeInteger(v[k])&&v[k]>=0&&v[k]<=m)
    && !(v.worn & ~v.gear) && !(v.tank & ~v.book)
    && Array.isArray(v.letters)&&v.letters.length<=8&&v.letters.every(l=>typeof l==='string'&&l.length<=100)
}
const islandRadii=Coast.radii
// Keep the pond and grass dimensions in sync with addFishingDeck in src/client/voyage.js.
const inFishingWater=(x,z)=>((x-14)/2.65)**2+((z+11.35)/1.52)**2<1
const onPondBank=(x,z)=>((x-14)/(2.65*1.55))**2+((z+11.35)/(1.52*1.6))**2<1
const dockWalk=(land,x,z,seed=0)=>land===1?MistTerrain.walkable(x,z):!inFishingWater(x,z)&&(
  west[land]?.contains(x,z)||Coast.inside(land,x,z,seed)||onPondBank(x,z)||(x>=21&&x<=25.4&&Math.abs(z)<1.13)
)
const extra=[[1,'안개 솜뭉치','wisp',3,10,-6],[1,'등불 박쥐','bat',4,10,5],
 [2,'덩굴 새싹','sprout',4,9,-7],[2,'도토리 딱정벌레','beetle',5,8,6],
 [3,'빙하 여우','fox',5,11,-7],[3,'얼음 부엉이','owl',6,9,6],
 [4,'잿빛 도롱뇽','salamander',6,8,-6],[4,'용암 골렘','golem',8,10,7],
 [5,'장난꾸러기 다람쥐','squirrel',5,9,-6],[5,'솔방울 고슴도치','hedgehog',6,10,6]]
function extraEncounters(){
 return extra.map(([land,name,kind,max,x,z])=>({land,name,kind,hp:max,max,x,z}))
}
// Rare and legendary fish tease the float before the real bite. Pressing on a tease scares them.
function teases(rank,from,bite,random){
  const out=[]
  for(let left=rank+Math.floor(random()*2),t=from+700;left>0;left--){
    t+=350+random()*500
    const end=t+260+random()*140
    if(end>bite-450)break
    out.push([Math.round(t),Math.round(end)]);t=end
  }
  return out
}
// A legendary fish fights back. Reel while it rests, ease off while it pulls.
const reelNeed=6,reelStrain=3,reelMs=14000
function fight(now,random){
  const pulls=[]
  for(let t=now+650+random()*500;t<now+reelMs;){
    const end=t+550+random()*400
    pulls.push([Math.round(t),Math.round(end)])
    t=end+650+random()*550
  }
  return {until:now+reelMs,pulls,need:reelNeed,progress:0,strain:0,last:now}
}
const pulling=(reel,now)=>reel.pulls.some(([s,e])=>now>=s&&now<e)
function land(u,v,now){
  u.caught=now;u.reel=null;v.book|=1<<u.hook;v.catch=u.hook+1
  return ['일반','희귀','전설'][u.hook%3]+' · '+species[u.hook]+'! 항해 수첩을 열어 봐'
}
const tired='전설의 물고기가 지쳐서 줄을 풀고 도망갔어'
function reelIn(u,v,now){
  const r=u.reel
  if(now>=r.until){u.reel=null;return tired}
  if(now-r.last<140)return ''
  r.last=now
  if(pulling(r,now)){
    if(++r.strain>=reelStrain){u.reel=null;return '줄이 끊어졌어… 전설의 물고기가 달아났어'}
    return '물고기가 당기고 있어! 잠깐 놓아 줘 '+'‼'.repeat(r.strain)
  }
  if(++r.progress>=r.need)return land(u,v,now)
  return '영차! '+'■'.repeat(r.progress)+'□'.repeat(r.need-r.progress)
}
function trip(u,a,now,encounters,random=Math.random){
  const v=u.voyage??=fresh(), n=v.land
  const dock=!u.room&&Math.hypot(u.x-24,u.z)<2.6
  const fishing=!u.room&&!inFishingWater(u.x,u.z)&&Math.hypot(u.x-14,u.z+8)<2.15
  if(a?.startsWith('mail:')){
    const line=a.slice(5).trim().slice(0,100)
    if(line){v.letters=[...v.letters.slice(-7),line];return '편지를 보냈어 ✉'}
  }
  if(v.arrive>now)return ''
  if(/^sail[0-5]$/.test(a)&&dock&&!u.sitting){
    const dest=Number(a[4])
    if(dest===n||n&&dest)return '본섬에서 갈아타자!'
    v.land=dest;v.arrive=now+4000;u.bite=0;u.bench=false
    return names[dest]+' 출항!'
  }
  if(a==='lamp'&&!n&&!u.room&&Math.hypot(u.x-(u.slot?3:-3),u.z+3.5)<2){
    v.lamp=(v.lamp+1)%3;return ['소품 정리','별빛 가로등','꽃 화분'][v.lamp]
  }
  if(/^wear[1-5]$/.test(a)){
    const i=+a[4],bit=1<<i
    if(v.gear&bit){
      v.worn^=bit
      if(i===1||i===4)v.worn&=~(1<<(5-i))
      return weapons[i]+(v.worn&bit?' 장착!':' 해제')
    }
  }
  if(v.catch&&['keep','eat','tank'].includes(a)){
    const bit=1<<(v.catch-1)
    if(a==='tank'&&v.tank&bit)return '이미 키우는 친구야'
    if(a==='tank')v.tank|=bit
    if(a==='eat')u.pet.full=Math.min(100,u.pet.full+30)
    if(a==='keep')u.fish=Math.min(u.fish+1,999) // the bag's fish stack (shared/items.js)
    v.catch=0
    return {tank:'수조에 쏙!',eat:'복슬이가 맛있게 먹었어!',keep:'가방에 넣었어!'}[a]
  }
  if(!fishing){u.bite=0;u.teases=null;u.reel=null}
  if(a==='fish'&&fishing){
    if(v.catch)return '항해 수첩에서 잡은 물고기를 먼저 정리해 줘'
    if(u.reel)return reelIn(u,v,now)
    if(!u.bite){
      const roll=random(),rank=roll<.04?2:roll<.28?1:0
      u.hook=n*3+rank;u.window=[3200,1900,1100][rank]
      u.bite=now+1500+rank*1300+random()*1200
      u.teases=rank?teases(rank,now,u.bite,random):[]
      return '찌가 움직이면 다시 눌러!'
    }
    const elapsed=now-u.bite,teased=u.teases?.some(([s,e])=>now>=s&&now<e+200)
    u.bite=0;u.teases=null
    if(elapsed<0)return teased?'앗, 가짜 입질이었어! 물고기가 놀랐어':'너무 빨랐어!'
    if(elapsed>=u.window)return '물고기가 도망갔어'
    if(u.hook%3===2){u.reel=fight(now,random);return '전설의 손맛! 쉴 때 당기고, 당길 땐 놓아 줘'}
    return land(u,v,now)
  }
  if(u.bite&&now>=u.bite+u.window){u.bite=0;u.teases=null;return '물고기가 도망갔어'}
  if(u.reel&&now>=u.reel.until){u.reel=null;return tired}
  const sword=u.tool===4,spear=u.tool===5
  const reach=a==='hit'?(spear?4.2:sword?2.55:2.8):2.8
  if(!n||u.room)return ''
  const boss=encounters[n]
  const d=e=>Math.hypot(u.x-(e.x??17),u.z-(e.z??0))
  const enemy=a==='hit'
    ?[boss,...(encounters.extra||[]).filter(e=>e.land===n)].filter(e=>e?.hp&&d(e)<=reach).sort((x,y)=>d(x)-d(y))[0]
    :boss
  if(!enemy||d(enemy)>reach){
    // A spear swing still plays and synchronizes on a miss; only a target in reach takes damage.
    if(a==='hit'&&spear&&now>=(u.cool||0)){
      u.cool=now+680;u.swing=now
      return '새싹 창 · 사거리 밖'
    }
    return ''
  }
  if(a==='hit'&&enemy.hp>0&&now>=(u.cool||0)){
    u.cool=now+(sword?390:spear?680:550);u.strike=now
    if(sword||spear)u.swing=now
    enemy.hp=Math.max(0,enemy.hp-(sword||spear?2:v.worn&16?3:v.worn&2?2:1))
    if(!enemy.hp){enemy.respawn=now+18000;return enemy===boss?'승리! 반짝이는 장비를 주워 봐':enemy.name+' 제압!'}
    return '통! 남은 체력 '+enemy.hp
  }
  if(a==='loot'&&!enemy.hp){
    if(v.gear&(1<<n))return '이미 가진 장비야'
    v.gear|=1<<n
    return weapons[n]+' 획득! 수첩에서 장착해 줘'
  }
  return ''
}
module.exports={pulling,reelNeed,fresh,valid,trip,names,species,fishHints,weapons,islandRadii,dockWalk,extraEncounters}
