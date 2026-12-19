'use strict';
// MUSIC-01: each island has its own background tune, played live with Web Audio (no sound files).
const test = require('node:test');
const assert = require('node:assert/strict');
const Music = require('../../src/client/audio/island-music.js');

test('섬마다 다른 브금 테마가 있다 (본섬·5개 섬·항해)', () => {
  for (const key of ['home', 'mist', 'jungle', 'ice', 'lava', 'squirrel', 'sea']) {
    const t = Music.themes[key];
    assert.ok(t, key);
    assert.ok(t.name && t.tempo >= 60 && t.tempo <= 160, key + ' tempo');
    assert.equal(t.melody.length % 16, 0, key + ' melody fills whole bars');
  }
  const tempos = new Set(Object.values(Music.themes).map(t => t.tempo + t.wave + t.scale.join()));
  assert.equal(tempos.size, Object.keys(Music.themes).length, 'every theme sounds different');
});

test('지금 있는 곳에 맞는 테마를 고른다', () => {
  assert.equal(Music.sceneFor({ land: 0 }), 'home');
  assert.equal(Music.sceneFor({ land: 0, room: 1 }), 'home');
  assert.equal(Music.sceneFor({ land: 1 }), 'mist');
  assert.equal(Music.sceneFor({ land: 2 }), 'jungle');
  assert.equal(Music.sceneFor({ land: 3 }), 'ice');
  assert.equal(Music.sceneFor({ land: 4 }), 'lava');
  assert.equal(Music.sceneFor({ land: 5 }), 'squirrel');
  assert.equal(Music.sceneFor({ land: 2, sailing: true }), 'sea');
  assert.equal(Music.sceneFor({ land: 99 }), 'home');
});

test('음은 항상 그 테마의 음계 안에 있고 같은 박자에선 늘 같다', () => {
  for (const key of Object.keys(Music.themes)) {
    const t = Music.themes[key];
    const allowed = new Set();
    for (let o = -3; o <= 3; o++) for (const s of t.scale) allowed.add(t.root + s + o * 12);
    for (let step = 0; step < 64; step++) {
      const a = Music.notesAt(key, step), b = Music.notesAt(key, step);
      assert.deepEqual(a, b, 'deterministic');
      if (a.melody != null) assert.ok(allowed.has(a.melody), key + ' melody in scale @' + step);
      if (a.bass != null) assert.ok(allowed.has(a.bass), key + ' bass in scale @' + step);
    }
    const notes = Array.from({ length: 64 }, (_, i) => Music.notesAt(key, i).melody).filter(n => n != null);
    assert.ok(new Set(notes).size >= 4, key + ' has a real tune');
  }
  assert.ok(Math.abs(Music.freq(69) - 440) < 1e-9);
});

class FakeCtx {
  constructor() { this.currentTime = 0; this.destination = {}; FakeCtx.osc = 0; }
  resume() {}
  createGain() { return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
  createBiquadFilter() { return { type: '', frequency: { setValueAtTime() {} }, Q: { setValueAtTime() {} }, connect() {} }; }
  createBuffer(ch, len) { return { getChannelData() { return new Float32Array(len); } }; }
  createBufferSource() { return { connect() {}, start() {}, stop() {} }; }
  createOscillator() { FakeCtx.osc++; return { type: '', frequency: { setValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
}

test('켜면 박자에 맞춰 음을 미리 예약하고, 끄면 새 음이 없다', () => {
  assert.doesNotThrow(() => { const m = Music.createMusic({ AudioContext: null }); m.unlock(); m.update('home'); });
  const m = Music.createMusic({ AudioContext: FakeCtx });
  m.unlock(); m.update('home');
  const first = FakeCtx.osc;
  assert.ok(first > 0, 'notes scheduled ahead');
  m.update('home');
  assert.equal(FakeCtx.osc, first, 'nothing scheduled twice for the same time');
  m.setOn(false);
  const ctx = m.context;
  ctx.currentTime += 5; m.update('home');
  assert.equal(FakeCtx.osc, first, 'off means silent');
  m.setOn(true); m.update('lava');
  assert.ok(FakeCtx.osc > first);
  assert.equal(m.scene, 'lava');
});

test('볼륨은 0~1로 제한되고 켜기 상태를 알려준다', () => {
  const m = Music.createMusic({ AudioContext: null, volume: 3, on: false });
  assert.equal(m.volume, 1);
  m.setVolume(-1); assert.equal(m.volume, 0);
  m.setVolume(.4); assert.equal(m.volume, .4);
  assert.equal(m.isOn(), false);
  m.setOn(true); assert.equal(m.isOn(), true);
});
