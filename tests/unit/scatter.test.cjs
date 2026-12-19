'use strict';
// Reusable placement for scenery details (grass, flowers, pebbles) on any island.
const test = require('node:test');
const assert = require('node:assert/strict');
const { scatterPlan, insidePolygon } = require('../../src/client/scenery/scatter.js');

const square = [[0, 0], [10, 0], [10, 10], [0, 10]];
const plan = seed => scatterPlan({ seed, count: 120, bounds: [0, 0, 10, 10], minGap: .5, accept: (x, z) => insidePolygon(square, x, z) && x < 7 });

test('같은 씨앗이면 같은 자리, 다른 씨앗이면 다른 자리 (두 화면이 같은 풍경을 본다)', () => {
  assert.deepEqual(plan(7), plan(7));
  assert.notDeepEqual(plan(7), plan(8));
});

test('받아들인 자리에만, 범위 안에, 서로 최소 간격을 두고 놓는다', () => {
  const items = plan(3);
  assert.ok(items.length > 60, 'fills most of the allowed area: ' + items.length);
  for (const p of items) {
    assert.ok(p.x >= 0 && p.x <= 7 && p.z >= 0 && p.z <= 10);
    assert.ok(p.k >= 0 && p.k < 1, 'k is a stable 0..1 roll for choosing a variant');
  }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++)
    assert.ok(Math.hypot(items[i].x - items[j].x, items[i].z - items[j].z) >= .5);
});

test('놓을 곳이 거의 없어도 멈춘다', () => {
  const items = scatterPlan({ seed: 1, count: 500, bounds: [0, 0, 10, 10], minGap: .1, accept: () => false });
  assert.deepEqual(items, []);
});

test('다각형 안쪽 판정', () => {
  assert.equal(insidePolygon(square, 5, 5), true);
  assert.equal(insidePolygon(square, 11, 5), false);
});

test('clusterChance를 주면 최소 간격과 허용 영역을 지키며 자연스럽게 무리 지어 배치된다', () => {
  const opts = { seed: 11, count: 100, bounds: [0, 0, 20, 20], minGap: .5 };
  const clustered = scatterPlan({ ...opts, clusterChance: .5, clusterSpread: .8 }), uniform = scatterPlan(opts);
  assert.ok(clustered.length >= 60);
  const avgNearest = pts => pts.reduce((sum, a, i) => {
    let best = Infinity;
    for (let j = 0; j < pts.length; j++) if (i !== j) best = Math.min(best, Math.hypot(a.x - pts[j].x, a.z - pts[j].z));
    return sum + best;
  }, 0) / pts.length;
  assert.ok(avgNearest(clustered) < avgNearest(uniform));
  for (let i = 0; i < clustered.length; i++) for (let j = i + 1; j < clustered.length; j++)
    assert.ok(Math.hypot(clustered[i].x - clustered[j].x, clustered[i].z - clustered[j].z) >= .5 - 1e-6);
});
