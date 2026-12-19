'use strict';
// WAVE-01: waves run up the beach and slide back — a see-through water sheet with a lacy foam edge
// on the sandy slope (CoastBeach.apron), driven by the same clock as the sea (IslandWater.time).
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const { apron, swash } = require('../../src/client/coast-beach.js');
const IslandWater = require('../../src/client/island-water.js');
const square = [[0, 0], [8, 0], [8, 8], [0, 8]];
const opts = { top: -.015, bottom: -1.2, width: 3.2, waterY: -.848 };

test('밀려오는 물막은 모래 비탈 위에 얹혀 물속에서 젖은 모래 위까지 이어진다', () => {
  const group = new T.Group();
  const slope = apron(T, group, square, opts), sheet = swash(T, group, square, opts);
  assert.equal(sheet.name, 'home-swash');
  const p = sheet.geometry.attributes.position, uv = sheet.geometry.attributes.uv;
  let lo = 9, hi = -9;
  for (let i = 0; i < p.count; i++) {
    lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i));
    assert.ok(uv.getX(i) >= 0 && uv.getX(i) <= 1, 'across 0 (sea) .. 1 (land)');
  }
  assert.ok(lo < opts.waterY, 'starts under the water line');
  assert.ok(hi > opts.waterY + .2 && hi < opts.top, 'reaches up onto the wet sand, not past the dry beach');
  // It sits just above the slope: at its landward edge it is higher than the sea-side edge.
  for (let i = 0; i < p.count; i++) if (uv.getX(i) === 1) assert.ok(p.getY(i) > lo);
  assert.ok(slope.userData.waterline > 0);
});

test('물막은 투명하고 바다와 같은 시계로 움직인다', () => {
  const group = new T.Group(), sheet = swash(T, group, square, opts);
  assert.ok(sheet.material.transparent && sheet.material.depthWrite === false);
  IslandWater.time(group, 12500, false);
  assert.equal(sheet.material.uniforms.uSeconds.value, 12.5);
  assert.equal(sheet.material.uniforms.uMotion.value, 1);
  IslandWater.time(group, 13000, true);
  assert.equal(sheet.material.uniforms.uMotion.value, 0, 'reduced motion holds the wave still');
});

test('항구처럼 빼라고 한 구간에는 물막도 없다', () => {
  const group = new T.Group();
  const all = swash(T, group, square, opts).geometry.attributes.position.count;
  const cut = swash(T, group, square, { ...opts, skip: (x, z) => x > 7 && z > 7 }).geometry.attributes.position.count;
  assert.ok(cut < all);
});
