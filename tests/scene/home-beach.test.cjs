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
