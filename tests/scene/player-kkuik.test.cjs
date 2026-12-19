'use strict';
// CHAR-01 (docs/CHARACTERS.md): both players are always 꾸익씨 — 윤꾸익 in slot 0, 박꾸익 in slot 1 —
// even with old saves whose fifth look digit chose a bear (0) or a rabbit (2).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScene } = require('../fixtures/scene.cjs');

const seen = (ctx, who, name) => vm.runInContext(`(()=>{const o=${who}.p.getObjectByName('${name}');if(!o)return false;let v=true;for(let n=o;n&&n!==${who}.p;n=n.parent)v=v&&n.visible;return v})()`, ctx);

test('old bear and rabbit saves still show the two 꾸익씨 as players', () => {
  const ctx = loadScene();
  vm.runInContext(`me.style('00000',0);other.style('11112',1)`, ctx);
  assert.ok(seen(ctx, 'me', 'wardrobe-player-yun'), '윤꾸익 model is shown for slot 0');
  assert.ok(seen(ctx, 'other', 'wardrobe-player-park'), '박꾸익 model is shown for slot 1');
  assert.equal(vm.runInContext('me.head.visible', ctx), false, 'the old animal head is hidden');
  assert.equal(vm.runInContext('other.head.visible', ctx), false);
});

test('a player without a saved look starts as their own 꾸익씨 with the character-sheet defaults', () => {
  const ctx = loadScene();
  vm.runInContext(`me.style(null,1)`, ctx);
  assert.ok(seen(ctx, 'me', 'wardrobe-player-park'));
  assert.equal(vm.runInContext(`defaultLook(0)`, ctx), vm.runInContext(`KkuikWardrobe.defaults.yun.look`, ctx));
  assert.equal(vm.runInContext(`defaultLook(1)`, ctx), vm.runInContext(`KkuikWardrobe.defaults.park.look`, ctx));
});

test('the outfit menu no longer offers to turn the player into a bear or a rabbit', () => {
  const html = require('node:fs').readFileSync('public/index.html', 'utf8');
  assert.doesNotMatch(html, /'캐릭터 곰돌이 사람 토끼'/);
});

test('a new player wears the character-sheet outfit, not the old striped default', () => {
  const ctx = loadScene();
  assert.equal(vm.runInContext(`defaultSuits(0)[0]`, ctx), vm.runInContext(`KkuikWardrobe.defaults.yun.suit`, ctx));
  assert.equal(vm.runInContext(`defaultSuits(1)[0]`, ctx), vm.runInContext(`KkuikWardrobe.defaults.park.suit`, ctx));
  assert.equal(vm.runInContext(`defaultSuits(1).length`, ctx), 2, 'the second outfit still dresses the pet');
});
