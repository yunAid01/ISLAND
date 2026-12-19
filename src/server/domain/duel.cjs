'use strict'
// A match exists only while both player objects share this in-memory round.
function reset(u){
  const r=u.ring
  if(!r)return
  r.ready=false;r.match=null;r.hp=5;r.cool=0;r.hurt=0
  u.x=u.slot?3:-3;u.z=0
}
function duel(u,other,a,now){
  const v=u.voyage
  if(!u.ring){
    if(a!=='arena'||v.land||v.arrive>now||u.room||u.sitting||u.bench)return
    u.ring={home:{x:u.x,z:u.z}}
    reset(u);u.bite=0
  }
  const r=u.ring,b=other?.ring
  if(a==='exitArena'){
    Object.assign(u,r.home)
    delete u.ring
    if(b)reset(other)
    return
  }
  if(r.match&&(!b||b.match!==r.match||now-other.time>6000)){
    reset(u);if(b)reset(other)
  }
  if(a==='readyArena'&&(!r.match||r.match.winner!=null)){
    r.ready=true
    if(b?.ready&&now-other.time<6000){
      reset(u);reset(other)
      r.match=b.match={start:now+3000,winner:null}
    }
  }
  const m=r.match
  if(m&&m.winner==null&&now>=m.start+90000)m.winner=r.hp===b.hp?-1:r.hp>b.hp?u.slot:other.slot
  const live=m&&m.winner==null&&now>=m.start
  if(live&&a==='duelHit'&&[4,5].includes(u.tool)&&now>=r.cool){
    const spear=u.tool===5
    u.swing=now;r.cool=now+(spear?820:475)
    if(Math.hypot(u.x-other.x,u.z-other.z)<=(spear?3.65:2.35)&&now>=b.hurt){
      b.hp--;b.hurt=now+450
      if(!b.hp)m.winner=u.slot
    }
  }
  return {x:u.x,z:u.z,hp:r.hp,opponent:b?.hp,ready:r.ready,otherReady:b?.ready,
    start:m?.start,winner:m?.winner,hurt:r.hurt,otherHurt:b?.hurt,cool:r.cool}
}
module.exports={duel}
