const test = require('node:test')
const assert = require('node:assert/strict')
const { createBag, isBagKey } = require('../../src/client/bag/bag.js')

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
  const bag = createBag(dialog, trigger, ['빈손','낚싯대','꽃삽','물뿌리개'],
    i => { selected = i }, () => stopped++)
  return { doc, dialog, nodes, trigger, bag, state: () => [stopped, selected] }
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
  nodes['[data-tool="2"]'].onclick()
  assert.deepEqual(state(), [3,2])
  assert.equal(dialog.open, false)
})

test('only own item counts update, including zero, while two bags are open', () => {
  const a = session(), b = session()
  a.bag.open(); b.bag.open()
  a.bag.update({snack:5,fish:2,peer:{snack:99,fish:99}})
  b.bag.update({snack:1,fish:6})
  a.bag.update({snack:0,fish:12})
  const counts = s => ['.bag-apples','.bag-fish'].map(k=>String(s.nodes[k].textContent))
  assert.deepEqual(counts(a), ['0','12'])
  assert.deepEqual(counts(b), ['1','6'])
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
    for (const ext of ['js','css']) {
      const path = 'src/client/bag/bag.' + ext
      assert.equal((await request(path)).status, 401)
      const file = await request(path, {headers:{cookie:users[0].cookie}})
      assert.equal(file.status, 200)
      assert.match(file.headers.get('content-type'), ext === 'js' ? /javascript/ : /css/)
    }
    await users[0].refresh({action:'fruit', x:-16, z:0})
    await users[1].refresh()
    assert.deepEqual(users.map(u=>Number(u.view.nodes['.bag-apples'].textContent)), [5,3])
  })
})

test('동일한 재고를 반복 받으면 당근 DOM을 다시 쓰지 않고 변경된 수량만 반영한다', () => {
  const {nodes, bag} = session()
  const crop = nodes['.bag-crops'] ??= {}
  let value = '없음', writes = 0
  Object.defineProperty(crop, 'textContent', {
    get: () => value,
    set: next => { value = String(next); writes++ }
  })
  const crops = list => ({snack:3,fish:0,bag:[{id:'hand',kind:'tool',n:undefined},...list]})
  for (let i = 0; i < 100; i++) bag.update(crops([]))
  assert.equal(writes, 0)
  // ITEM-01: crops are listed by kind from the server's `bag` view.
  const two = crops([{id:'carrot',name:'당근',kind:'crop',n:2},{id:'tomato',name:'토마토',kind:'crop',n:1}])
  bag.update(two)
  bag.update(two)
  assert.equal(value, '당근 2 · 토마토 1')
  assert.equal(writes, 1)
  bag.update(crops([]))
  assert.equal(value, '없음')
  assert.equal(writes, 2)
})

test('ITEM-01 ②: 복슬이 장비가 내 가방에 보이고, 가방에서 바로 장착·해제한다', () => {
  const sent = []
  const nodes = {}, doc = { activeElement: { focus() {} } }
  const dialog = { ownerDocument: doc, querySelector: id => nodes[id] ??= {}, showModal() { this.open = true }, close() { this.open = false; this.onclose() } }
  const bag = createBag(dialog, {}, ['빈손'], () => {}, () => {}, action => sent.push(action))
  const gear = [{ id: 'wood-hammer', name: '나무망치', kind: 'gear', bit: 0, n: 1, worn: false },
    { id: 'star-hammer', name: '별빛 망치', kind: 'gear', bit: 1, n: 1, worn: true }]
  bag.update({ snack: 1, fish: 0, bag: gear })
  const box = nodes['.bag-gear']
  assert.match(box.innerHTML, /별빛 망치/)
  assert.match(box.innerHTML, /장착 중/)
  assert.doesNotMatch(box.innerHTML, /data-gear="wood-hammer"/, '기본 망치는 늘 들고 있어서 버튼이 없다')
  let writes = 0, html = box.innerHTML
  Object.defineProperty(box, 'innerHTML', { get: () => html, set: v => { html = v; writes++ } })
  bag.update({ snack: 1, fish: 0, bag: gear })
  assert.equal(writes, 0, '같은 장비면 다시 그리지 않는다')
  box.onclick({ target: { closest: () => ({ dataset: { gear: 'star-hammer' } }) } })
  assert.deepEqual(sent, ['wear1'])
  bag.update({ snack: 1, fish: 0, bag: [] })
  assert.match(html, /아직 없어/)
})

test('FARM-02 ③: 가방에서 먹기·복슬이 주기·요리 버튼이 서버 동작을 보낸다', () => {
  const sent = [], nodes = {}, doc = { activeElement: { focus() {} } }
  const dialog = { ownerDocument: doc, querySelector: id => nodes[id] ??= {}, showModal() {}, close() {} }
  const bag = createBag(dialog, {}, ['빈손'], () => {}, () => {}, a => sent.push(a))
  bag.update({ snack: 0, fish: 0, bag: [{ id: 'carrot', name: '당근', kind: 'crop', n: 2 }, { id: 'pie', name: '호박파이', kind: 'food', n: 1 }] })
  const food = nodes['.bag-food'].innerHTML
  assert.match(food, /당근 <b>2<\/b>/); assert.match(food, /data-use="give:pie"/)
  const click = (box, use) => nodes[box].onclick({ target: { closest: () => ({ dataset: { use } }) } })
  click('.bag-food', 'eat:carrot'); click('.bag-food', 'give:pie'); click('.bag-cook', 'cook:soup'); click('.bag-cook', 'sail1')
  assert.deepEqual(sent, ['eat:carrot', 'give:pie', 'cook:soup'], '먹기·주기·요리 말고는 보내지 않는다')
  bag.update({ snack: 0, fish: 0, bag: [] })
  assert.match(nodes['.bag-food'].innerHTML, /밭에서 키워/)
})

test('BUILD-01: 가방의 가구 칸에서 놓기를 누르면 place:<id>를 보낸다', () => {
  const sent = [], nodes = {}, doc = { activeElement: { focus() {} } }
  const dialog = { ownerDocument: doc, querySelector: id => nodes[id] ??= {}, showModal() {}, close() {} }
  const bag = createBag(dialog, {}, ['빈손'], () => {}, () => {}, a => sent.push(a))
  bag.update({ snack: 0, fish: 0, bag: [{ id: 'chair', name: '의자', kind: 'furniture', n: 2 }] })
  assert.match(nodes['.bag-furn'].innerHTML, /의자 <b>2<\/b>/)
  const click = use => nodes['.bag-furn'].onclick({ target: { closest: () => ({ dataset: { use } }) } })
  click('place:chair'); click('place:chair:1:1')
  assert.deepEqual(sent, ['place:chair'], '칸은 화면이 정한다')
  bag.update({ snack: 0, fish: 0, bag: [] })
  assert.match(nodes['.bag-furn'].innerHTML, /섬 가게/)
})
