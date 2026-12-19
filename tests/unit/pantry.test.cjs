'use strict';
// FARM-02 ③: using crops — eat, give to 복슬이 (딸기 is the favourite), cook at home.
const test = require('node:test'), assert = require('node:assert/strict');
const pantry = require('../../src/server/domain/pantry.cjs');
const Items = require('../../src/shared/items.js');
const me = (items, extra = {}) => ({ x: 0, z: 0, room: 0, items: { ...items }, ...extra });
const pet = (full = 50) => ({ x: .5, z: 0, room: 0, full, happy: 0 });

test('요리법: 수프·딸기잼·호박파이, 결과는 가방에 들어가는 음식', () => {
  assert.deepEqual(Object.keys(pantry.recipes), ['soup', 'jam', 'pie']);
  for (const r of Object.values(pantry.recipes)) {
    assert.equal(Items.get(r.makes).kind, 'food');
    for (const id of Object.keys(r.needs)) assert.equal(Items.get(id).kind, 'crop');
  }
});

test('먹기: 하나 줄고, 없는 건 못 먹는다', () => {
  const u = me({ carrot: 2 });
  assert.match(pantry.act(u, pet(), 'eat:carrot', 1).msg, /당근/);
  assert.equal(u.items.carrot, 1);
  assert.match(pantry.act(u, pet(), 'eat:pumpkin', 1).msg, /없어/);
  assert.equal(pantry.act(u, pet(), 'eat:hand', 1).msg.includes('먹을 수'), true);
});

test('복슬이 주기: 가까이 있어야 하고, 배부름이 오르고, 딸기는 최애', () => {
  const u = me({ carrot: 1, strawberry: 1 }), p = pet(50);
  const r = pantry.act(u, p, 'give:carrot', 1000);
  assert.equal(r.care, 'fruit'); assert.equal(p.full, 50 + 6 * 2.5); assert.equal(u.items.carrot, undefined);
  const fav = pantry.act(u, p, 'give:strawberry', 2000);
  assert.match(fav.msg, /최애/); assert.ok(p.happy > 2000 + 3000);
  const far = me({ carrot: 1 }, { x: 9 });
  assert.match(pantry.act(far, pet(), 'give:carrot', 1).msg, /불러/); assert.equal(far.items.carrot, 1);
  const full = me({ carrot: 1 });
  assert.match(pantry.act(full, pet(99), 'give:carrot', 1).msg, /배가 불러/); assert.equal(full.items.carrot, 1);
  const pie = me({ pie: 1 }), q = pet(10);
  pantry.act(pie, q, 'give:pie', 1); assert.ok(q.full >= 10 + 40, '요리는 더 든든');
  assert.ok(pet(100).full <= 100);
});

test('요리: 집 안에서만, 재료가 정확히 줄고 음식이 생긴다', () => {
  const outside = me({ carrot: 1, tomato: 1 });
  assert.match(pantry.act(outside, pet(), 'cook:soup', 1).msg, /집 안/);
  assert.deepEqual({ ...outside.items }, { carrot: 1, tomato: 1 });
  const home = me({ carrot: 2, tomato: 1 }, { room: 1 });
  assert.match(pantry.act(home, pet(), 'cook:soup', 1).msg, /수프/);
  assert.deepEqual({ ...home.items }, { carrot: 1, soup: 1 });
  assert.match(pantry.act(home, pet(), 'cook:soup', 1).msg, /토마토/, '모자란 재료를 알려 준다');
  assert.deepEqual({ ...home.items }, { carrot: 1, soup: 1 });
  assert.equal(pantry.act(home, pet(), 'cook:nope', 1).msg.length > 0, true);
});

test('모르는 동작은 null (다른 처리로 넘어간다)', () => {
  assert.equal(pantry.act(me({}), pet(), 'feed', 1), null);
  assert.equal(pantry.act(me({}), pet(), undefined, 1), null);
});

test('선물하기: 가까이 있는 친구 가방으로 하나 옮겨 가고, 멀면 안 된다 (Gemini 2차 패치 아이디어)', () => {
  const u = me({ tomato: 2 }), friend = { x: 1, z: 0, room: 0, items: {} };
  assert.match(pantry.act(u, pet(), 'gift:tomato', 1, friend).msg, /선물/);
  assert.deepEqual([u.items.tomato, friend.items.tomato], [1, 1]);
  assert.ok(u.heart === 1 && friend.heart === 1);
  assert.match(pantry.act(u, pet(), 'gift:tomato', 2, { ...friend, x: 9 }).msg, /가까이/);
  assert.match(pantry.act(u, pet(), 'gift:tomato', 2, null).msg, /가까이/);
  assert.equal(u.items.tomato, 1);
});
