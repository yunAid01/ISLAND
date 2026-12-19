'use strict';
// MAP-01: the island map — landmarks on land, a close-up and a whole-island view,
// the four voyage islands on a sea chart, and where we both are.
const test = require('node:test'), assert = require('node:assert/strict');
const H = require('../../src/shared/home-terrain.js');
const Map = require('../../src/client/map/island-map.js');

test('표시된 장소는 모두 걸을 수 있는 땅 위에 있다', () => {
  assert.ok(Map.landmarks.length >= 8);
  for (const l of Map.landmarks) assert.ok(H.walkable(l.x, l.z), l.name);
});
test('가까이 보기는 본섬 가운데, 전체 보기는 서쪽 고원까지 담는다', () => {
  const near = Map.views.near, all = Map.views.all;
  assert.ok(near.x[0] <= -20 && near.x[1] >= 30 && near.z[0] <= -12 && near.z[1] >= 38);
  assert.ok(all.x[0] <= -250 && all.x[1] >= 52 && all.z[0] <= -130 && all.z[1] >= 130);
});
test('지도 좌표: 보기 안의 점은 캔버스 안으로, 북쪽(z 작음)이 위', () => {
  const p = Map.project(Map.views.near, 600, 400, 0, 0), up = Map.project(Map.views.near, 600, 400, 0, -10);
  assert.ok(p.x > 0 && p.x < 600 && p.y > 0 && p.y < 400);
  assert.ok(up.y < p.y);
  const scaleX = (Map.project(Map.views.near, 600, 400, 10, 0).x - p.x) / 10, scaleY = (p.y - up.y) / 10;
  assert.ok(Math.abs(scaleX - scaleY) < 1e-9, '가로세로 비율이 같다');
});
test('항해 섬 5곳: 이름과 번호, 지금 있는 곳 이름 (서버 voyage.names와 같다)', () => {
  assert.deepEqual(Map.islands.map(i => i.land), [1, 2, 3, 4, 5]);
  assert.deepEqual(Map.islands.map(i => i.name), require('../../src/server/domain/voyage.cjs').names.slice(1));
  assert.equal(Map.where(0), '꾸익 섬'); assert.equal(Map.where(3), '얼음섬');
});
