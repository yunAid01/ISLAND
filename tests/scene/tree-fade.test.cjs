'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScene } = require('../fixtures/scene.cjs');

// The camera looks from +z, so a tree just south of the player hides them.
test('a tree in front of the player fades and comes back once the player moves on', () => {
  const ctx = loadScene();
  const at = (x, z) => vm.runInContext(`canopies.find(c=>Math.hypot(c.x-(${x}),c.z-(${z}))<.1)`, ctx);
  const deckTree = at(13.42, -6.19), behind = at(13.32, -8.47), orchard = at(-16, 1.9);
  assert.ok(deckTree && behind && orchard, 'deck and orchard trees are registered');
  const opacity = tree => tree.parts.map(m => m.material.opacity);
  const fade = (x, z, frames, hidden = false) => { for (let i = 0; i < frames; i++) ctx.fadeCanopies(x, z, .05, hidden); };

  fade(14, -7, 30);
  assert.ok(opacity(deckTree).every(o => o < .4), 'tree between camera and fishing deck fades');
  assert.ok(deckTree.parts.every(m => m.material.transparent && !m.material.depthWrite));
  assert.ok(opacity(behind).every(o => o === 1), 'tree behind the player stays solid');
  assert.ok(opacity(orchard).every(o => o === 1), 'far tree stays solid');

  fade(0, 2, 30);
  assert.ok(opacity(deckTree).every(o => o === 1), 'tree returns once the player leaves');
  assert.ok(deckTree.parts.every(m => !m.material.transparent && m.material.depthWrite));

  fade(-16, 0, 30, true);
  assert.ok(opacity(orchard).every(o => o === 1), 'indoors or away from the island nothing fades');
});

test('a fading crown swaps only its own instances and restores them on exit', () => {
  const ctx = loadScene();
  assert.equal(vm.runInContext(`(()=>{
    const tree=canopies.find(c=>c.instances.length && Math.abs(c.x)>6)
    const entry=tree.instances[0], m=new T.Matrix4()
    const read=()=>{foliage.getMatrixAt(entry.i,m);return m.elements[0]}
    const initial=read()
    fadeCanopies(tree.x,tree.z-1,1,false)
    if(!entry.proxy.visible||read()!==0)return false
    fadeCanopies(tree.x,tree.z-1,1,true)
    return initial>0&&!entry.proxy.visible&&Math.abs(read()-initial)<.00001
  })()`,ctx),true)
})

test('VIEW-02: 확장 풀밭 나무도 카메라와 플레이어 사이에 있으면 흐려지고 벗어나면 돌아온다', () => {
  const ctx = loadScene();
  const res = vm.runInContext(`(()=>{
    const tree = canopies.find(c => Math.hypot(c.x - (-12), c.z - 32) < .1)
    if (!tree) return { found: false }
    const entry = tree.instances[0], m = new T.Matrix4()
    const read = () => { (entry.mesh || foliage).getMatrixAt(entry.i, m); return m.elements[0] }
    const before = read()
    for (let i = 0; i < 30; i++) fadeCanopies(-12, 30.5, .05, false)
    const fadedOp = tree.parts.every(p => p.material.opacity < .4)
    const hiddenInst = read() === 0 && entry.proxy.visible
    for (let i = 0; i < 30; i++) fadeCanopies(0, 2, .05, false)
    const restoredOp = tree.parts.every(p => p.material.opacity === 1)
    const restoredInst = Math.abs(read() - before) < .0001 && !entry.proxy.visible
    return { found: true, fadedOp, hiddenInst, restoredOp, restoredInst }
  })()`, ctx);
  assert.deepEqual({ ...res }, { found: true, fadedOp: true, hiddenInst: true, restoredOp: true, restoredInst: true });
});
