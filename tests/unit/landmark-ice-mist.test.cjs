// ICE-03 & MIST-01: 얼음섬 초대형 빙하 궁전·오로라·극지 야생동물·서리 보스 + 안개섬 다채로운 꽃·야광버섯·찹쌀떡 다람쥐 + 4개 섬 보스 아레나 리뉴얼.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const {
  createIcePalace,
  createIceBoss,
  createMistSquirrelGrove,
  createBossArena,
} = require('../../src/client/landmark/ice-and-mist.js');

test('얼음섬 초대형 빙하 궁전은 높이 11 이상이며 오로라·펭귄·북극곰·눈토끼가 살아 움직인다', () => {
  const island = new T.Group();
  const palace = createIcePalace(T, island);
  assert.equal(palace.group.parent, island);
  assert.equal(palace.group.name, 'landmark:ice-palace');
  const box = new T.Box3().setFromObject(palace.group);
  assert.ok(box.max.y >= 11, `빙하 궁전 높이(${box.max.y.toFixed(2)})는 11 이상이어야 한다`);

  // 기존 얼음 종탑·연못·낚시터·보스·몹·선착장과 겹치지 않는다.
  for (const [px, pz] of [
    [17.6, 6.6], [14, -11.35], [14, -8], [17, 0], [21, 0], [24, 0], [11, -7], [9, 6],
  ]) {
    const d = Math.hypot(palace.group.position.x - px, palace.group.position.z - pz);
    assert.ok(d > 7, `지점 (${px},${pz})와 거리(${d.toFixed(2)})가 충분히 떨어져야 한다`);
  }

  let aurora = null, penguins = 0, bears = 0, hares = 0;
  let samplePenguin = null;
  palace.group.traverse(o => {
    if (o.name === 'ice-aurora') aurora = o;
    if (o.name === 'ice-penguin') { penguins++; samplePenguin ||= o; }
    if (o.name === 'ice-polar-bear') bears++;
    if (o.name === 'ice-hare') hares++;
  });
  assert.ok(aurora, '오로라 리본이 있어야 한다');
  assert.ok(penguins >= 4, '펭귄 무리가 4마리 이상 있어야 한다');
  assert.ok(bears >= 2, '북극곰 가족(2마리 이상)이 있어야 한다');
  assert.ok(hares >= 2, '눈토끼가 2마리 이상 있어야 한다');

  palace.update(0, false);
  const r0 = samplePenguin.rotation.z;
  palace.update(700, false);
  assert.notEqual(samplePenguin.rotation.z, r0, '펭귄이 뒤뚱뒤뚱 움직여야 한다');
  assert.ok(aurora.material.uniforms.uSeconds.value > 0, '오로라 셰이더가 흘러야 한다');
  palace.update(700, true);
  assert.equal(aurora.material.uniforms.uSeconds.value, 0, '움직임 줄이기 설정 시 오로라가 멈춘다');
});

test('얼음섬 보스는 빙하 결정 코어와 뿔·양팔을 갖춘 서리 수호수로 부드럽게 움직인다', () => {
  const root = new T.Group();
  const boss = createIceBoss(T, root);
  assert.equal(root.name, 'ice-crystal-boss');
  let core = null, horns = 0, arms = [];
  root.traverse(o => {
    if (o.name === 'ice-boss-core') core = o;
    if (o.name === 'ice-boss-horn') horns++;
    if (o.name === 'ice-boss-arm') arms.push(o);
  });
  assert.ok(core, '서리 보스 결정 코어가 있어야 한다');
  assert.ok(horns >= 3, '서리 보스 결정 뿔이 3개 이상 있어야 한다');
  assert.equal(arms.length, 2, '서리 보스 팔이 2개 있어야 한다');

  boss.update(0, false);
  const a0 = arms[0].rotation.x;
  boss.update(800, false);
  assert.notEqual(arms[0].rotation.x, a0, '서리 보스 팔이 움직여야 한다');
});

test('안개섬 다람쥐 숲은 다채로운 꽃·야광버섯·등불과 통통 튀는 찹쌀떡 다람쥐 4마리가 있다', () => {
  const island = new T.Group();
  const grove = createMistSquirrelGrove(T, island);
  assert.equal(grove.group.parent, island);
  assert.equal(grove.group.name, 'mist-squirrel-grove');

  let squirrels = 0, mushrooms = 0, flowers = 0, lanterns = 0;
  let sampleSq = null;
  grove.group.traverse(o => {
    if (o.name === 'mist-squirrel') { squirrels++; sampleSq ||= o; }
    if (o.name === 'mist-mushroom') mushrooms++;
    if (o.name === 'mist-flower') flowers++;
    if (o.name === 'mist-float-lantern') lanterns++;
  });
  assert.ok(squirrels >= 4, '찹쌀떡 다람쥐가 4마리 이상 있어야 한다');
  assert.ok(mushrooms >= 5, '야광 버섯이 5개 이상 있어야 한다');
  assert.ok(flowers >= 10, '다채로운 꽃이 10송이 이상 있어야 한다');
  assert.ok(lanterns >= 5, '떠다니는 등불이 5개 이상 있어야 한다');

  grove.update(0, false);
  const y0 = sampleSq.position.y;
  grove.update(350, false);
  assert.notEqual(sampleSq.position.y, y0, '다람쥐가 통통 튀어야 한다');
});

test('4개 원정 섬의 보스 자리(17,0)가 각 섬 테마에 맞는 전투 아레나로 리뉴얼된다', () => {
  for (const id of [1, 2, 3, 4]) {
    const island = new T.Group();
    const arena = createBossArena(T, island, id);
    assert.equal(arena.group.parent, island);
    assert.equal(arena.group.name, `boss-arena-${id}`);
    assert.equal(arena.group.position.x, 17);
    assert.equal(arena.group.position.z, 0);
    arena.update(500, false);
    arena.update(500, true);
  }
});
