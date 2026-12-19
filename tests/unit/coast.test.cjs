'use strict';
// COAST-01: adventure islands get a wavy natural shoreline instead of a perfect circle.
const test = require('node:test');
const assert = require('node:assert/strict');
const Coast = require('../../src/shared/coast.js');

test('해안선은 원이 아니라 들쭉날쭉하고, 원래 반지름보다 안쪽으로 들어오지 않는다', () => {
  for (const land of [2, 3, 4, 5]) {
    const R = Coast.radii[land];
    const rs = Array.from({ length: 96 }, (_, i) => Coast.radius(land, i / 96 * Math.PI * 2));
    assert.ok(Math.min(...rs) >= R - 1e-9, 'never smaller than before');
    assert.ok(Math.max(...rs) - Math.min(...rs) > 1, 'wavy, not a circle');
    assert.ok(Math.max(...rs) <= R + 2.5, 'not too far out');
  }
  const a = Array.from({ length: 24 }, (_, i) => Coast.radius(2, i / 4)).join();
  const b = Array.from({ length: 24 }, (_, i) => Coast.radius(4, i / 4)).join();
  assert.notEqual(a, b, 'each island has its own shape');
});

test('선착장(동쪽)과 낚시 연못 뒤(북쪽)는 원래 해안 그대로다', () => {
  for (const land of [2, 3, 4, 5]) {
    assert.ok(Math.abs(Coast.radius(land, 0) - Coast.radii[land]) < 1e-9);
    assert.ok(Math.abs(Coast.radius(land, -Math.PI / 2) - Coast.radii[land]) < 1e-9);
  }
});

test('걸을 수 있는 곳은 해안선을 따르고 모래 끝 바다로는 못 간다', () => {
  const land = 4, R = Coast.radii[land];
  assert.equal(Coast.inside(land, 14 + R - .5, 0), true);
  assert.equal(Coast.inside(land, 14 + R + 3, 0), false);
  let theta = 0, best = 0;
  for (let i = 0; i < 96; i++) { const t = i / 96 * Math.PI * 2, r = Coast.radius(land, t); if (r > best) { best = r; theta = t; } }
  const d = R + (best - R) * .5;
  assert.equal(Coast.inside(land, 14 + Math.cos(theta) * d, Math.sin(theta) * d), true, 'a bulge is walkable');
});
