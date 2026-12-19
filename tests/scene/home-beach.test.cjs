'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScene } = require('../fixtures/scene.cjs');

test('본섬 바깥 해안에 모래 띠와 모래 비탈이 있고 항구는 비워 둔다', () => {
  const ctx = loadScene();
  const r = vm.runInContext(`(()=>{
    const band=s.getObjectByName('home-sand-band'),slope=s.getObjectByName('home-beach-apron')
    const p=band.geometry.attributes.position;let inHarbor=0
    for(let i=0;i<p.count;i++)if(harborInlet(p.getX(i),p.getZ(i)))inHarbor++
    return {band:!!band,slope:!!slope,inHarbor,walk:HomeTerrain.walkable(0,46)}
  })()`, ctx);
  assert.equal(r.band, true); assert.equal(r.slope, true);
  assert.equal(r.inHarbor, 0, '항구 안쪽에는 모래가 없다');
  assert.equal(r.walk, true, '모래 띠는 원래 걷던 땅 위에 깔린다');
});

test('바깥 잔디 윗면에 풀 질감이 입혀진다', () => {
  const ctx = loadScene();
  const r = vm.runInContext(`(()=>{
    const top=s.getObjectByName('home-expanded-ground').material[0]
    return {map:!!top.map}
  })()`, ctx);
  assert.equal(r.map, true);
});

test('풀포기·돌은 모래사장 위에 뿌리지 않는다', () => {
  const ctx = loadScene();
  const onSand = vm.runInContext(`(()=>{
    const inland=CoastBeach.offsetRing(HomeTerrain.coast,-2.6)
    return homeScatter.filter(p=>!Scatter.insidePolygon(inland,p.x,p.z)&&!harborInlet(p.x,p.z)).length
  })()`, ctx);
  assert.equal(onSand, 0);
});

test('언덕과 언덕 바닥 메쉬는 모래사장을 덮지 않는다', () => {
  const ctx = loadScene();
  const r = vm.runInContext(`(()=>{
    const inland=CoastBeach.offsetRing(HomeTerrain.coast,-2.6)
    const hillsOnSand=HomeTerrain.hills.filter(k=>{for(let a=0;a<6.28;a+=.1)if(!Scatter.insidePolygon(inland,k.x+k.r*Math.cos(a),k.z+k.r*Math.sin(a)))return true;return false}).map(k=>k.id)
    const relief=s.getObjectByName('home-ground-relief'),p=relief.geometry.attributes.position,idx=relief.geometry.index.array
    let onSand=0
    for(let i=0;i<idx.length;i+=3){
      let x=0,z=0;for(let j=0;j<3;j++){x+=p.getX(idx[i+j])/3;z+=p.getZ(idx[i+j])/3}
      if(!Scatter.insidePolygon(inland,x,z))onSand++
    }
    return {hillsOnSand,onSand}
  })()`, ctx);
  assert.equal(JSON.stringify(r.hillsOnSand), '[]');
  assert.equal(r.onSand, 0);
});

test('WAVE-01: 본섬 해변에 밀려오는 물막이 있고 바다 시계로 움직인다', () => {
  const ctx = require('../fixtures/scene.cjs').loadScene();
  const vm = require('node:vm');
  assert.equal(vm.runInContext(`s.getObjectByName('home-swash')?.parent===homeWater`, ctx), true);
  vm.runInContext(`IslandWater.time(homeWater,4000,false)`, ctx);
  assert.equal(vm.runInContext(`s.getObjectByName('home-swash').material.uniforms.uSeconds.value`, ctx), 4);
});
