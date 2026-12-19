// LAVA-01: 용암섬 초대형 흑요석 화산 랜드마크(용암 흐름·분화·지진) + 무서운 드래곤 보스·드레이크 몬스터.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const {
  createLavaVolcano,
  createLavaDragonBoss,
  createLavaDrake,
} = require('../../src/client/landmark/lava-volcano.js');

test('초대형 화산 랜드마크는 용암섬 북서쪽 해안에 10유닛 이상 우뚝 서며 주요 지점을 막지 않는다', () => {
  const island = new T.Group();
  const volcano = createLavaVolcano(T, island);
  assert.equal(volcano.group.parent, island);
  assert.equal(volcano.group.name, 'landmark:lava-volcano');
  const box = new T.Box3().setFromObject(volcano.group);
  assert.ok(box.max.y >= 10, `초대형 랜드마크 높이(${box.max.y.toFixed(2)})는 10 이상이어야 한다`);
  // 연못·낚시터·보스·몹·선착장·전망대·기존 해안 화구와 겹치지 않는다.
  for (const [px, pz] of [
    [14, -11.35], [14, -8], [17, 0], [21, 0], [24, 0],
    [8, -6], [10, 7], [20.3, -5.6], [21.2, -13.1],
  ]) {
    const d = Math.hypot(volcano.group.position.x - px, volcano.group.position.z - pz);
    assert.ok(d > 7, `지점 (${px},${pz})와 거리(${d.toFixed(2)})가 충분히 떨어져야 한다`);
  }
});

test('화산은 용암 강이 흐르고 주기적으로 폭발하며, 분화 중에만 부드러운 지진(tremor)이 발생한다', () => {
  const volcano = createLavaVolcano(T, new T.Group());
  const rivers = [];
  const bombs = [];
  volcano.group.traverse(o => {
    if (o.name === 'lava-river') rivers.push(o);
    if (o.name === 'lava-bomb') bombs.push(o);
  });
  assert.ok(rivers.length >= 2, '흐르는 용암 강이 2줄기 이상 있어야 한다');
  assert.ok(bombs.length >= 6, '분화 시 솟아오르는 용암탄이 6개 이상 있어야 한다');

  // 평상시(t=1081ms)에는 지진이 없고, 분화 피크(t=6000ms)에는 분화 강도와 지진이 동작한다.
  volcano.update(1081, false);
  const calm = volcano.tremor(1081, false);
  assert.equal(calm.x, 0);
  assert.equal(calm.y, 0);
  assert.equal(calm.z, 0);

  volcano.update(6000, false);
  assert.ok(volcano.eruption(6000, false) > 0.5, '분화 피크(6초)에는 강도가 0.5 초과');
  const quake = volcano.tremor(6000, false);
  assert.ok(Math.hypot(quake.x, quake.y, quake.z) > 0.01, '분화 중 지진 오프셋이 발생해야 한다');
  assert.ok(Math.hypot(quake.x, quake.y, quake.z) < 0.35, '지진은 화면이 과하게 튀지 않는 부드러운 범위여야 한다');
  assert.ok(bombs.some(b => b.visible && b.position.y > 9), '분화 중 용암탄이 화구 위로 솟아오른다');

  // 움직임 줄이기(still=true) 설정이면 지진과 분화가 멈춘다.
  const reduced = volcano.tremor(6000, true);
  assert.equal(reduced.x, 0);
  assert.equal(reduced.y, 0);
  assert.equal(reduced.z, 0);
  assert.equal(volcano.eruption(6000, true), 0);
});

test('용암섬 보스는 날개·꼬리·뿔·용암 코어를 갖춘 무서운 드래곤이며 부드럽게 움직인다', () => {
  const root = new T.Group();
  const boss = createLavaDragonBoss(T, root);
  assert.equal(root.name, 'lava-dragon-boss');
  const wings = [];
  let tail = null;
  let core = null;
  let horns = 0;
  root.traverse(o => {
    if (o.name === 'dragon-boss-wing') wings.push(o);
    if (o.name === 'dragon-boss-tail') tail = o;
    if (o.name === 'dragon-boss-core') core = o;
    if (o.name === 'dragon-boss-horn') horns++;
  });
  assert.equal(wings.length, 2, '드래곤 보스는 좌우 날개가 있어야 한다');
  assert.ok(tail, '드래곤 보스는 꼬리가 있어야 한다');
  assert.ok(core, '드래곤 보스는 빛나는 용암 코어가 있어야 한다');
  assert.ok(horns >= 2, '드래곤 보스는 뿔이 있어야 한다');

  boss.update(0, false);
  const w0 = wings[0].rotation.z;
  const t0 = tail.rotation.y;
  boss.update(650, false);
  assert.notEqual(wings[0].rotation.z, w0, '보스 날개가 펄럭여야 한다');
  assert.notEqual(tail.rotation.y, t0, '보스 꼬리가 흔들려야 한다');
});

test('용암섬 일반 몬스터(salamander·golem)도 날개·뿔이 달린 드래곤 계열로 렌더링된다', () => {
  for (const kind of ['salamander', 'golem']) {
    const parent = new T.Group();
    const drake = createLavaDrake(T, parent, kind);
    assert.equal(drake.group.parent, parent);
    let wings = 0, horns = 0;
    drake.group.traverse(o => {
      if (o.name === 'drake-wing') wings++;
      if (o.name === 'drake-horn') horns++;
    });
    assert.equal(wings, 2, `${kind} 드레이크는 날개 2개가 있어야 한다`);
    assert.ok(horns >= 2, `${kind} 드레이크는 뿔이 있어야 한다`);
    drake.update(0, false);
    const y0 = drake.group.children[0].position.y;
    drake.update(420, false);
    assert.notEqual(drake.group.children[0].position.y, y0, `${kind} 드레이크가 부드럽게 숨쉬듯 움직여야 한다`);
  }
});
