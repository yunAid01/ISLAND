'use strict';
// HOME-DETAIL: the expanded lawn beyond the old village gets grass tufts, small flowers and pebbles,
// only where players can walk and never on the ramps or the sandy east promenade.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScene } = require('../fixtures/scene.cjs');

test('확장된 풀밭에 풀·꽃·돌이 걸을 수 있는 곳에만 흩어져 있다', () => {
  const ctx = loadScene();
  const items = vm.runInContext('homeScatter', ctx);
  assert.ok(items.length >= 500, 'details across the expansion: ' + items.length);
  const bad = vm.runInContext(`homeScatter.filter(p=>!HomeTerrain.walkable(p.x,p.z)||Math.hypot(p.x,p.z)<22.8||onHomeRamp(p.x,p.z)).length`, ctx);
  assert.equal(bad, 0, 'nothing on water, ramps or inside the old village');
  for (const region of ['west', 'north', 'south', 'east']) {
    const n = vm.runInContext(`homeScatter.filter(p=>${{ west: 'p.x<-24', north: 'p.z<-24', south: 'p.z>24', east: 'p.x>24' }[region]}).length`, ctx);
    assert.ok(n > 20, region + ' side is not left bare: ' + n);
  }
});

test('디테일을 더해도 그리기 호출(배치 수)은 늘지 않는다', () => {
  const ctx = loadScene();
  const batches = vm.runInContext(`(()=>{let n=0;s.traverse(o=>{if(o.isInstancedMesh&&/^garden-/.test(o.name))n++});return n})()`, ctx);
  assert.ok(batches <= 3, 'garden batches: ' + batches);
});
