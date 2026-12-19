// WORLD-01: 안개섬 초대형 달빛 신전 랜드마크 + 4개 원정 섬 3D 지형 높낮이 + 6종 일반 몬스터 3D 구체화 및 자유 배회 모션.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const {
  createMistShrineLandmark,
  createIslandRelief,
  createDetailedMob,
} = require('../../src/client/landmark/world-relief.js');

test('안개섬 초대형 달빛 신전 랜드마크는 높이 10 이상이며 주요 지점을 막지 않고 오르빗·안개가 움직인다', () => {
  const island = new T.Group();
  const shrine = createMistShrineLandmark(T, island);
  assert.equal(shrine.group.parent, island);
  assert.equal(shrine.group.name, 'landmark:mist-shrine');
  const box = new T.Box3().setFromObject(shrine.group);
  assert.ok(box.max.y >= 10, `달빛 신전 높이(${box.max.y.toFixed(2)})는 10 이상이어야 한다`);

  let orb = null;
  let ribbons = 0;
  shrine.group.traverse(o => {
    if (o.name === 'mist-moon-orb') orb = o;
    if (o.name === 'mist-ribbon') ribbons++;
  });
  assert.ok(orb, '떠다니는 달빛 수정 구슬이 있어야 한다');
  assert.ok(ribbons >= 3, '낮게 흐르는 안개 리본이 3개 이상 있어야 한다');

  shrine.update(0, false);
  const y0 = orb.position.y;
  shrine.update(900, false);
  assert.notEqual(orb.position.y, y0, '달빛 수정이 부드럽게 부유해야 한다');
  assert.equal(shrine.blocks(17, 0), false, '보스 자리를 막지 않는다');
  assert.equal(shrine.blocks(24, 0), false, '선착장을 막지 않는다');
});

test('4개 원정 섬 모두 3D 높낮이 언덕·바위·지물(island-relief)이 생성된다', () => {
  for (const id of [1, 2, 3, 4]) {
    const island = new T.Group();
    const relief = createIslandRelief(T, island, id);
    assert.equal(relief.group.parent, island);
    assert.equal(relief.group.name, `island-relief-${id}`);
    const box = new T.Box3().setFromObject(relief.group);
    assert.ok(box.max.y >= 1.0, `섬 ${id}의 3D 지형 높낮이(${box.max.y.toFixed(2)})가 뚜렷해야 한다`);
    assert.ok(relief.group.children.length >= 12, `섬 ${id}에 충분한 3D 지형 요소가 있어야 한다`);
  }
});

test('6종 일반 몬스터(wisp·bat·sprout·beetle·fox·owl)가 3D 구체화되고 제자리 대신 자유롭게 배회한다', () => {
  for (const kind of ['wisp', 'bat', 'sprout', 'beetle', 'fox', 'owl']) {
    const parent = new T.Group();
    const mob = createDetailedMob(T, parent, kind, 10, -6);
    assert.equal(mob.group.parent, parent);
    assert.equal(mob.group.name, `mob-${kind}`);
    let meshCount = 0;
    mob.group.traverse(o => { if (o.isMesh) meshCount++; });
    assert.ok(meshCount >= 6, `${kind} 몬스터는 6개 이상 파츠로 3D 구체화되어야 한다 (현재 ${meshCount})`);

    mob.update(0, false);
    const x0 = mob.group.position.x;
    const z0 = mob.group.position.z;
    mob.update(1800, false);
    const moved = Math.hypot(mob.group.position.x - x0, mob.group.position.z - z0);
    assert.ok(moved > 0.25, `${kind} 몬스터가 제자리에 있지 않고 배회해야 한다 (이동량 ${moved.toFixed(2)})`);
    assert.ok(Math.hypot(mob.group.position.x - 10, mob.group.position.z + 6) <= 1.8, '배회 반경이 안전 범위 내여야 한다');

    // 움직임 줄이기 시 홈 위치에 정지
    mob.update(1800, true);
    assert.equal(mob.group.position.x, 10);
    assert.equal(mob.group.position.z, -6);
  }
});
