'use strict';
// UI-02c: my closet keeps up to 24 outfits (outfit codes), starting with a few ready-made ones.
const test = require('node:test'), assert = require('node:assert/strict');
const Closet = require('../../src/shared/closet.js');
const { isSuit, outfits } = require('../../src/shared/outfit-code.js');

test('처음 옷장: 기본 옷 몇 벌 + 줄무늬 잠옷, 모두 올바른 옷 코드', () => {
  const start = Closet.starter();
  assert.ok(start.length >= 4 && start.length <= Closet.MAX);
  assert.ok(start.every(isSuit));
  assert.ok(start.includes(outfits.pajama));
  assert.equal(new Set(start).size, start.length);
});

test('넣기: 같은 옷은 한 번만, 24벌이 차면 못 넣고, 이상한 코드는 거부', () => {
  let list = Closet.starter(), r = Closet.add(list, list[0]);
  assert.equal(r.ok, false); assert.match(r.msg, /이미/);
  r = Closet.add(list, 'zz'); assert.equal(r.ok, false);
  r = Closet.add(list, 'aabbcc11223344'.replace(/[^a-f0-9]/g, '0').slice(0, 12) + '13'); assert.equal(r.ok, true);
  assert.equal(r.list.length, list.length + 1);
  list = Array.from({ length: Closet.MAX }, (_, i) => i.toString(16).padStart(12, '0') + '00');
  r = Closet.add(list, 'ffffffffffff00'); assert.equal(r.ok, false); assert.match(r.msg, /24/);
});

test('빼기: 그 옷만 빠지고, 마지막 한 벌은 남긴다', () => {
  const list = Closet.starter();
  const r = Closet.drop(list, list[1]);
  assert.equal(r.ok, true); assert.equal(r.list.includes(list[1]), false); assert.equal(r.list.length, list.length - 1);
  assert.equal(Closet.drop([list[0]], list[0]).ok, false);
  assert.equal(Closet.drop(list, 'ffffffffffff00').ok, false);
});

test('저장 검사', () => {
  assert.equal(Closet.valid(Closet.starter()), true);
  for (const bad of [[], 'x', [Closet.starter()[0], Closet.starter()[0]], ['nope'], Array(25).fill(0).map((_, i) => i.toString(16).padStart(12, '0') + '00')])
    assert.equal(Closet.valid(bad), false);
});

test('동작: closetAdd·closetDrop 은 플레이어 옷장을 바꾸고, 없으면 처음 옷장에서 시작', () => {
  const u = {};
  assert.match(Closet.act(u, 'closetAdd:123456abcdef21').msg, /넣었어/);
  assert.equal(u.closet.length, Closet.starter().length + 1);
  assert.match(Closet.act(u, 'closetDrop:123456abcdef21').msg, /뺐어/);
  assert.deepEqual(u.closet, Closet.starter());
  assert.equal(Closet.act(u, 'feed'), null);
});
