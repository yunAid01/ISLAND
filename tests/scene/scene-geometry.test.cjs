'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScene } = require('../fixtures/scene.cjs');

test('repeated scenery parts share one geometry per shape', () => {
  const ctx = loadScene();
  const { meshes, geometries } = vm.runInContext(`(()=>{const g=new Set();let n=0;s.traverse(o=>{if(o.isMesh){n++;g.add(o.geometry)}});return {meshes:n,geometries:g.size}})()`, ctx);
  assert.ok(meshes > 1500, 'the full island is built: ' + meshes);
  assert.ok(geometries < meshes / 5, `${geometries} geometries for ${meshes} meshes`);
  assert.equal(vm.runInContext('ball(0,0,0,0,1).geometry===ball(0,1,1,1,2).geometry', ctx), true);
  assert.equal(vm.runInContext('box(0,0,0,0,1,2,3).geometry===box(0,5,5,5,1,2,3).geometry', ctx), true);
  assert.equal(vm.runInContext('box(0,0,0,0,1,2,3).geometry===box(0,0,0,0,1,2,4).geometry', ctx), false);
});

test('reshaped ground keeps its own geometry', () => {
  const ctx = loadScene();
  assert.equal(vm.runInContext("cyl(0,0,0,0,22,.45,22.5,160).geometry===lawn.geometry", ctx), false);
  assert.equal(vm.runInContext("beach.geometry===lawn.geometry", ctx), false);
});
