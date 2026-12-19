'use strict';
// CHAR-02: 꾸익씨 can wear a pinstripe pajama set (black with red stripes, notched collar,
// chest pocket, long sleeves and trousers with cuffs). Original model, no brand marks.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs');
const T = require('../../public/vendor/three.min.js');
const Outfit = require('../../src/shared/outfit-code.js');
const { createKkuikWardrobe, defaults, paintSuit } = require('../../src/client/character/wardrobe.js');
const { validSuits } = require('../../src/server/storage/progress.cjs');

const canvas = () => {
  const strokes = [];
  return { strokes, getContext: () => new Proxy({}, { get: (_, k) => (...a) => strokes.push([k, ...a]), set: (_, k, v) => { strokes.push([k, v]); return true; } }) };
};
function rig() {
  const body = new T.Group(), head = new T.Group(), coat = new T.Mesh(new T.SphereGeometry(), new T.MeshStandardMaterial());
  const arms = [new T.Group(), new T.Group()], legs = [new T.Group(), new T.Group()];
  arms[0].position.x = -.443; arms[1].position.x = .443;
  body.add(head, coat, ...arms, ...legs);
  return { body, head, coat, arms, legs };
}

test('옷 코드 규칙은 한 곳(src/shared/outfit-code.js)에서 서버·화면이 같이 쓴다', () => {
  assert.equal(Outfit.outfits.pajama, '1e1b20d7303a53');
  assert.ok(Outfit.isSuit(Outfit.outfits.pajama));
  assert.ok(validSuits([Outfit.outfits.pajama, defaults.park.suit]), 'server accepts pajamas');
  for (const bad of ['1e1b20d7303a63', '1e1b20d7303a54', '1e1b20d7303a5', 'zz1b20d7303a53']) assert.equal(Outfit.isSuit(bad), false, bad);
  assert.equal(Outfit.patternNames[5], '핀스트라이프');
  assert.equal(Outfit.cutNames[3], '잠옷');
});

test('핀스트라이프는 세로 가는 줄무늬', () => {
  const c = canvas(); c.width = 512; c.height = 256;
  paintSuit(c.getContext('2d'), Outfit.outfits.pajama);
  const vertical = c.strokes.filter(s => s[0] === 'fillRect' && s[4] === 256 && s[3] <= 4);
  assert.ok(vertical.length >= 20, 'thin full-height stripes: ' + vertical.length);
});

test('잠옷을 입으면 깃·주머니·긴소매·긴바지가 보이고, 다른 옷이면 숨는다', () => {
  const a = rig(), w = createKkuikWardrobe(T, a, 'yun', canvas);
  const count = () => { let n = 0; a.body.traverse(() => n++); return n; };
  const before = count();
  assert.ok(w.style(defaults.yun.look, Outfit.outfits.pajama));
  const pajama = a.body.getObjectByName('wardrobe-pajama');
  assert.ok(pajama && pajama.visible, 'pajama parts shown');
  for (const name of ['pajama-collar', 'pajama-pocket', 'pajama-sleeve', 'pajama-trouser']) assert.ok(a.body.getObjectByName(name), name);
  for (const arm of a.arms) assert.ok(arm.children.some(c => c.name === 'pajama-sleeve' && c.visible), 'sleeve on each arm');
  for (const leg of a.legs) assert.ok(leg.children.some(c => c.name === 'pajama-trouser' && c.visible), 'trouser on each leg');
  assert.equal(a.body.getObjectByName('wardrobe-skirt').visible, false);
  assert.ok(w.style(defaults.yun.look, defaults.yun.suit));
  assert.equal(pajama.visible, false);
  for (const arm of a.arms) assert.ok(arm.children.every(c => c.name !== 'pajama-sleeve' || !c.visible));
  assert.equal(count(), before, 'no meshes created per change');
});

test('옷장 메뉴에서 잠옷을 고를 수 있다', () => {
  const html = fs.readFileSync('public/index.html', 'utf8');
  assert.match(html, /<option>잠옷<\/option>/);
  assert.match(html, /<option>핀스트라이프<\/option>/);
  assert.match(html, /id=pajamaWear/);
});
