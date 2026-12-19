// SQUIRREL-01: 다람쥐 섬(land 5) 초대형 속 빈 참나무 집·가을 단풍 마을·초록 후드 찹쌀떡 다람쥐·도토리 대왕·서버 항해 규칙.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const voyage = require('../../src/server/domain/voyage.cjs');
const {
  createSquirrelOakVillage,
  createAcornKingBoss,
  createSquirrelIslandMob,
} = require('../../src/client/landmark/squirrel-island.js');

test('다람쥐 섬 초대형 속 빈 참나무 집은 높이 11 이상이며 낙엽·초록 후드 다람쥐 4마리가 살아 움직인다', () => {
  const island = new T.Group();
  const village = createSquirrelOakVillage(T, island);
  assert.equal(village.group.parent, island);
  assert.equal(village.group.name, 'landmark:squirrel-oak-house');
  const box = new T.Box3().setFromObject(village.group);
  assert.ok(box.max.y >= 11, `참나무 집 높이(${box.max.y.toFixed(2)})는 11 이상이어야 한다`);

  const { x, z } = village.group.position;
  assert.equal(village.blocks(x, z), true, '참나무 중심 줄기는 막혀야 한다');
  assert.equal(village.blocks(x + 3.8, z), false, '나무 바깥쪽은 지나갈 수 있어야 한다');
  for (const [px, pz] of [
    [14, -11.35], [14, -8], [17, 0], [21, 0], [24, 0], [9, -6], [10, 6],
  ]) {
    assert.equal(village.blocks(px, pz), false, `지점 (${px},${pz})는 막히지 않아야 한다`);
  }

  let villagers = 0, leaves = 0, acorns = 0;
  let sampleSq = null;
  village.group.traverse(o => {
    if (o.name === 'squirrel-villager') { villagers++; sampleSq ||= o; }
    if (o.name === 'autumn-leaf') leaves++;
    if (o.name === 'acorn-prop') acorns++;
  });
  assert.ok(villagers >= 4, '초록 후드 찹쌀떡 다람쥐 주민이 4마리 이상 있어야 한다');
  assert.ok(leaves >= 18, '떨어지는 단풍 낙엽이 18개 이상 있어야 한다');
  assert.ok(acorns >= 4, '도토리 소품이 4개 이상 있어야 한다');

  village.update(0, false);
  const y0 = sampleSq.position.y;
  village.update(360, false);
  assert.notEqual(sampleSq.position.y, y0, '다람쥐 주민이 말랑하게 통통 튀어야 한다');
});

test('도토리 대왕 보스와 다람쥐 섬 몬스터 2종(squirrel·hedgehog)이 렌더링되고 움직인다', () => {
  const bossRoot = new T.Group();
  const king = createAcornKingBoss(T, bossRoot);
  assert.equal(bossRoot.name, 'squirrel-acorn-king');
  king.update(0, false);
  const y0 = king.body.position.y;
  king.update(450, false);
  assert.notEqual(king.body.position.y, y0, '도토리 대왕이 부드럽게 움직여야 한다');

  for (const kind of ['squirrel', 'hedgehog']) {
    const parent = new T.Group();
    const mob = createSquirrelIslandMob(T, parent, kind);
    assert.equal(mob.group.parent, parent);
    mob.update(0, false);
    const my0 = mob.body.position.y;
    mob.update(400, false);
    assert.notEqual(mob.body.position.y, my0, `${kind} 몬스터가 움직여야 한다`);
  }
});

test('서버 항해 규칙이 5번 섬(다람쥐 섬) 출항·도토리 방패·어종 18종을 지원하고 옛 세이브도 통과한다', () => {
  assert.equal(voyage.names[5], '다람쥐 섬');
  assert.equal(voyage.weapons[5], '도토리 방패');
  assert.equal(voyage.species.length, 18);
  assert.ok(voyage.valid({ ...voyage.fresh(), land: 4, gear: 31, worn: 31, book: 32767, tank: 32767, catch: 15 }));
  assert.ok(voyage.valid({ ...voyage.fresh(), land: 5, gear: 63, worn: 63, book: 262143, tank: 262143, catch: 18 }));

  const u = { x: 24, z: 0, room: false, sitting: false, voyage: voyage.fresh() };
  const msg = voyage.trip(u, 'sail5', 1000, [0, 3, 4, 5, 6, 7].map(hp => ({ hp, max: hp })));
  assert.equal(u.voyage.land, 5);
  assert.match(msg, /다람쥐 섬/);
});
