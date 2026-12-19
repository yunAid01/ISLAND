'use strict';
// UI-02a: what the tabbed bag shows — tabs, which slots each tab keeps, how full the bag is,
// and the buttons for the picked slot (each one a server action the server still checks).
const test = require('node:test'), assert = require('node:assert/strict');
const BagView = require('../../src/client/bag/bag-view.js');
const Items = require('../../src/shared/items.js');

const player = { tool: 2, snack: 3, fish: 2, items: { carrot: 5, pie: 1, chair: 1, fence: 2 }, voyage: { gear: 0b11, worn: 0b10 } };
const view = Items.view(player);

test('탭 7개, 전체는 다 보이고 탭마다 제 종류만', () => {
  assert.deepEqual(BagView.tabs.map(t => t.id), ['all', 'tool', 'food', 'fish', 'gear', 'furniture', 'cook']);
  assert.equal(BagView.slots(view, 'all').length, view.length);
  assert.deepEqual(BagView.slots(view, 'food').map(i => i.id), ['apple', 'pie', 'carrot']);
  assert.deepEqual(BagView.slots(view, 'furniture').map(i => i.id), ['chair', 'fence']);
  assert.deepEqual(BagView.slots(view, 'gear').map(i => i.id), ['wood-hammer', 'star-hammer']);
  assert.equal(BagView.slots(view, 'tool').length, 6);
});
test('가방 칸 수: 도구·장비·사과·물고기는 칸을 안 쓴다', () => {
  assert.deepEqual(BagView.fill(view), { used: 4, max: Items.SLOTS });
});
test('고른 칸마다 버튼이 다르다', () => {
  const uses = id => BagView.buttons(view.find(i => i.id === id)).map(b => b.use);
  assert.deepEqual(uses('carrot'), ['eat:carrot', 'give:carrot', 'gift:carrot']);
  assert.deepEqual(uses('apple'), ['feed']);
  assert.deepEqual(uses('star-hammer'), ['wear1']);
  assert.deepEqual(uses('wood-hammer'), []);
  assert.deepEqual(uses('chair'), ['place:chair']);
  assert.deepEqual(uses('shovel'), ['tool:2']);
  assert.deepEqual(uses('fish'), []);
  assert.match(BagView.buttons(view.find(i => i.id === 'star-hammer'))[0].label, /해제/);
});
test('모든 아이템에 아이콘이 있고, 요리 탭은 조리법 3개', () => {
  for (const item of Items.list) assert.ok(BagView.icon(item.id), item.id);
  assert.deepEqual(BagView.recipes.map(r => r.use), ['cook:soup', 'cook:jam', 'cook:pie']);
});
test('장착 요약: 나는 든 도구, 복슬이는 장착한 장비', () => {
  assert.equal(BagView.equipped(view), '나: 꽃삽 · 복슬이: 나무망치, 별빛 망치');
});

test('다람쥐 섬의 도토리 방패(장비 5번)도 가방에서 장착한다', () => {
  const v = Items.view({ tool: 0, snack: 0, fish: 0, items: {}, voyage: { gear: 1 << 5, worn: 0 } });
  const shield = v.find(i => i.kind === 'gear' && i.bit === 5);
  assert.ok(shield, '장비 5번이 가방에 보인다');
  assert.deepEqual(BagView.buttons(shield).map(b => b.use), ['wear5']);
  assert.notEqual(BagView.icon(shield.id), '📦');
});
