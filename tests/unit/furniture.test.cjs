'use strict';
// BUILD-01: every furniture item has its own simple shape; a room redraws only when the list changes.
const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const Items = require('../../src/shared/items.js');
const Furniture = require('../../src/client/home/furniture.js');

test('집 가구 12종 + 마당 4종 모두 모양이 있고 바닥 위에 선다', () => {
  const ids = Items.list.filter(i => i.kind === 'furniture').map(i => i.id);
  assert.equal(ids.length, 16);
  const looks = new Set();
  for (const id of ids) {
    const g = Furniture.make(T, id);
    assert.ok(g.children.length >= 1, id);
    const box = new T.Box3().setFromObject(g);
    assert.ok(box.min.y >= -0.001 && box.max.y > 0.02 && box.max.x - box.min.x <= 1.6, id);
    looks.add(g.children.map(m => m.material.color.getHex() + ':' + m.geometry.type).join());
  }
  assert.equal(looks.size, 16);
});

test('방 배치: 위치·회전을 따르고, 같은 목록이면 다시 만들지 않는다', () => {
  const room = new T.Group(), layout = Furniture.room(T, room);
  layout.draw([{ id: 'bed', x: -3, z: 2, r: 1 }, { id: 'rug', x: 1, z: .5, r: 0 }]);
  assert.equal(room.children[0].children.length, 2);
  const bed = room.children[0].children[0];
  assert.deepEqual([bed.position.x, bed.position.z], [-3, 2]);
  assert.ok(Math.abs(bed.rotation.y - Math.PI / 2) < 1e-9);
  layout.draw([{ id: 'bed', x: -3, z: 2, r: 1 }, { id: 'rug', x: 1, z: .5, r: 0 }]);
  assert.equal(room.children[0].children[0], bed);
  layout.draw([]); assert.equal(room.children[0].children.length, 0);
});
