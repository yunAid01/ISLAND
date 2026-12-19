'use strict';
// HOME-DETAIL ②: the home island's ground uses the shared painted textures
// (grass on the lawn and the expanded plateau, sand on the beach, layered soil on cliff sides and walls).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScene } = require('../fixtures/scene.cjs');

test('집 섬 바닥은 공용 땅 질감(풀·모래·흙)을 쓴다', () => {
  const ctx = loadScene();
  const name = expr => vm.runInContext(`(${expr})?.name`, ctx);
  assert.equal(name('lawn.material.map'), 'ground-grass');
  assert.equal(name('beach.material.map'), 'ground-sand');
  const plateau = `s.getObjectByName('home-expanded-ground').material`;
  assert.equal(name(plateau + '[0].map'), 'ground-grass', 'plateau top');
  assert.equal(name(plateau + '[1].map'), 'ground-soil', 'plateau cliff side');
  const walls = vm.runInContext(`(()=>{const out=[];s.traverse(o=>{if(/-retaining-wall$/.test(o.name))out.push(o.material.map?.name)});return out.join(',')})()`, ctx);
  assert.ok(walls.length && walls.split(',').every(n => n === 'ground-soil'), 'retaining walls: ' + walls);
});
