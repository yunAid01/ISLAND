'use strict';
// SOUND-01: zero-asset procedural Web Audio footsteps (by ground surface), shore wave gain,
// and gentle interaction chimes. Safe when AudioContext is unavailable or muted.
const test = require('node:test');
const assert = require('node:assert/strict');
const IslandAudio = require('../../src/client/audio/island-audio.js');

test('바닥 종류 판정은 실내·모래·길·잔디를 구분한다', () => {
  assert.equal(IslandAudio.surfaceAt({ inRoom: true }), 'wood');
  assert.equal(IslandAudio.surfaceAt({ onSand: true }), 'sand');
  assert.equal(IslandAudio.surfaceAt({ onPath: true }), 'path');
  assert.equal(IslandAudio.surfaceAt({}), 'grass');
});

test('해변 파도 볼륨은 해안에 가까울수록 커지고 멀어지면 0이 된다', () => {
  const near = IslandAudio.shoreGain(1), mid = IslandAudio.shoreGain(8);
  assert.ok(near > mid && mid > 0);
  assert.equal(IslandAudio.shoreGain(25), 0);
});

test('오디오 엔진은 음소거 상태를 존중하고 AudioContext 없이도 안전하게 동작한다', () => {
  const headless = IslandAudio.createAudio({ AudioContext: null });
  assert.doesNotThrow(() => { headless.unlock(); headless.step('grass'); headless.pop('plant'); });
  let osc = 0, buf = 0;
  class FakeAudioContext {
    constructor() { this.currentTime = 1; this.sampleRate = 8000; this.destination = {}; }
    resume() {}
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
    createBiquadFilter() { return { frequency: { setValueAtTime() {} }, Q: { setValueAtTime() {} }, connect() {} }; }
    createBuffer(ch, len) { return { getChannelData() { return new Float32Array(len); } }; }
    createBufferSource() { buf++; return { connect() {}, start() {}, stop() {} }; }
    createOscillator() { osc++; return { frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
  }
  const audio = IslandAudio.createAudio({ AudioContext: FakeAudioContext });
  audio.unlock(); audio.step('sand'); audio.pop('harvest');
  assert.equal(buf, 1); assert.ok(osc >= 1);
  audio.setMuted(true); audio.step('grass'); audio.pop('ui');
  assert.equal(buf, 1, 'muted audio emits no new footsteps');
});
