// AMAZON-01: 아마존 강섬 초대형 거대 나무 랜드마크(흐르는 강·폭포·덩굴) + 살아 숨쉬는 야생동물(앵무새·큰부리새·모르포 나비·카피바라·분홍 돌고래) + 정글 보스.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const {
  createAmazonGreatTree,
  createAmazonWildlife,
  createAmazonBoss,
} = require('../../src/client/landmark/amazon-rainforest.js');

test('아마존 거대 나무 랜드마크는 높이 10 이상 우뚝 서며 주요 지점을 막지 않는다', () => {
  const island = new T.Group();
  const tree = createAmazonGreatTree(T, island);
  assert.equal(tree.group.parent, island);
  assert.equal(tree.group.name, 'landmark:amazon-great-tree');
  const box = new T.Box3().setFromObject(tree.group);
  assert.ok(box.max.y >= 10, `거대 나무 높이(${box.max.y.toFixed(2)})는 10 이상이어야 한다`);

  // 줄기 중심은 막히고 주변 통로는 지나갈 수 있다.
  const { x, z } = tree.group.position;
  assert.equal(tree.blocks(x, z), true, '거대 나무 중심 줄기는 막혀야 한다');
  assert.equal(tree.blocks(x + 3.2, z), false, '나무 바깥쪽은 지나갈 수 있어야 한다');

  // 연못·낚시터·보스·몹(덩굴 새싹·도토리 딱정벌레)·선착장과 겹치지 않는다.
  for (const [px, pz] of [
    [14, -11.35], [14, -8], [17, 0], [21, 0], [24, 0], [9, -7], [8, 6],
  ]) {
    assert.equal(tree.blocks(px, pz), false, `지점 (${px},${pz})가 나무에 막히면 안 된다`);
    const d = Math.hypot(x - px, z - pz);
    assert.ok(d > 5.2, `지점 (${px},${pz})와 거리(${d.toFixed(2)})가 충분히 떨어져야 한다`);
  }
});

test('아마존 거대 나무에는 GLSL로 흐르는 강물과 폭포·흔들리는 덩굴이 있다', () => {
  const tree = createAmazonGreatTree(T, new T.Group());
  const rivers = [];
  const vines = [];
  tree.group.traverse(o => {
    if (o.name === 'amazon-river') rivers.push(o);
    if (o.name === 'amazon-vine') vines.push(o);
  });
  assert.ok(rivers.length >= 1, '흐르는 아마존 강 메쉬가 있어야 한다');
  assert.ok(vines.length >= 4, '흔들리는 덩굴이 4줄기 이상 있어야 한다');

  tree.update(0, false);
  const v0 = vines[0].rotation.z;
  tree.update(1200, false);
  assert.notEqual(vines[0].rotation.z, v0, '덩굴이 부드럽게 흔들려야 한다');
  assert.ok(rivers[0].material.uniforms.uSeconds.value > 0, '강물 셰이더 시간이 흘러야 한다');

  tree.update(1200, true);
  assert.equal(rivers[0].material.uniforms.uSeconds.value, 0, '움직임 줄이기 설정 시 강물 흐름이 멈춘다');
});

test('아마존 야생동물(앵무새·큰부리새·나비·카피바라·분홍 돌고래)이 살아 숨쉬며 움직인다', () => {
  const island = new T.Group();
  const wild = createAmazonWildlife(T, island);
  assert.equal(wild.group.parent, island);
  assert.equal(wild.group.name, 'amazon-wildlife');

  const counts = { parrot: 0, toucan: 0, butterfly: 0, capybara: 0, frog: 0, dolphin: 0 };
  let sampleParrot = null;
  let sampleButterfly = null;
  wild.group.traverse(o => {
    if (o.name === 'amazon-parrot') { counts.parrot++; sampleParrot ||= o; }
    if (o.name === 'amazon-toucan') counts.toucan++;
    if (o.name === 'amazon-butterfly') { counts.butterfly++; sampleButterfly ||= o; }
    if (o.name === 'amazon-capybara') counts.capybara++;
    if (o.name === 'amazon-frog') counts.frog++;
    if (o.name === 'amazon-dolphin') counts.dolphin++;
  });
  assert.ok(counts.parrot >= 2, '앵무새가 2마리 이상 있어야 한다');
  assert.ok(counts.toucan >= 1, '큰부리새가 있어야 한다');
  assert.ok(counts.butterfly >= 6, '모르포 나비가 6마리 이상 있어야 한다');
  assert.ok(counts.capybara >= 2, '카피바라 가족(2마리 이상)이 있어야 한다');
  assert.ok(counts.frog >= 2, '개구리가 2마리 이상 있어야 한다');
  assert.ok(counts.dolphin >= 1, '아마존 분홍 돌고래가 있어야 한다');

  wild.update(0, false);
  const p0 = sampleParrot.position.x;
  const b0 = sampleButterfly.position.y;
  wild.update(900, false);
  assert.notEqual(sampleParrot.position.x, p0, '앵무새가 하늘을 선회해야 한다');
  assert.notEqual(sampleButterfly.position.y, b0, '나비가 팔랑거리며 날아야 한다');
});

test('아마존 정글 보스는 덩굴 갈기와 꼬리를 갖춘 야생 수호수로 부드럽게 움직인다', () => {
  const root = new T.Group();
  const boss = createAmazonBoss(T, root);
  assert.equal(root.name, 'amazon-jungle-boss');
  let tail = null;
  root.traverse(o => {
    if (o.name === 'jungle-boss-tail') tail = o;
  });
  assert.ok(tail, '정글 보스 꼬리가 있어야 한다');
  boss.update(0, false);
  const t0 = tail.rotation.y;
  boss.update(700, false);
  assert.notEqual(tail.rotation.y, t0, '정글 보스 꼬리가 부드럽게 흔들려야 한다');
});
