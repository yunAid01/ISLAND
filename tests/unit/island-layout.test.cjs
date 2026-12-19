'use strict';
// MAP-02: each trip to an adventure island rolls a new layout seed — a new coastline and new
// scenery — while landmarks, the dock, the pond and the boss stay where the game needs them.
const test = require('node:test');
const assert = require('node:assert/strict');
const Coast = require('../../src/shared/coast.js');
const Layout = require('../../src/shared/island-layout.js');

const ring = (land, seed) => Array.from({ length: 48 }, (_, i) => Coast.radius(land, i / 48 * Math.PI * 2, seed).toFixed(3)).join();

test('씨앗이 바뀌면 해안선도 바뀌고, 같은 씨앗이면 늘 같다', () => {
  for (const land of [2, 3, 4, 5]) {
    assert.equal(ring(land, 7), ring(land, 7));
    assert.notEqual(ring(land, 7), ring(land, 8), 'new seed, new coast');
    assert.equal(ring(land, 0), ring(land), 'seed 0 = the original coast');
    for (const seed of [1, 99, 123456]) for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2, r = Coast.radius(land, a, seed), R = Coast.radii[land];
      assert.ok(r >= R - 1e-9 && r <= R + 2.4 + 1e-9);
    }
    assert.ok(Math.abs(Coast.radius(land, 0, 5) - Coast.radii[land]) < 1e-9, 'dock stays');
    assert.ok(Math.abs(Coast.radius(land, -Math.PI / 2, 5) - Coast.radii[land]) < 1e-9, 'pond stays');
  }
});

test('배치는 씨앗마다 다르고, 섬 안·예약 자리 밖에만 놓인다', () => {
  for (const land of [2, 3, 4, 5]) {
    const reserved = (x, z) => Math.hypot(x - 12, z - 3) < 2.5;
    const a = Layout.scatter(land, 11, { reserved }), b = Layout.scatter(land, 12, { reserved });
    assert.ok(a.length >= 20, 'plenty of scenery');
    assert.deepEqual(a, Layout.scatter(land, 11, { reserved }), 'deterministic');
    assert.notDeepEqual(a.map(p => p.x), b.map(p => p.x), 'different seed, different layout');
    for (const p of a) {
      assert.ok(Coast.inside(land, p.x, p.z, 11), 'on land');
      assert.ok(!reserved(p.x, p.z), 'off reserved spots');
      assert.ok(!Layout.keepClear(p.x, p.z), 'off the dock lane, pond and boss ring');
      assert.ok(Layout.kinds[land].includes(p.kind), land + ' kind ' + p.kind);
    }
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++)
      assert.ok(Math.hypot(a[i].x - a[j].x, a[i].z - a[j].z) >= .9, 'pieces do not overlap');
  }
});

test('각 섬은 자기 풍경 종류를 쓴다', () => {
  assert.notDeepEqual(Layout.kinds[2], Layout.kinds[4]);
  assert.ok(Layout.kinds[3].length >= 3 && Layout.kinds[5].length >= 3);
  assert.equal(Layout.newSeed(() => 0.5) > 0, true);
});
