'use strict';
// WIND-01: a breeze over the islands — gusts that come and go, tree crowns and grass that sway
// (in the shader, so it costs almost nothing), and petals and leaves drifting around me.
const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const Wind = require('../../src/client/scenery/wind.js');

test('바람 세기는 0.25~1 사이에서 오르내린다', () => {
  const g = Array.from({ length: 400 }, (_, i) => Wind.gust(i * 997));
  assert.ok(g.every(v => v >= .25 && v <= 1), Math.min(...g) + ' ' + Math.max(...g));
  assert.ok(Math.max(...g) - Math.min(...g) > .3, '세졌다 약해졌다 한다');
});

test('흔들기: 재질의 정점 셰이더에 바람이 들어가고, 시간·세기를 같이 쓴다', () => {
  const wind = Wind.create(T);
  const m = new T.MeshStandardMaterial();
  wind.sway(m, .12);
  const shader = { uniforms: {}, vertexShader: 'void main(){\n#include <begin_vertex>\n#include <project_vertex>\n}' };
  m.onBeforeCompile(shader);
  assert.equal(shader.uniforms.uWind, wind.uniform);
  assert.match(shader.vertexShader, /uWind\.x/);
  assert.match(shader.vertexShader, /instanceMatrix/);
  assert.doesNotMatch(shader.vertexShader, /#include <project_vertex>/);
  assert.match(m.customProgramCacheKey(), /wind/);
  wind.update(5000, false); assert.equal(wind.uniform.value.x, 5);
  assert.ok(wind.uniform.value.y > 0);
  wind.update(6000, true); assert.equal(wind.uniform.value.y, 0, '움직임 줄이기면 멈춘다');
});

test('날리는 꽃잎: 나를 둘러싼 상자 안에서 바람 쪽으로 흘러가고, 밖으로 나가면 반대편에서 다시 온다', () => {
  const wind = Wind.create(T), scene = new T.Group();
  const petals = wind.petals(scene, { count: 40, size: 20 });
  assert.equal(scene.children.length, 1);
  const m = new T.Matrix4(), p = new T.Vector3();
  const xs = () => Array.from({ length: 40 }, (_, i) => { petals.mesh.getMatrixAt(i, m); p.setFromMatrixPosition(m); return [p.x, p.y, p.z]; });
  petals.update(1000, .016, { x: 0, z: 0 });
  const a = xs();
  for (let k = 0; k < 60; k++) petals.update(1000 + k * 16, .016, { x: 0, z: 0 });
  const b = xs();
  const moves = b.map((q, i) => (q[0] - a[i][0]) * wind.dir.x + (q[2] - a[i][2]) * wind.dir.z).filter(d => Math.abs(d) < 5); // 반대편으로 넘어간 건 빼고
  const ahead = moves.filter(d => d > .05).length;
  assert.ok(ahead > moves.length * .8, '바람 방향으로 흘러간다 ' + ahead + '/' + moves.length);
  for (let k = 0; k < 4000; k++) petals.update(2000 + k * 16, .05, { x: 30, z: -10 });
  for (const [x, y, z] of xs()) assert.ok(Math.abs(x - 30) <= 10.01 && Math.abs(z + 10) <= 10.01 && y >= 0 && y <= 5, [x, y, z].join());
  petals.show(false); assert.equal(petals.mesh.visible, false);
});
