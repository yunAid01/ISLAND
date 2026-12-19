// UI-02a: the tabbed bag's logic, kept apart from the page so it can be tested.
// Input is the server's Items.view list; every button is an action the server checks again
// (place: the page adds the cell in front of me; tool:<n> is handled on the page).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(() => require('../../shared/items.js'))
  else root.BagView = make(() => root.Items) // items.js loads later in the page: look it up when used
})(typeof globalThis === 'object' ? globalThis : this, function (items) {
  'use strict'
  const tabs = Object.freeze([
    { id: 'all', name: '전체' }, { id: 'tool', name: '도구' }, { id: 'food', name: '먹을 것' }, { id: 'fish', name: '물고기' },
    { id: 'gear', name: '장비' }, { id: 'furniture', name: '가구' }, { id: 'cook', name: '요리' }
  ].map(Object.freeze))
  const icons = {
    hand: '✋', rod: '🎣', shovel: '🌷', can: '🚿', 'star-sword': '⭐', 'sprout-spear': '🌱',
    apple: '🍎', carrot: '🥕', strawberry: '🍓', tomato: '🍅', sunflower: '🌻', pumpkin: '🎃',
    soup: '🥣', jam: '🫙', pie: '🥧', fish: '🐟',
    'wood-hammer': '🔨', 'star-hammer': '🌟', 'vine-armor': '🌿', 'glacier-helm': '🧊', 'flame-hammer': '🔥', 'acorn-shield': '🌰',
    chair: '🪑', table: '🍽️', bed: '🛏️', rug: '🟣', lamp: '💡', plant: '🪴', bookshelf: '📚', wardrobe: '🚪',
    frame: '🖼️', clock: '🕰️', counter: '🧑‍🍳', tank: '🐠', fence: '🚧', planter: '🌼', 'garden-bench': '🪵', lantern: '🏮'
  }
  const icon = id => icons[id] || '📦'
  const recipes = Object.freeze([
    { use: 'cook:soup', name: '채소 수프', needs: '당근+토마토' },
    { use: 'cook:jam', name: '딸기잼', needs: '딸기 2' },
    { use: 'cook:pie', name: '호박파이', needs: '호박 1' }
  ].map(Object.freeze))
  const inTab = (item, tab) => tab === 'all' || (tab === 'food' ? item.kind === 'food' || item.kind === 'crop' : item.kind === tab)
  const slots = (view, tab) => tab === 'cook' ? [] : view.filter(item => inTab(item, tab))
  // Same rule as the server's bag: only the items map uses slots (apples and fish are counted apart).
  const fill = view => ({ used: view.filter(i => !['tool', 'gear'].includes(i.kind) && i.id !== 'apple' && i.id !== 'fish').length, max: items().SLOTS })
  function buttons(item) {
    if (!item) return []
    if (item.kind === 'tool') return [{ use: 'tool:' + item.key, label: item.held ? '들고 있어' : '들기' }]
    if (item.kind === 'gear') return item.bit > 0 ? [{ use: 'wear' + item.bit, label: item.worn ? '복슬이 장비 해제' : '복슬이에게 장착' }] : []
    if (item.id === 'apple') return [{ use: 'feed', label: '복슬이 주기' }]
    if (item.kind === 'food' || item.kind === 'crop') return [
      { use: 'eat:' + item.id, label: '먹기' }, { use: 'give:' + item.id, label: '복슬이 주기' }, { use: 'gift:' + item.id, label: '친구에게 선물' }]
    if (item.kind === 'furniture') return [{ use: 'place:' + item.id, label: item.yard ? '앞마당에 놓기' : '집 안에 놓기' }]
    return []
  }
  const hint = item => !item ? '' : item.kind === 'fish' ? '항구 옆 섬 가게에서 팔 수 있어'
    : item.kind === 'gear' && !(item.bit > 0) ? '늘 장착하는 기본 망치야'
      : item.price ? '섬 가게에서 🐚 ' + item.price + '에 팔 수 있어' : ''
  function equipped(view) {
    const tool = view.find(i => i.kind === 'tool' && i.held)
    const pet = view.filter(i => i.kind === 'gear' && (i.bit === 0 || i.worn)).map(i => i.name)
    return '나: ' + (tool ? tool.name : '빈손') + ' · 복슬이: ' + (pet.join(', ') || '없음')
  }
  return { tabs, icon, recipes, slots, fill, buttons, hint, equipped }
})
