const test=require('node:test'),assert=require('node:assert/strict')
const {fresh,valid,trip,pulling,reelNeed}=require('../../src/server/domain/voyage.cjs')
const player=()=>({x:24,z:0,pet:{full:50},fish:0})
test('ships require dock and arrival, two players share combat but not equipment',()=>{
  const a=player(),b=player(),e={3:{hp:2}}
  a.x=0;trip(a,'sail3',1,e);assert.equal(a.voyage.land,0)
  for(const p of [a,b]){p.x=24;trip(p,'sail3',100,e);p.x=17;trip(p,'hit',110,e)}
  assert.equal(e[3].hp,2)
  trip(a,'hit',4200,e);trip(a,'hit',4210,e);assert.equal(e[3].hp,1)
  trip(b,'hit',4300,e);assert.equal(e[3].hp,0)
  trip(a,'loot',4400,e);trip(a,'wear3',4500,e)
  assert.equal(a.voyage.worn,8);assert.equal(b.voyage.gear,0)
  assert.match(trip(a,'loot',4600,e),/이미/)
  a.x=24;trip(a,'sail0',4700,e);assert.equal(a.voyage.land,0)
})
test('per island rarities, late hooks and single consumption',()=>{
  for(let i=0;i<5;i++)for(let rank=0;rank<3;rank++){
    const p={...player(),x:14,z:-8};p.voyage={...fresh(),land:i}
    const cast=()=>trip(p,'fish',100,[],()=>[.9,.1,.01][rank])
    cast();trip(p,'fish',p.bite+p.window,[]);assert.equal(p.voyage.catch,0)
    cast();const hooked=p.bite;trip(p,'fish',hooked,[])
    if(rank===2){
      assert.equal(p.voyage.catch,0);assert.ok(p.reel)
      for(let t=hooked+1;p.reel;t+=150)if(!pulling(p.reel,t))trip(p,'fish',t,[])
    }
    assert.equal(p.voyage.catch,1+3*i+rank)
    trip(p,'keep',9000,[]);trip(p,'keep',9001,[]);assert.equal(p.fish,1)
  }
})
test('bounded mailbox and save validation',()=>{
  const p=player()
  for(let i=0;i<12;i++)trip(p,'mail:'+i,i,[])
  assert.equal(p.voyage.letters.length,8)
  assert.ok(valid(p.voyage));assert.ok(!valid({...p.voyage,worn:8}))
  assert.ok(!valid({...p.voyage,land:5}))
})
test('candy sword is faster and sprout spear reaches further without extending loot range',()=>{
  const p={...player(),tool:4,voyage:{...fresh(),land:3},x:20.8},e={3:{hp:8}}
  trip(p,'hit',10,e);assert.equal(e[3].hp,8)
  p.tool=5;trip(p,'hit',20,e);assert.equal(e[3].hp,6)
  assert.equal(p.swing,20)
  p.tool=4;p.x=19;trip(p,'hit',430,e);assert.equal(e[3].hp,6)
  trip(p,'hit',710,e);trip(p,'hit',1110,e);assert.equal(e[3].hp,2)
  p.tool=5;p.x=21;trip(p,'hit',1510,e);assert.equal(e[3].hp,0)
  trip(p,'loot',1520,e);assert.equal(p.voyage.gear,0)
  p.voyage.land=0;e[0]={hp:8};trip(p,'hit',3000,e);assert.equal(e[0].hp,8)
})
test('rare and legendary fish tease the float before the real bite',()=>{
  for(const [rank,roll] of [[0,.9],[1,.1],[2,.01]]){
    const p={...player(),x:14,z:-8};p.voyage=fresh()
    let n=0;const random=()=>n++?.5:roll
    trip(p,'fish',100,[],random)
    assert.equal(p.teases.length,rank?rank+1:0)
    for(const [a,b] of p.teases){assert.ok(a>100&&a<b&&b<p.bite-400)}
    if(!rank)continue
    const [a]=p.teases[0]
    assert.match(trip(p,'fish',a+10,[]),/가짜 입질/)
    assert.equal(p.bite,0);assert.equal(p.voyage.catch,0);assert.equal(p.teases,null)
  }
})
test('a legendary fish is landed by reeling only while it rests',()=>{
  const p={...player(),x:14,z:-8};p.voyage=fresh()
  trip(p,'fish',100,[],()=>.01);const hooked=p.bite
  assert.match(trip(p,'fish',hooked,[],()=>.5),/전설의 손맛/)
  const [[pull]]=[p.reel.pulls]
  assert.equal(trip(p,'fish',hooked+60,[]),'','presses closer than 140 ms are ignored')
  for(let k=1;k<3;k++)assert.match(trip(p,'fish',pull[0]+k*150,[]),/당기고 있어/)
  assert.equal(p.reel.strain,2)
  const rest=p.reel.pulls[0][1]+10
  assert.match(trip(p,'fish',rest,[]),/영차! ■□/)
  assert.equal(p.reel.progress,1)
  const second=p.reel.pulls[1][0]+10
  assert.match(trip(p,'fish',second,[]),/달아났어/)
  assert.equal(p.reel,null);assert.equal(p.voyage.catch,0)
  trip(p,'fish',second+200,[],()=>.01);const again=p.bite
  trip(p,'fish',again,[],()=>.5)
  assert.match(trip(p,'fish',p.reel.until,[]),/도망/)
  assert.equal(p.reel,null)
  trip(p,'fish',p.bite+20000,[],()=>.01);trip(p,'fish',p.bite,[],()=>.5)
  p.x=0;trip(p,'',p.bite+300,[]);assert.equal(p.reel,null,'walking away releases the line')
  assert.equal(reelNeed,6)
})
