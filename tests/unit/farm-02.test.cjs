'use strict';
// FARM-02 ①②: a shared 4×4 field in the south meadow, five seeds that grow at their own pace,
// three visible stages, and nothing ever wilts. The server decides; both players see the same field.
const test = require('node:test'), assert = require('node:assert/strict');
const farm = require('../../src/server/domain/farm.cjs');
const H = require('../../src/shared/home-terrain.js');
const player = (i, tool) => { const [x, z] = farm.field[i]; return { x, z, tool, room: 0, crops: 0 }; };

test('밭은 4×4=16칸, 평평하고 걸을 수 있는 남쪽 풀밭에 있다', () => {
  assert.equal(farm.field.length, 16);
  for (const [x, z] of farm.field) {
    assert.ok(H.walkable(x, z) && H.heightAt(x, z) === 0, x + ',' + z);
    assert.ok(Math.hypot(x, z) > 24, 'outside the village');
  }
  for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++)
    assert.ok(Math.hypot(farm.field[i][0] - farm.field[j][0], farm.field[i][1] - farm.field[j][1]) >= 1.5, 'plots do not overlap');
});

test('씨앗 다섯 가지, 자라는 시간이 다 다르다', () => {
  assert.deepEqual([...farm.seeds], ['carrot', 'strawberry', 'tomato', 'sunflower', 'pumpkin']);
  const times = farm.seeds.map(k => farm.crops[k].grow);
  assert.equal(new Set(times).size >= 4, true);
  for (const k of farm.seeds) assert.ok(farm.crops[k].name && farm.crops[k].yield >= 1, k);
});

test('고른 씨앗 심기 → 물주기 → 새싹·잎·열매 → 수확', () => {
  const plots = farm.fresh(), a = player(5, 2);
  assert.equal(farm.stage(plots[5], 0), 'empty');
  assert.deepEqual(farm.act(plots, a, 'farmPlant5:tomato', 1000), { act: 'plant', crop: 'tomato' });
  assert.equal(farm.stage(plots[5], 1000), 'seed');
  assert.equal(farm.act(plots, a, 'farmPlant5:carrot', 1001), null, 'already planted');
  a.tool = 3;
  assert.deepEqual(farm.act(plots, a, 'farmWater5', 2000), { act: 'water', crop: 'tomato' });
  const grow = farm.crops.tomato.grow;
  assert.equal(farm.stage(plots[5], 2000 + grow * .2), 'sprout');
  assert.equal(farm.stage(plots[5], 2000 + grow * .7), 'leaf');
  assert.equal(farm.stage(plots[5], 2000 + grow), 'ripe');
  a.tool = 0;
  assert.equal(farm.act(plots, a, 'farmPick5', 2000 + grow - 1), null, 'not yet');
  assert.deepEqual(farm.act(plots, a, 'farmPick5', 2000 + grow), { act: 'pick', crop: 'tomato' });
  assert.equal(a.crops, farm.crops.tomato.yield);
  assert.equal(farm.stage(plots[5], 9e12), 'empty', 'never wilts, plot is free again');
});

test('씨앗 이름이 없으면 당근, 이상한 씨앗·먼 칸·잘못된 도구는 거절', () => {
  const plots = farm.fresh();
  assert.deepEqual(farm.act(plots, player(0, 2), 'farmPlant0', 1), { act: 'plant', crop: 'carrot' });
  assert.equal(farm.act(plots, player(1, 2), 'farmPlant1:rose', 1), null);
  assert.equal(farm.act(plots, player(2, 0), 'farmPlant2:carrot', 1), null);
  assert.equal(farm.act(plots, { ...player(3, 2), x: 0, z: 0 }, 'farmPlant3', 1), null);
  assert.equal(farm.act(plots, player(3, 2), 'farmPlant16', 1), null);
});

test('저장 형식: 새 형식만 유효, 옛 4칸 저장은 앞 4칸으로 옮겨 읽는다', () => {
  assert.ok(farm.valid(farm.fresh()));
  assert.equal(farm.valid([0, 0, 0, 0]), false);
  assert.equal(farm.valid(farm.fresh().map(() => [9, 0])), false);
  assert.equal(farm.valid(farm.fresh().map(() => [0, 0])), false, 'a crop needs a stamp');
  assert.ok(farm.loadable([0, 1, 5000, 0]));
  const up = farm.upgrade([0, 1, 5000, 0]);
  assert.ok(farm.valid(up));
  assert.deepEqual(up.slice(0, 4), [[-1, 0], [0, 1], [0, 5000], [-1, 0]]);
  assert.deepEqual(farm.upgrade(undefined), farm.fresh());
});
