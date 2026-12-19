'use strict';
// UI-02d: 도감 — 물고기 15 · 작물 5 · 요리 3 · 펫 4, and the day each was first found (Seoul date).
const test = require('node:test'), assert = require('node:assert/strict');
const dex = require('../../src/server/domain/dex.cjs');
const voyage = require('../../src/server/domain/voyage.cjs');
const day = Date.UTC(2026, 11, 24, 16, 30); // 12/25 01:30 in Seoul

test('탭과 칸 수', () => {
  assert.deepEqual(dex.tabs.map(t => [t.id, t.entries.length]), [['fish', 18], ['crop', 5], ['dish', 3], ['pet', 4]]);
  const ids = dex.tabs.flatMap(t => t.entries.map(e => e.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('처음 찾은 날은 서울 날짜로 한 번만 적힌다', () => {
  const u = {};
  assert.equal(dex.note(u, 'carrot', day), true);
  assert.equal(u.dex.carrot, '2026-12-25');
  assert.equal(dex.note(u, 'carrot', day + 9e8), false);
  assert.equal(u.dex.carrot, '2026-12-25');
  assert.equal(dex.note(u, 'nope', day), false);
});

test('물고기는 항해 도감 비트(voyage.book)에서 옮겨 적는다', () => {
  const u = { voyage: { ...voyage.fresh(), book: 0b101 } };
  dex.sync(u, day);
  assert.deepEqual(Object.keys(u.dex).sort(), ['fish-0', 'fish-2']);
  dex.sync(u, day + 9e8);
  assert.equal(u.dex['fish-0'], '2026-12-25');
});

test('보기: 아는 칸은 이름·날짜, 모르는 칸은 ??? 와 힌트, 탭마다 몇 개 찾았는지', () => {
  const u = { dex: { 'fish-1': '2026-12-20', soup: '2026-12-21' } };
  const view = dex.view(u, ['boksl', 'bear']);
  const fish = view.find(t => t.id === 'fish');
  assert.equal(fish.found, 1);
  assert.equal(fish.entries[1].name, voyage.species[1]);
  assert.equal(fish.entries[1].seen, '2026-12-20');
  assert.equal(fish.entries[0].name, '???');
  assert.ok(fish.entries[0].hint.length > 0);
  const pets = view.find(t => t.id === 'pet');
  assert.equal(pets.found, 2, '같이 다닌 펫은 알고 있다');
  assert.equal(view.find(t => t.id === 'dish').entries.find(e => e.id === 'soup').seen, '2026-12-21');
});

test('저장 검사', () => {
  assert.equal(dex.valid({ carrot: '2026-12-25', 'fish-14': '2026-01-01' }), true);
  for (const bad of [[], null, { nope: '2026-12-25' }, { carrot: 'yesterday' }, { carrot: 5 }]) assert.equal(dex.valid(bad), false, JSON.stringify(bad));
});
