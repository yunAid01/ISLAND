'use strict';
// ART-02: tone mapping, outdoor fog, expanded trees cast shadows, and the sun shadow frustum
// follows the player across the expanded island.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScene } = require('../fixtures/scene.cjs');

test('ART-02: 톤매핑·안개·확장 섬 그림자 따라가기가 본섬에 적용된다', () => {
  const ctx = loadScene();
  const initial = vm.runInContext(`({toneMapping: r.toneMapping === T.ACESFilmicToneMapping, hasFog: !!s.fog,
    shadowRadius: sun.shadow.camera.right, cast: homeLandscape.trunkMesh.castShadow && homeLandscape.crownMesh.castShadow})`, ctx);
  assert.equal(initial.toneMapping, true);
  assert.equal(initial.hasFog, true);
  assert.ok(initial.shadowRadius >= 18);
  assert.equal(initial.cast, true);
  const moved = vm.runInContext(`(()=>{sun.shadow.needsUpdate=false;updateSunShadow(5,34)
    return {tx:sun.target.position.x,tz:sun.target.position.z,dirty:sun.shadow.needsUpdate}})()`, ctx);
  assert.ok(Math.abs(moved.tx - 5) <= 1 && Math.abs(moved.tz - 34) <= 1);
  assert.equal(moved.dirty, true);
});
