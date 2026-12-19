'use strict';
// UI-02d: the 도감 dialog draws the server's dex view — tabs with counts, known cards and ??? cards.
const test = require('node:test'), assert = require('node:assert/strict');
const { renderDex } = require('../../src/client/dex/dex.js');
const view = [
  { id: 'fish', name: '물고기', found: 1, entries: [{ id: 'fish-0', name: '은빛 멸치', seen: '2026-12-20' }, { id: 'fish-1', name: '???', hint: '가끔 보여요' }] },
  { id: 'pet', name: '펫', found: 0, entries: [{ id: 'pet-dragon', name: '???', hint: '데려가 봐' }] }
];

test('탭에 찾은 수/전체, 고른 탭만 칸을 그린다', () => {
  const html = renderDex(view, 'fish', []);
  assert.match(html, /물고기 1\/2/); assert.match(html, /펫 0\/1/);
  assert.match(html, /data-tab="fish" aria-pressed="true"/);
  assert.match(html, /은빛 멸치/); assert.match(html, /2026-12-20/);
  assert.match(html, /\?\?\?/); assert.match(html, /가끔 보여요/);
  assert.doesNotMatch(html, /데려가 봐/);
});

test('같이 다닌 펫은 이 기기 기록으로 채운다, 이름은 안전하게', () => {
  const html = renderDex(view, 'pet', ['dragon']);
  assert.match(html, /용용이/); assert.match(html, /펫 1\/1/);
  const odd = renderDex([{ id: 'x', name: '<u>', found: 0, entries: [{ id: 'x', name: '<i>', hint: '<s>' }] }], 'x', []);
  assert.doesNotMatch(odd, /<u>|<s>/); assert.match(odd, /&#60;s&#62;/);
});
