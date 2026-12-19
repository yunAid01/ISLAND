const test = require('node:test')
const assert = require('node:assert/strict')
globalThis.BagView = require('../../src/client/bag/bag-view.js')
const { createBag, isBagKey } = require('../../src/client/bag/bag.js')
const Items = require('../../src/shared/items.js')

function session() {
  const nodes = {}
  const doc = { activeElement: { focus() { doc.activeElement = this } } }
  const dialog = {
    ownerDocument: doc,
    querySelector(id) { return nodes[id] ??= {} },
    showModal() { this.open = true; doc.activeElement = nodes['.bag-close'] },
    close() { this.open = false; this.onclose() }
  }
  const trigger = {}
  let stopped = 0, selected = -1
  const sent = []
  const bag = createBag(dialog, trigger, ['빈손','낚싯대','꽃삽','물뿌리개'],
    i => { selected = i }, () => stopped++, a => sent.push(a))
  return { doc, dialog, nodes, trigger, bag, sent, state: () => [stopped, selected] }
}

test('B ignores typing, IME, repeated keys and browser shortcuts', () => {
  const b = {code:'KeyB', target:{tagName:'BODY'}}
  assert.ok(isBagKey(b))
  for (const override of [{repeat:true}, {isComposing:true}, {ctrlKey:true}, {metaKey:true},
    {altKey:true}, {target:{isContentEditable:true}}, ...['INPUT','TEXTAREA','SELECT'].map(tagName=>({target:{tagName}}))])
    assert.ok(!isBagKey({...b, ...override}))
})

test('button and shortcut stop motion, cancel and × return focus without equipping', () => {
  const {doc,dialog,nodes,trigger,bag,state} = session()
  const before = doc.activeElement
  trigger.onclick()
  assert.ok(dialog.open)
  dialog.oncancel({preventDefault(){}})
  assert.equal(doc.activeElement, before)
  bag.open()
  nodes['.bag-close'].onclick()
  assert.equal(doc.activeElement, before)
  assert.equal(dialog.open, false)
  assert.deepEqual(state(), [2,-1])
  bag.open()
  nodes['.bag-detail'].onclick({ target: { closest: () => ({ dataset: { use: 'tool:2' } }) } })
  assert.deepEqual(state(), [3,2])
  assert.equal(dialog.open, false)
})


const click = (node, key, value) => node.onclick({ target: { closest: () => ({ dataset: { [key]: value } }) } })
const player = { snack: 3, fish: 2, items: { carrot: 5, chair: 1, 'garden-bench': 1 }, voyage: { gear: 0b11, worn: 0 } }

test('UI-02a: 탭 7개, 칸 수, 탭을 누르면 그 종류만', () => {
  const { nodes, bag } = session()
  bag.update({ snack: 3, fish: 2, bag: Items.view(player) })
  assert.equal((nodes['.bag-tabs'].innerHTML.match(/data-tab=/g) || []).length, 7)
  assert.match(nodes['.bag-count'].textContent, /^3\/40$/)
  assert.match(nodes['.bag-slots'].innerHTML, /data-slot="carrot"/)
  click(nodes['.bag-tabs'], 'tab', 'furniture')
  assert.doesNotMatch(nodes['.bag-slots'].innerHTML, /data-slot="carrot"/)
  assert.match(nodes['.bag-slots'].innerHTML, /data-slot="garden-bench"/)
  click(nodes['.bag-tabs'], 'tab', 'cook')
  assert.match(nodes['.bag-detail'].innerHTML, /data-use="cook:soup"/)
})

test('UI-02a: 칸을 고르면 그 종류의 버튼이 나오고 서버 동작을 보낸다', () => {
  const { nodes, bag, sent } = session()
  bag.update({ snack: 3, fish: 2, bag: Items.view(player) })
  click(nodes['.bag-slots'], 'slot', 'carrot')
  assert.match(nodes['.bag-detail'].innerHTML, /당근 ×5/)
  for (const use of ['eat:carrot', 'give:carrot', 'gift:carrot']) click(nodes['.bag-detail'], 'use', use)
  click(nodes['.bag-slots'], 'slot', 'star-hammer')
  click(nodes['.bag-detail'], 'use', 'wear1')
  click(nodes['.bag-slots'], 'slot', 'garden-bench')
  assert.match(nodes['.bag-detail'].innerHTML, /앞마당에 놓기/)
  click(nodes['.bag-detail'], 'use', 'place:garden-bench')
  click(nodes['.bag-detail'], 'use', 'sail1'); click(nodes['.bag-detail'], 'use', 'wear6'); click(nodes['.bag-detail'], 'use', 'place:chair:1:1')
  assert.deepEqual(sent, ['eat:carrot', 'give:carrot', 'gift:carrot', 'wear1', 'place:garden-bench'], '목록에 있는 동작만 보낸다')
  bag.update({ snack: 0, fish: 0, bag: [] })
  assert.match(nodes['.bag-detail'].innerHTML, /칸을 골라/)
})

test('UI-02a: 장착 요약과 ←→ 탭 넘기기', () => {
  const { nodes, bag, dialog } = session()
  bag.update({ snack: 0, fish: 0, bag: Items.view({ ...player, tool: 2, voyage: { gear: 0b11, worn: 0b10 } }) })
  bag.select(2)
  assert.equal(nodes['.bag-equip'].textContent, '나: 꽃삽 · 복슬이: 나무망치, 별빛 망치')
  let prevented = 0
  dialog.onkeydown({ key: 'ArrowRight', preventDefault() { prevented++ } })
  assert.match(nodes['.bag-tabs'].innerHTML, /data-tab="tool" aria-pressed="true"/)
  dialog.onkeydown({ key: 'ArrowLeft', preventDefault() { prevented++ } })
  dialog.onkeydown({ key: 'ArrowLeft', preventDefault() { prevented++ } })
  assert.match(nodes['.bag-tabs'].innerHTML, /data-tab="cook" aria-pressed="true"/)
  assert.equal(prevented, 3)
})

test('같은 가방을 반복 받으면 칸을 다시 그리지 않는다', () => {
  const { nodes, bag } = session()
  const box = nodes['.bag-slots'] ??= {}
  let html = '', writes = 0
  Object.defineProperty(box, 'innerHTML', { get: () => html, set: v => { html = v; writes++ } })
  for (let i = 0; i < 50; i++) bag.update({ snack: 3, fish: 0, bag: Items.view(player) })
  assert.equal(writes, 1)
  bag.update({ snack: 3, fish: 0, bag: Items.view({ ...player, snack: 4 }) })
  assert.equal(writes, 2)
})

test('authenticated sessions load bag assets and pick fruit independently', async () => {
  const { settings, withServer, login, sync } = require('../fixtures/staging.cjs')
  await withServer(settings, async request => {
    const users = []
    for (const name of ['park','yun']) {
      const cookie = (await login(request,name)).headers.get('set-cookie').split(';')[0]
      const view = session()
      const refresh = async changes => {
        const response = await sync(request, name, cookie, changes)
        assert.equal(response.status, 200)
        view.bag.update(await response.json())
      }
      await refresh()
      view.bag.open()
      users.push({cookie,view,refresh})
    }
    for (const path of ['src/client/bag/bag.js', 'src/client/bag/bag-view.js', 'src/client/bag/bag.css']) {
      assert.equal((await request(path)).status, 401)
      const file = await request(path, {headers:{cookie:users[0].cookie}})
      assert.equal(file.status, 200)
      assert.match(file.headers.get('content-type'), path.endsWith('js') ? /javascript/ : /css/)
    }
    await users[0].refresh({action:'fruit', x:-16, z:0})
    await users[1].refresh()
    const apples = u => Number(/data-slot="apple"[^]*?<b>(\d+)<\/b>/.exec(u.view.nodes['.bag-slots'].innerHTML)[1])
    assert.deepEqual(users.map(apples), [5,3])
  })
})
