'use strict';
// BUILD-01: furniture inside the two houses — place from the bag, turn, lift back.
const test = require('node:test'), assert = require('node:assert/strict');
const home = require('../../src/server/domain/home.cjs');
const me = (extra = {}) => ({ room: 1, x: 0, z: 0, items: { chair: 2, rug: 1 }, ...extra });

test('가방의 가구를 가까운 칸에 놓는다: 한 칸 = 0.5', () => {
  const h = home.fresh(), u = me();
  const r = home.act(h, u, 'place:chair:2:1');
  assert.match(r.msg, /의자/);
  assert.deepEqual(h[1], [{ id: 'chair', x: 1, z: 0.5, r: 0 }]);
  assert.equal(u.items.chair, 1);
});
test('겹치면, 문 앞이면, 벽 밖이면, 멀면, 없는 가구면 거부하고 가방은 그대로', () => {
  const h = home.fresh(), u = me();
  home.act(h, u, 'place:chair:2:1');
  for (const a of ['place:chair:2:1', 'place:chair:0:6', 'place:chair:20:0', 'place:rug:-1:-3'.replace('-3', '9'), 'place:bed:0:0']) {
    const before = JSON.stringify([h, u.items]);
    assert.ok(home.act(h, u, a)?.msg, a);
    assert.equal(JSON.stringify([h, u.items]), before, a);
  }
  assert.ok(home.act(h, me({ x: 3, z: -2.5 }), 'place:rug:0:-1').msg); // too far from the player
  assert.equal(h[1].length, 1);
});
test('돌리기와 들어서 가방에 넣기: 놓았다 넣으면 개수가 같다', () => {
  const h = home.fresh(), u = me();
  home.act(h, u, 'place:chair:2:1');
  home.act(h, u, 'turn:0'); assert.equal(h[1][0].r, 1);
  home.act(h, u, 'lift:0'); assert.deepEqual(h[1], []); assert.equal(u.items.chair, 2);
});
test('밖이나 다른 집에서는 안 되고, 다른 액션은 모른 척', () => {
  const h = home.fresh();
  assert.match(home.act(h, me({ room: 0 }), 'place:chair:2:1').msg, /집 안/);
  assert.equal(home.act(h, me(), 'feed'), null);
  home.act(h, me({ room: 2 }), 'place:chair:2:1');
  assert.equal(h[1].length, 0); assert.equal(h[2].length, 1);
});
test('저장 모양 검사와 집마다 40개', () => {
  assert.ok(home.valid(home.fresh()));
  assert.ok(home.valid({ 1: [{ id: 'bed', x: -3, z: 2, r: 3 }], 2: [] }));
  for (const bad of [null, [], { 1: [] }, { 1: [{ id: 'apple', x: 0, z: 0, r: 0 }], 2: [] }, { 1: [{ id: 'bed', x: .3, z: 0, r: 0 }], 2: [] }, { 1: [{ id: 'bed', x: 0, z: 0, r: 4 }], 2: [] }])
    assert.equal(home.valid(bad), false, JSON.stringify(bad));
  const h = home.fresh(); h[1] = Array.from({ length: 40 }, () => ({ id: 'rug', x: 0, z: 0, r: 0 }));
  assert.match(home.act(h, me(), 'place:chair:2:1').msg, /가득/);
});
