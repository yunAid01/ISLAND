'use strict';
// UI-02c: closet cards — a swatch per outfit (colours + pattern), the worn one marked, a × to take it out.
const test = require('node:test'), assert = require('node:assert/strict');
const View = require('../../src/client/character/closet-view.js');

test('견본: 무늬마다 다른 배경, 두 색이 들어간다', () => {
  const looks = [0, 1, 2, 3, 4, 5].map(p => View.swatch('112233aabbcc' + p + '0'));
  assert.equal(new Set(looks).size, 6);
  for (const s of looks) assert.match(s, /#112233/);
  assert.match(looks[1], /#aabbcc/);
});

test('카드: 입은 옷 표시, 빼기 버튼, 모양 이름, 이상한 코드는 건너뜀', () => {
  const html = View.cards(['112233aabbcc13', 'ffffff00000000', '<script>'], '112233aabbcc13');
  assert.equal((html.match(/data-wear=/g) || []).length, 2);
  assert.match(html, /data-wear="112233aabbcc13" aria-pressed="true"/);
  assert.match(html, /data-drop="ffffff00000000"/);
  assert.match(html, /잠옷/);
  assert.doesNotMatch(html, /<script>/);
});
