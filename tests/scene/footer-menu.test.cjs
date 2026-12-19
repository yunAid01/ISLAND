'use strict';
// UI-02b: footer shrinks to 4 core buttons (chat, contextual use, bag, menu) while
// every other action lives inside dialog#menu with its original id preserved.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const html = readFileSync(join(__dirname, '../../public/index.html'), 'utf8');

test('UI-02b: 하단 footer는 4개 핵심 버튼(채팅·사용·가방·메뉴)만 둔다', () => {
  const footer = html.match(/<footer>(.*?)<\/footer>/s)[1];
  const buttons = footer.match(/<button\b/g) || [];
  assert.equal(buttons.length, 4, 'footer button count: ' + buttons.length);
  for (const id of ['chatToggle', 'use', 'bagButton', 'menuButton']) {
    assert.match(footer, new RegExp(`id=["']?${id}\\b`), 'missing footer button: ' + id);
  }
});

test('UI-02b: dialog#menu 안에 기존 기능 버튼이 원래 id 그대로 들어 있다', () => {
  const menuMatch = html.match(/<dialog[^>]*id=["']?menu["']?[^>]*>(.*?)<\/dialog>/s);
  assert.ok(menuMatch, 'dialog#menu exists');
  const body = menuMatch[1];
  for (const id of ['openJournal', 'openCare', 'openCrew', 'plant', 'seedButton', 'love', 'viewToggle', 'soundToggle']) {
    assert.match(body, new RegExp(`id=["']?${id}\\b`), 'missing menu button: ' + id);
  }
});
