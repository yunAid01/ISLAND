'use strict';
// FARM-02 ②: each plot shows its crop's stage — seed mound, sprout, leafy clump, then a ripe crop
// that looks different for carrot, strawberry, tomato, sunflower and pumpkin. Redrawn only on change.
const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const Crops = require('../../src/client/farm/crop-models.js');
const make = {
  ball: (c, x, y, z, a, b, d, parent) => { const m = new T.Mesh(new T.SphereGeometry(1, 6, 4), new T.MeshStandardMaterial({ color: c })); m.position.set(x, y, z); m.scale.set(a, b, d); parent.add(m); return m; },
  box: (c, x, y, z, a, b, d, parent) => { const m = new T.Mesh(new T.BoxGeometry(a, b, d), new T.MeshStandardMaterial({ color: c })); m.position.set(x, y, z); parent.add(m); return m; }
};
const colors = g => g.children.map(m => m.material.color.getHex()).sort().join();

test('빈 칸은 아무것도 없고, 씨앗→새싹→잎으로 갈수록 커진다', () => {
  const g = new T.Group(), plot = Crops.plot(T, make, g);
  plot.draw('carrot', 'empty'); assert.equal(g.children[0].children.length, 0);
  const size = stage => { plot.draw('tomato', stage); const box = new T.Box3().setFromObject(g); return box.max.y - box.min.y; };
  const seed = size('seed'), sprout = size('sprout'), leaf = size('leaf');
  assert.ok(seed > 0 && sprout > seed && leaf > sprout, [seed, sprout, leaf].join());
});

test('다 자라면 작물마다 모양·색이 다르다', () => {
  const looks = new Set();
  for (const crop of ['carrot', 'strawberry', 'tomato', 'sunflower', 'pumpkin']) {
    const g = new T.Group(), plot = Crops.plot(T, make, g);
    plot.draw(crop, 'ripe');
    assert.ok(g.children[0].children.length >= 3, crop);
    looks.add(colors(g.children[0]));
  }
  assert.equal(looks.size, 5);
});

test('같은 상태로 다시 그리면 아무것도 새로 만들지 않는다', () => {
  const g = new T.Group(), plot = Crops.plot(T, make, g);
  plot.draw('pumpkin', 'leaf'); const first = g.children[0].children[0];
  plot.draw('pumpkin', 'leaf'); assert.equal(g.children[0].children[0], first);
  plot.draw('pumpkin', 'ripe'); assert.notEqual(g.children[0].children[0], first);
});

test('화면의 성장 단계는 서버와 같다: 빈칸·씨앗·새싹(<40%)·잎·수확', () => {
  const grow = 10000, now = 50000;
  assert.equal(Crops.stage([-1, 0], now, grow), 'empty');
  assert.equal(Crops.stage([2, 1], now, grow), 'seed');
  assert.equal(Crops.stage([2, now + 9000], now, grow), 'sprout');
  assert.equal(Crops.stage([2, now + 5000], now, grow), 'leaf');
  assert.equal(Crops.stage([2, now], now, grow), 'ripe');
  const server = require('../../src/server/domain/farm.cjs');
  for (const p of [[-1, 0], [0, 1], [0, now + 29000], [0, now + 1000], [0, now - 1]])
    assert.equal(Crops.stage(p, now, server.crops.carrot.grow), server.stage(p, now));
});
