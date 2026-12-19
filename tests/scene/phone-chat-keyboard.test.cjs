const { readFileSync } = require('node:fs')
const { test } = require('node:test')
const { runInNewContext } = require('node:vm')
const assert = require('node:assert/strict')
const html = readFileSync('public/index.html','utf8')

test('phone chat lifts above a keyboard that overlays the game viewport', () => {
  const fn=html.match(/function fitTalkViewport\(\)\{[\s\S]*?\n\}/)?.[0]
  assert.ok(fn,'the chat uses the visual viewport')
  const styles={}
  const box={hidden:false,style:{setProperty(k,v){styles[k]=v}}}
  runInNewContext(fn+';fitTalkViewport()', {talk:box,innerHeight:800,talkViewport:{height:360,offsetTop:18}})
  assert.equal(styles['--chat-lift'],'422px')
  assert.equal(styles['--chat-available'],'360px')
  assert.match(html, /bottom:calc\(var\(--dock-bottom\) \+ var\(--chat-lift/)
  assert.match(html, /#talk:not\(\[hidden\]\)\{display:flex;flex-direction:column\}/)
})

test('captain is taller while remaining on the side of the pier', () => {
  const js=readFileSync('src/client/voyage.js','utf8')
  const parts=js.match(/captain\.position\.set\(23\.05,\.08,(-?\d*\.\d+)\);captain\.rotation\.y=-\.28;captain\.scale\.setScalar\(([^)]+)\)/)
  assert.ok(parts)
  assert.ok(Number(parts[1])<=-.76)
  assert.ok(Number(parts[2])>=1.1)
})
