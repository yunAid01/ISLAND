// ITEM-01: the one item list for server and screen, and the player's bag (`items`: id → count).
// Prices, stacks and kinds live only here. Tools are simply owned (no count); pet gear still comes
// from the voyage bits (`voyage.gear` / `voyage.worn`) until the bag owns it (UI-02a).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.Items = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  // Bag tab order (docs/RENEWAL.md §2).
  const kinds = Object.freeze(['tool', 'food', 'crop', 'fish', 'seed', 'gear', 'furniture', 'clothes', 'material'])
  const list = Object.freeze([
    // tool: `key` is the number key / `tool` index the server already uses.
    { id: 'hand', name: '빈손', kind: 'tool', key: 0 },
    { id: 'rod', name: '낚싯대', kind: 'tool', key: 1 },
    { id: 'shovel', name: '꽃삽', kind: 'tool', key: 2 },
    { id: 'can', name: '물뿌리개', kind: 'tool', key: 3 },
    { id: 'star-sword', name: '별사탕 검', kind: 'tool', key: 4 },
    { id: 'sprout-spear', name: '새싹 창', kind: 'tool', key: 5 },
    { id: 'apple', name: '사과', kind: 'food', stack: 999, price: 5, full: 10 },
    { id: 'carrot', name: '당근', kind: 'crop', stack: 99, price: 8, full: 6 },
    { id: 'strawberry', name: '딸기', kind: 'crop', stack: 99, price: 12, full: 4 },
    { id: 'tomato', name: '토마토', kind: 'crop', stack: 99, price: 14, full: 5 },
    { id: 'sunflower', name: '해바라기', kind: 'crop', stack: 99, price: 10, full: 3 },
    { id: 'pumpkin', name: '호박', kind: 'crop', stack: 99, price: 30, full: 12 },
    // Dishes cooked at home (server/domain/pantry.cjs recipes).
    { id: 'soup', name: '채소 수프', kind: 'food', stack: 20, price: 40, full: 18 },
    { id: 'jam', name: '딸기잼', kind: 'food', stack: 20, price: 45, full: 14 },
    { id: 'pie', name: '호박파이', kind: 'food', stack: 20, price: 60, full: 20 },
    { id: 'fish', name: '물고기', kind: 'fish', stack: 999, price: 15 },
    // furniture: placed inside a house (server/domain/home.cjs, BUILD-01). Shapes: client/home/furniture.js.
    { id: 'chair', name: '의자', kind: 'furniture', stack: 9, price: 20 },
    { id: 'table', name: '탁자', kind: 'furniture', stack: 9, price: 30 },
    { id: 'bed', name: '침대', kind: 'furniture', stack: 9, price: 60 },
    { id: 'rug', name: '러그', kind: 'furniture', stack: 9, price: 20 },
    { id: 'lamp', name: '스탠드', kind: 'furniture', stack: 9, price: 25 },
    { id: 'plant', name: '화분', kind: 'furniture', stack: 9, price: 15 },
    { id: 'bookshelf', name: '책장', kind: 'furniture', stack: 9, price: 45 },
    { id: 'wardrobe', name: '옷장', kind: 'furniture', stack: 9, price: 50 },
    { id: 'frame', name: '액자', kind: 'furniture', stack: 9, price: 15 },
    { id: 'clock', name: '시계', kind: 'furniture', stack: 9, price: 30 },
    { id: 'counter', name: '조리대', kind: 'furniture', stack: 9, price: 55 },
    { id: 'tank', name: '수조', kind: 'furniture', stack: 9, price: 70 },
    // yard: true = only in the front yard outside (BUILD-01 ②).
    { id: 'fence', name: '울타리', kind: 'furniture', stack: 9, price: 10, yard: true },
    { id: 'planter', name: '꽃 화분', kind: 'furniture', stack: 9, price: 20, yard: true },
    { id: 'garden-bench', name: '마당 벤치', kind: 'furniture', stack: 9, price: 40, yard: true },
    { id: 'lantern', name: '정원 등', kind: 'furniture', stack: 9, price: 35, yard: true },
    // gear: `bit` is the index in voyage.gear / voyage.worn (voyage.cjs `weapons`).
    { id: 'wood-hammer', name: '나무망치', kind: 'gear', owner: 'pet', bit: 0 },
    { id: 'star-hammer', name: '별빛 망치', kind: 'gear', owner: 'pet', bit: 1 },
    { id: 'vine-armor', name: '덩굴 갑옷', kind: 'gear', owner: 'pet', bit: 2 },
    { id: 'glacier-helm', name: '빙하 투구', kind: 'gear', owner: 'pet', bit: 3 },
    { id: 'flame-hammer', name: '불꽃 망치', kind: 'gear', owner: 'pet', bit: 4 },
    { id: 'acorn-shield', name: '도토리 방패', kind: 'gear', owner: 'pet', bit: 5 }
  ].map(Object.freeze))
  const byId = new Map(list.map(item => [item.id, item]))
  const get = id => byId.get(id) || null
  const countable = id => get(id)?.stack > 1
  const SLOTS = 40

  // Saved bag: a plain object of known, stackable ids with whole counts 1..stack.
  function valid(items) {
    if (!items || typeof items !== 'object' || Array.isArray(items) || Object.getPrototypeOf(items) !== Object.prototype) return false
    const entries = Object.entries(items)
    return entries.length <= SLOTS && entries.every(([id, n]) => countable(id) && Number.isSafeInteger(n) && n >= 1 && n <= get(id).stack)
  }
  function add(items, id, n = 1, { slots = SLOTS } = {}) {
    if (!countable(id) || !Number.isSafeInteger(n) || n < 1) return false
    const have = items[id] || 0
    if (have + n > get(id).stack) return false
    if (!have && Object.keys(items).length >= slots) return false
    items[id] = have + n
    return true
  }
  function take(items, id, n = 1) {
    if (!Number.isSafeInteger(n) || n < 1 || !((items[id] || 0) >= n)) return false
    if ((items[id] -= n) === 0) delete items[id]
    return true
  }
  // Older saves kept only a total of picked crops (`crops`); they were carrots and sunflowers.
  function upgrade(player) {
    if (player.items) return { ...player.items }
    const items = {}
    if (player.crops > 0) items.carrot = Math.min(player.crops, get('carrot').stack)
    return items
  }
  // What the bag shows, in tab order: every tool, then things the player has.
  function view(player) {
    const v = player.voyage || {}, counts = { ...(player.items || {}), apple: player.snack, fish: player.fish }
    const shown = list.flatMap(item => {
      if (item.kind === 'tool') return [{ ...item, held: item.key === (player.tool || 0) }]
      if (item.kind === 'gear') return v.gear & (1 << item.bit) ? [{ ...item, n: 1, worn: !!(v.worn & (1 << item.bit)) }] : []
      return counts[item.id] > 0 ? [{ ...item, n: counts[item.id] }] : []
    })
    return shown.sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind))
  }
  // Pet gear is (un)equipped by the voyage action `wear<bit>`; the wooden hammer is always held.
  const equipAction = id => { const item = get(id); return item?.kind === 'gear' && item.bit > 0 ? 'wear' + item.bit : null }
  // How many more of a countable item fit (apples and fish are still saved as snack / fish).
  const room = (id, have) => Math.max(0, (get(id)?.stack || 0) - (have || 0))
  return { kinds, list, get, valid, add, take, upgrade, view, equipAction, room, SLOTS }
})
