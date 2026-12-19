// WORLD-01 + WORLD-02: 안개섬 초대형 달빛 신전 + 전 원정 섬 꾸익섬 질감·등고선(Contour) 3D 지형 +
// 블렌더급 부드러운 스컬핑(Lathe/Smooth) 6종 몬스터 및 넓은 자유 배회 + 본섬 바닥 경계선(seam) 제거.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const T = require('../../public/vendor/three.min.js');
const { loadScene } = require('../fixtures/scene.cjs');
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

test('전 원정 섬(1~5) 모두 다채로운 등고선(contour) 테라스와 3D 높낮이 지형이 생성된다', () => {
  for (const id of [1, 2, 3, 4, 5]) {
    const island = new T.Group();
    const relief = createIslandRelief(T, island, id);
    assert.equal(relief.group.parent, island);
    assert.equal(relief.group.name, `island-relief-${id}`);
    const box = new T.Box3().setFromObject(relief.group);
    assert.ok(box.max.y >= 1.2, `섬 ${id}의 3D 지형 높낮이(${box.max.y.toFixed(2)})가 뚜렷해야 한다`);
    assert.ok(relief.group.children.length >= 16, `섬 ${id}에 충분한 3D 지형 요소가 있어야 한다`);
    let contourCount = 0;
    relief.group.traverse(o => { if (o.name === 'island-contour-terrace') contourCount++; });
    assert.ok(contourCount >= 6, `섬 ${id}에 다단 등고선 테라스가 6개 이상 있어야 한다 (현재 ${contourCount})`);
  }
});

test('6종 일반 몬스터가 블렌더급 부드러운 스컬핑(smooth/Lathe)으로 구현되고 넓은 반경을 자유롭게 배회한다', () => {
  for (const kind of ['wisp', 'bat', 'sprout', 'beetle', 'fox', 'owl']) {
    const parent = new T.Group();
    const mob = createDetailedMob(T, parent, kind, 10, -6);
    assert.equal(mob.group.parent, parent);
    assert.equal(mob.group.name, `mob-${kind}`);
    let meshCount = 0;
    let smoothCount = 0;
    mob.group.traverse(o => {
      if (o.isMesh) {
        meshCount++;
        if (o.material && o.material.flatShading === false) smoothCount++;
      }
    });
    assert.ok(meshCount >= 10, `${kind} 몬스터는 10개 이상 파츠로 정교하게 스컬핑되어야 한다 (현재 ${meshCount})`);
    assert.ok(smoothCount >= 6, `${kind} 몬스터는 각진 폴리곤 대신 부드러운 셰이딩을 써야 한다 (현재 ${smoothCount})`);

    // 시간에 따라 넓게 배회하며, 방향이 자연스럽게 바뀐다
    let maxDist = 0;
    mob.update(0, false);
    const x0 = mob.group.position.x;
    const z0 = mob.group.position.z;
    for (let ms = 600; ms <= 9000; ms += 600) {
      mob.update(ms, false);
      const d = Math.hypot(mob.group.position.x - 10, mob.group.position.z + 6);
      if (d > maxDist) maxDist = d;
    }
    const moved = Math.hypot(mob.group.position.x - x0, mob.group.position.z - z0);
    assert.ok(maxDist > 1.8 && maxDist <= 4.2, `${kind} 몬스터 자유 배회 반경(${maxDist.toFixed(2)})이 넓고 안전해야 한다`);
    assert.ok(moved > 0.25, `${kind} 몬스터가 제자리에 머물지 않아야 한다`);

    // 움직임 줄이기 시 홈 위치에 정지
    mob.update(1800, true);
    assert.equal(mob.group.position.x, 10);
    assert.equal(mob.group.position.z, -6);
  }
});

test('본섬 바닥의 구형 원형 경계선(seam)을 만드는 중복 원판(lawn·inner-lawn)이 숨겨져 길이 끊기지 않는다', () => {
  const ctx = loadScene();
  const state = vm.runInContext(`({
    lawnVisible: lawn.visible,
    innerVisible: s.getObjectByName('legacy-inner-lawn')?.visible ?? true,
    plateauVisible: s.getObjectByName('home-expanded-ground')?.visible ?? false
  })`, ctx);
  assert.equal(state.lawnVisible, false, '구형 r=22 원형 lawn 경계선 제거');
  assert.equal(state.innerVisible, false, '구형 r=11.6 내부 원판 경계선 제거');
  assert.equal(state.plateauVisible, true, '통합 home-expanded-ground가 바닥을 매끄럽게 덮어야 한다');
});
