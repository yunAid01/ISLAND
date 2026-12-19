'use strict';
// ART-02: warm afternoon sun, night indigo palette, tone mapping, horizon fog and
// player-following shadow frustum (snapped to a grid so shadows never shimmer).
const test = require('node:test');
const assert = require('node:assert/strict');
const Atmosphere = require('../../src/client/scenery/atmosphere.js');

test('configureRenderer는 ACESFilmic 톤매핑과 노출값을 설정한다', () => {
  const T = { ACESFilmicToneMapping: 4, SRGBColorSpace: 'srgb' };
  const renderer = { toneMapping: 0, toneMappingExposure: 1, outputColorSpace: '' };
  Atmosphere.configureRenderer(T, renderer);
  assert.equal(renderer.toneMapping, 4);
  assert.ok(renderer.toneMappingExposure >= 0.95 && renderer.toneMappingExposure <= 1.15);
  assert.equal(renderer.outputColorSpace, 'srgb');
});

test('시간대별 팔레트는 낮·오후·밤 색감과 해 각도를 부드럽게 바꾼다', () => {
  const noon = Atmosphere.palette(12), afternoon = Atmosphere.palette(16), night = Atmosphere.palette(22);
  assert.ok(afternoon.sunOffset[1] < noon.sunOffset[1], 'afternoon sun is lower than noon');
  assert.ok(afternoon.sunIntensity > night.sunIntensity, 'night sun is dimmer than afternoon');
  assert.equal(noon.dusk, 0);
  assert.ok(night.dusk > 0.9, 'night has high dusk factor');
  assert.ok(night.emissiveIntensity > 1.0, 'windows and lamps glow at night');
  assert.notEqual(noon.fogColor, night.fogColor, 'night fog shifts to deep indigo');
});

test('그림자 영역은 플레이어를 따라가되 격자에 맞춰 흔들리지 않는다', () => {
  const makeVec = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; } });
  const sun = { position: makeVec(-8, 14, 6), target: { position: makeVec(), updateMatrixWorld() {} }, shadow: { needsUpdate: false } };
  const state = {}, offset = [-12, 11, 9];
  assert.equal(Atmosphere.followShadow(sun, 33.2, -23.1, offset, state, { step: 1 }), true);
  assert.deepEqual([sun.target.position.x, sun.target.position.z], [33, -23]);
  assert.deepEqual([sun.position.x, sun.position.y, sun.position.z], [21, 11, -14]);
  assert.equal(sun.shadow.needsUpdate, true);
  sun.shadow.needsUpdate = false;
  assert.equal(Atmosphere.followShadow(sun, 33.4, -22.7, offset, state, { step: 1 }), false);
  assert.equal(sun.shadow.needsUpdate, false);
  assert.equal(Atmosphere.followShadow(sun, 35.1, -23.0, offset, state, { step: 1 }), true);
  assert.equal(sun.target.position.x, 35);
});
