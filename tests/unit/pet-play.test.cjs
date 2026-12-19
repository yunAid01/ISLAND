'use strict';
// PET-02: when the two of us stand close, all our pets play together — they chase each other in a
// ring around the point between us and hop now and then. Far apart, they just follow their owner.
const test = require('node:test'), assert = require('node:assert/strict');
const Play = require('../../src/client/character/pet-play.js');

test('가까이(5.5 안) 있을 때만 같이 논다', () => {
  assert.equal(Play.near({ x: 0, z: 0 }, { x: 3, z: 4 }), true);
  assert.equal(Play.near({ x: 0, z: 0 }, { x: 6, z: 0 }), false);
  assert.equal(Play.near({ x: 0, z: 0 }, null), false);
});
test('둘 사이 가운데를 빙글빙글 쫓아다니고, 서로 겹치지 않는다', () => {
  const mid = Play.middle({ x: 0, z: 0 }, { x: 4, z: 2 });
  assert.deepEqual(mid, { x: 2, z: 1 });
  const at = t => Array.from({ length: 5 }, (_, i) => Play.spot(i, 5, t, mid));
  const now = at(1000), later = at(2500);
  for (const p of now) { const r = Math.hypot(p.x - 2, p.z - 1); assert.ok(r > 1.2 && r < 2.3, String(r)); }
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) assert.ok(Math.hypot(now[i].x - now[j].x, now[i].z - now[j].z) > .8);
  assert.ok(Math.hypot(now[0].x - later[0].x, now[0].z - later[0].z) > .3, '시간이 지나면 움직인다');
});
test('깡충 높이는 0 이상이고 가끔 뛴다', () => {
  const hops = Array.from({ length: 200 }, (_, k) => Play.hop(1, k * 37));
  assert.ok(hops.every(h => h >= 0 && h < .9));
  assert.ok(hops.some(h => h > .3) && hops.some(h => h === 0));
});
