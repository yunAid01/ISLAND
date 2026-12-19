const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { test } = require('node:test')
const assert = require('node:assert/strict')
const html = readFileSync(join(__dirname, '../../public/index.html'), 'utf8')

test('채팅 열기 버튼은 다른 조작 버튼과 같은 영역에 있다', () => {
  const controls = html.match(/<footer>(.*?)<\/footer>/s)[1]
  assert.match(controls, /<button id=chatToggle\b/)
  assert.equal((html.match(/id=chatToggle\b/g) || []).length, 1)
})

test('모바일 조작판은 홈 표시줄 바깥에 있고 키보드가 열리면 채팅이 줄어든다', () => {
  assert.match(html, /<meta name=viewport[^>]*viewport-fit=cover[^>]*interactive-widget=resizes-content/)
  assert.match(html, /--dock-bottom:[^;]*env\(safe-area-inset-bottom\)/)
  assert.match(html, /#talk\{[^}]*max-height:[^}]*100dvh/)
})
