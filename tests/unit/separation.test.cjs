'use strict';
// MOVE-01: keep characters and pets from overlapping (radius 0.45) and keep pets out of water.
const test = require('node:test');
const assert = require('node:assert/strict');
const Separation = require('../../src/client/character/separation.js');
const HomeTerrain = require('../../src/shared/home-terrain.js');

test('두 캐릭터가 같은 칸에 서지 않고 반지름 0.45(지름 0.9) 이상 떨어진다', () => {
  const actors = [{ x: 0, z: 0 }, { x: 0, z: 0 }];
  Separation.separate(actors, { radius: 0.45 });
  const dist = Math.hypot(actors[0].x - actors[1].x, actors[0].z - actors[1].z);
  assert.ok(dist >= 0.89, 'actors separated: ' + dist);
});

test('플레이어가 고정(pinned)이면 펫만 밀려나고 바다로는 밀리지 않는다', () => {
  const actors = [
    { x: 0, z: 0, pinned: true },
    { x: 0.1, z: 0 }
  ];
  Separation.separate(actors, { radius: 0.45, canStand: (x, z) => x <= 0.5 });
  assert.equal(actors[0].x, 0, 'pinned player stays put');
  assert.ok(actors[1].x <= 0.5, 'pet is not pushed into blocked water');

  const open = [
    { x: 0, z: 0, pinned: true },
    { x: 0.2, z: 0 }
  ];
  Separation.separate(open, { radius: 0.45 });
  assert.equal(open[0].x, 0);
  assert.ok(Math.hypot(open[1].x - open[0].x, open[1].z - open[0].z) >= 0.89);
});

test('펫 길찾기는 바다나 수면 위 목표를 주면 물에 들어가지 않고 멈춘다', () => {
  // (0, 44) is walkable south coast; (0, 65) is deep ocean.
  const res = Separation.safePetTarget(0, 44, 0, 65, HomeTerrain);
  assert.equal(HomeTerrain.walkable(res.x, res.z), true, 'pet stays on walkable land');
  assert.ok(res.z < 55, 'pet does not enter ocean: z=' + res.z);
});
