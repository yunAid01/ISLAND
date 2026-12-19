'use strict';
// SHOP-01: the shop window — today's three for shells, and what I can sell from my bag.
const test = require('node:test'), assert = require('node:assert/strict');
const { renderShop } = require('../../src/client/shop/shop.js');

test('사기 칸은 오늘 진열, 조개가 모자라면 버튼이 꺼진다; 팔기 칸은 값 있는 내 물건만', () => {
  const html = renderShop({ shells: 30, stock: [{ id: 'pie', name: '호박파이', cost: 120 }, { id: 'carrot', name: '당근', cost: 16 }],
    bag: [{ id: 'hand', kind: 'tool' }, { id: 'tomato', name: '토마토', kind: 'crop', n: 2, price: 14 }, { id: 'star-hammer', kind: 'gear', n: 1 }] });
  assert.match(html, /🐚 30/);
  assert.match(html, /data-act="buy:pie" disabled/);
  assert.match(html, /data-act="buy:carrot"(?! disabled)/);
  assert.match(html, /data-act="sell:tomato:1"/); assert.match(html, /data-act="sell:tomato:2"/);
  assert.doesNotMatch(html, /sell:hand|sell:star-hammer/);
});
test('팔 게 없으면 안내', () => {
  assert.match(renderShop({ shells: 0, stock: [], bag: [] }), /팔 물건이 없어/);
});
