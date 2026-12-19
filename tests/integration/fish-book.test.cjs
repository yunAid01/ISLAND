'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { names, species, fishHints } = require('../../src/server/domain/voyage.cjs')
const { withServer, login, sync } = require('../fixtures/staging.cjs')

test('every undiscovered fish has a hint saying how often it bites and what to look for', () => {
  assert.equal(fishHints.length, species.length)
  const often = ['자주', '가끔', '아주 드물게']
  fishHints.forEach((hint, i) => {
    assert.ok(hint.startsWith(often[i % 3] + ' 보여요 · '), hint)
    assert.ok(!hint.includes(species[i]), 'the hint must not give the name away: ' + hint)
  })
  assert.equal(new Set(fishHints).size, fishHints.length)
})

test('players receive the hints with the journal guide when they arrive', { timeout: 12000 }, async () => {
  await withServer({ KKUIK_DEPLOYMENT: 'voyage-preview' }, async request => {
    const cookie = (await login(request, 'yun')).headers.get('set-cookie').split(';')[0]
    const first = await (await sync(request, 'yun', cookie, { join: true })).json()
    assert.deepEqual(first.expedition.guide.hints, fishHints)
  })
})

test('the journal shows the hint in place of an undiscovered fish', () => {
  const ctx = require('../fixtures/scene.cjs').loadScene()
  ctx.journalGuide = { names, species, hints: fishHints, weapons: [] }
  const lines = require('node:vm').runInContext(`
    voyage.update({now:Date.now(),expedition:{land:0,arrive:0,letters:[],worn:0,gear:0,book:1,tank:0,catch:0,guide:journalGuide}})
    openJournal.onclick()
    journal.children.filter(n=>n.tag==='details').find(n=>n.children[0].textContent.includes('도감')).children.map(n=>n.textContent)`, ctx)
  assert.ok(lines.includes('일반 · ' + species[0]), 'a caught fish shows its name')
  assert.ok(lines.includes('희귀 · ❔ ' + fishHints[1]), 'an undiscovered fish shows its hint')
  assert.ok(!lines.some(l => l.includes(species[1])), 'the undiscovered name stays hidden')
})
