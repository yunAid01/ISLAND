'use strict';
// PET-01: 복슬이는 늘 함께, 같이 다니는 펫은 최대 3마리.
const test = require('node:test'), assert = require('node:assert/strict');
const Pets = require('../../src/shared/pets.js');

test('펫은 복슬이·곰돌이·토끼·용용이, 최대 3마리', () => {
  assert.deepEqual(Pets.list.map(p => p.name), ['복슬이', '곰돌이', '토끼', '용용이']);
  assert.equal(Pets.MAX, 3);
});

test('복슬이는 늘 함께, 나머지는 최대 둘, 모르는 펫·중복은 버린다', () => {
  assert.deepEqual(Pets.normalize([]), ['boksl']);
  assert.deepEqual(Pets.normalize(['dragon', 'bear', 'bear', 'cat']), ['boksl', 'bear', 'dragon']);
  assert.deepEqual(Pets.normalize(['bear', 'rabbit', 'dragon']), ['boksl', 'bear', 'rabbit'], '넘치면 앞에서부터 셋');
  assert.deepEqual(Pets.normalize(null), ['boksl']);
});

test('펫 누르기: 데려오기·쉬게 하기, 셋이 차면 새 펫은 못 데려온다', () => {
  let r = Pets.toggle(['bear', 'rabbit'], 'dragon');
  assert.equal(r.full, true); assert.deepEqual(r.party, ['boksl', 'bear', 'rabbit']);
  r = Pets.toggle(r.party, 'rabbit'); assert.deepEqual(r.party, ['boksl', 'bear']);
  r = Pets.toggle(r.party, 'dragon'); assert.deepEqual(r.party, ['boksl', 'bear', 'dragon']);
  assert.deepEqual(Pets.toggle(r.party, 'boksl').party, r.party, '복슬이는 못 빼요');
});

test('저장된 글이 깨져도 기본(곰돌이·토끼)으로 시작한다', () => {
  assert.deepEqual(Pets.fromText('{'), ['boksl', 'bear', 'rabbit']);
  assert.deepEqual(Pets.fromText('["dragon"]'), ['boksl', 'dragon']);
});
