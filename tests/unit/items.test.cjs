'use strict';
// ITEM-01: one item list for server and screen, and one player bag (`items`: id → count).
const test = require('node:test'), assert = require('node:assert/strict');
const Items = require('../../src/shared/items.js');
const farm = require('../../src/server/domain/farm.cjs');

test('아이템 id는 겹치지 않고, 종류는 가방 탭 순서 안에 있다', () => {
  const ids = Items.list.map(i => i.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of Items.list) assert.ok(Items.kinds.includes(item.kind), item.id);
  for (const crop of farm.seeds) assert.equal(Items.get(crop).kind, 'crop', crop); // 밭 작물은 모두 아이템
  assert.equal(Items.get('nope'), null);
});

test('넣기·빼기는 쌓기 한도와 개수를 지킨다', () => {
  const bag = {};
  assert.equal(Items.add(bag, 'carrot', 5), true);
  assert.equal(Items.add(bag, 'carrot', Items.get('carrot').stack), false, '한도를 넘으면 하나도 안 넣는다');
  assert.equal(bag.carrot, 5);
  assert.equal(Items.add(bag, 'nope', 1), false);
  assert.equal(Items.take(bag, 'carrot', 6), false);
  assert.equal(Items.take(bag, 'carrot', 5), true);
  assert.equal('carrot' in bag, false, '0개가 되면 칸이 빈다');
});

test('칸이 꽉 차면 새 종류는 못 넣고, 있던 종류는 더 쌓인다', () => {
  const bag = {}, stackable = Items.list.filter(i => i.stack > 1).slice(0, 3).map(i => i.id);
  assert.ok(Items.add(bag, stackable[0], 1, { slots: 2 }) && Items.add(bag, stackable[1], 1, { slots: 2 }));
  assert.equal(Items.add(bag, stackable[2], 1, { slots: 2 }), false);
  assert.equal(Items.add(bag, stackable[0], 1, { slots: 2 }), true);
});

test('저장 검사: 모르는 id·음수·0·한도 초과·이상한 모양은 거부', () => {
  assert.equal(Items.valid({ carrot: 3, strawberry: 1 }), true);
  assert.equal(Items.valid({}), true);
  for (const bad of [{ nope: 1 }, { carrot: -1 }, { carrot: 0 }, { carrot: 1.5 }, { carrot: 10000 }, [], null, { toString: 1 }, JSON.parse('{"__proto__":{"carrot":1}}')])
    assert.equal(Items.valid(bad), false, JSON.stringify(bad));
});

test('옛 저장의 수확물 합계(crops)는 당근으로 한 번만 옮겨진다', () => {
  assert.deepEqual({ ...Items.upgrade({ crops: 4 }) }, { carrot: 4 });
  assert.deepEqual({ ...Items.upgrade({ crops: 4, items: { tomato: 2 } }) }, { tomato: 2 }, '이미 옮긴 저장은 그대로');
  assert.deepEqual({ ...Items.upgrade({}) }, {});
});

test('가방 보기: 도구·사과·물고기·작물·복슬이 장비를 한 목록으로', () => {
  const view = Items.view({ tool: 2, snack: 3, fish: 1, items: { carrot: 2 }, voyage: { gear: 0b110, worn: 0b100 } });
  const by = id => view.find(v => v.id === id);
  assert.equal(by('shovel').held, true);
  assert.equal(by('apple').n, 3);
  assert.equal(by('fish').n, 1);
  assert.equal(by('carrot').n, 2);
  assert.equal(by('star-hammer').owner, 'pet');
  assert.equal(by('star-hammer').worn, false);
  assert.equal(by('vine-armor').worn, true);
  assert.equal(by('wood-hammer'), undefined, '안 가진 장비는 안 보인다');
  assert.equal(by('apple').n > 0 && view.every(v => v.kind === 'tool' || v.n > 0), true);
  assert.deepEqual(view.map(v => Items.kinds.indexOf(v.kind)), view.map(v => Items.kinds.indexOf(v.kind)).sort((a, b) => a - b), '탭 순서대로');
});

test('밭에서 딴 작물은 종류별로 내 가방(items)에 들어간다', () => {
  const plots = farm.fresh(), [x, z] = farm.field[5], p = { x, z, tool: 2, room: 0 };
  farm.act(plots, p, 'farmPlant5:strawberry', 0); p.tool = 3; farm.act(plots, p, 'farmWater5', 1);
  p.tool = 0; assert.equal(farm.act(plots, p, 'farmPick5', 1 + farm.crops.strawberry.grow).act, 'pick');
  assert.deepEqual({ ...p.items }, { strawberry: farm.crops.strawberry.yield });
  assert.equal(p.crops, undefined);
});

test('ITEM-01 ②: 장비 장착 동작 이름과 사과·물고기 한도', () => {
  assert.equal(Items.equipAction('star-hammer'), 'wear1');
  assert.equal(Items.equipAction('flame-hammer'), 'wear4');
  assert.equal(Items.equipAction('wood-hammer'), null, '기본 망치는 늘 장착');
  assert.equal(Items.equipAction('carrot'), null);
  assert.equal(Items.room('apple', 997), 2);
  assert.equal(Items.room('apple', 999), 0);
  assert.equal(Items.room('fish', 0), 999);
});
