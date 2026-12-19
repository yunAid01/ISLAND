'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {createCompanionRoam}=require('../../src/client/character/companion-roam.js');
const walkable=(x,z)=>Math.hypot(x,z)<10;
function step(roam,pos,player,t,dt=.05,canWalk=walkable){const p=roam.step(pos,player,t,dt,canWalk);return {x:p.x,z:p.z}}
test('쉬는 동료는 플레이어가 멀어져도 원래 위치 가까이 움직인다',()=>{
 const roam=createCompanionRoam(0),start={x:1,z:1};let pos=start,moved=false;
 for(let t=0;t<20000;t+=50){const next=step(roam,pos,{x:7,z:0},t);assert.ok(Math.hypot(next.x-start.x,next.z-start.z)<=2.31);assert.ok(Math.hypot(next.x-pos.x,next.z-pos.z)<=.061);moved||=Math.hypot(next.x-start.x,next.z-start.z)>.5;pos=next}
 assert.ok(moved);
});
test('물과 장애물 경계 안에서만 두 동료가 서로 다른 경로로 산책한다',()=>{
 const a=createCompanionRoam(0),b=createCompanionRoam(1),shore=(x,z)=>x<=0&&Math.abs(z)<5;let p={x:-.1,z:0},q={x:-.1,z:0},different=false,moved=false;
 for(let t=0;t<20000;t+=50){p=step(a,p,p,t,.05,shore);q=step(b,q,q,t,.05,shore);assert.ok(shore(p.x,p.z)&&shore(q.x,q.z));different||=Math.hypot(p.x-q.x,p.z-q.z)>.2;moved||=Math.hypot(p.x+.1,p.z)>.3;}
 assert.ok(different&&moved);
});
test('다시 따라오거나 섬이 바뀌어 초기화하면 새 장소에서 산책한다',()=>{
 const roam=createCompanionRoam(0);step(roam,{x:0,z:0},{x:0,z:0},0);roam.reset();
 const next=step(roam,{x:8,z:0},{x:8,z:0},5000);assert.ok(Math.hypot(next.x-8,next.z)<.1);
});
test('긴 프레임 지연과 경계 밖 초기 좌표에도 안전하다',()=>{
 const roam=createCompanionRoam(1),shore=(x,z)=>x<0&&Math.abs(z)<1;const p=step(roam,{x:1,z:0},{x:-.2,z:0},0,10,shore);assert.ok(shore(p.x,p.z));assert.ok(Math.hypot(p.x+.2,p.z)<=.121);
 const q=step(roam,p,{x:-.2,z:0},60000,10,shore);assert.ok(shore(q.x,q.z));assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<=.121);
});
test('좁은 공터에 쉬게 해도 안전한 짧은 산책을 찾으며 불가능하면 멈춘다',()=>{
 const roam=createCompanionRoam(0),tiny=(x,z)=>Math.hypot(x,z)<.75;
 const start={x:0,z:0};let pos=start,moved=false;
 for(let t=0;t<12000;t+=50){pos=step(roam,pos,start,t,.05,tiny);assert.ok(tiny(pos.x,pos.z));moved||=Math.hypot(pos.x,pos.z)>.25}
 assert.ok(moved);
 const confined=createCompanionRoam(1),pointOnly=(x,z)=>x===0&&z===0;
 assert.deepEqual(step(confined,start,start,0,.05,pointOnly),start);
});
