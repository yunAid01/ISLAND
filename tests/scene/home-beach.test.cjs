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

test('바깥 잔디는 안쪽 잔디와 같은 색, 같은 세모 무늬를 쓴다', () => {
  const ctx = loadScene();
  const r = vm.runInContext(`(()=>{
    const top=s.getObjectByName('home-expanded-ground').material[0]
    return {same:top.color.getHex()===lawn.material.color.getHex(),map:!!top.map}
  })()`, ctx);
  assert.equal(r.same, true);
  assert.equal(r.map, true);
});
