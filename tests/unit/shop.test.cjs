'use strict';
// SHOP-01: the island stall by the harbour. Sell what we grew or caught for shells 🐚, buy from a
// stock of three that changes every (Seoul) day. Prices only come from shared/items.js.
const test = require('node:test'), assert = require('node:assert/strict');
const shop = require('../../src/server/domain/shop.cjs');
const Items = require('../../src/shared/items.js');
const at = (extra = {}) => ({ x: shop.stall[0], z: shop.stall[1] + 1, room: 0, snack: 4, fish: 2, items: { carrot: 3 }, shells: 0, ...extra });
const day = Date.UTC(2026, 11, 24, 3);

test('팔기: 가게 근처에서만, 값만큼 조개, 개수가 정확히 준다 (사과·물고기 포함)', () => {
  const u = at();
  assert.match(shop.act(u, 'sell:carrot:2', day).msg, /16/);
  assert.equal(u.shells, 2 * Items.get('carrot').price); assert.equal(u.items.carrot, 1);
  shop.act(u, 'sell:apple:4', day); assert.equal(u.snack, 0);
  shop.act(u, 'sell:fish:1', day); assert.equal(u.fish, 1);
  assert.equal(u.shells, 16 + 20 + 15);
  assert.match(shop.act(u, 'sell:carrot:5', day).msg, /모자라/); assert.equal(u.items.carrot, 1);
  const far = at({ x: 0, z: 0 });
  assert.match(shop.act(far, 'sell:carrot:1', day).msg, /가게/); assert.equal(far.shells, 0);
  assert.match(shop.act(at(), 'sell:hand:1', day).msg, /팔 수 없/);
});

test('오늘의 진열: 날마다 셋, 같은 날엔 같고, 사는 값은 파는 값의 2배', () => {
  const a = shop.stock(day), b = shop.stock(day + 3600e3), c = shop.stock(day + 86400e3 * 3);
  assert.equal(a.length, 3); assert.deepEqual(a, b); assert.notDeepEqual(a, c);
  for (const s of a) assert.equal(s.cost, Items.get(s.id).price * 2);
});

test('사기: 진열에 있는 것만, 조개가 모자라면 못 산다, 가방에 들어간다', () => {
  const [first] = shop.stock(day), rich = at({ shells: 999 });
  assert.match(shop.act(rich, 'buy:' + first.id, day).msg, /샀어/);
  assert.equal(rich.shells, 999 - first.cost);
  const have = first.id === 'apple' ? rich.snack - 4 : first.id === 'fish' ? rich.fish - 2 : rich.items[first.id];
  assert.equal(have, 1);
  assert.match(shop.act(at({ shells: 0 }), 'buy:' + first.id, day).msg, /조개가 모자라/);
  const notToday = Items.list.find(i => i.price && !shop.stock(day).some(s => s.id === i.id));
  assert.match(shop.act(rich, 'buy:' + notToday.id, day).msg, /오늘은/);
});

test('조개 저장 검사와 모르는 동작', () => {
  assert.equal(shop.validShells(0), true); assert.equal(shop.validShells(12), true);
  for (const bad of [-1, 1.5, '3', 1e12]) assert.equal(shop.validShells(bad), false);
  assert.equal(shop.act(at(), 'feed', day), null);
});
