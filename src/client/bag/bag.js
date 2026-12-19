'use strict'

function isBagKey(e) {
  return e.code === 'KeyB' && !e.isComposing && !e.repeat && !e.ctrlKey && !e.metaKey &&
    !e.altKey && !e.target.isContentEditable && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
}

function createBag(dialog, trigger, names, equip, stopMoving, act = () => {}) {
  const svg = paths => '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>'
  const apple = svg('<path fill="#ed735a" d="M24 15C3 6 4 36 17 42L24 40L31 42C44 36 45 6 24 15Z"/><path d="M24 16Q24 8 19 6"/><path fill="#89bf69" d="M24 12Q26 3 37 5Q34 14 24 12Z"/><path stroke="#fff3cb" d="M14 25Q14 21 17 20"/>')
  const fish = svg('<path fill="#80cdd3" d="M5 24Q18 4 35 20L44 14V34L35 28Q18 44 5 24Z"/><path d="M21 15Q15 24 21 33M25 21L30 24L25 27"/><circle cx="13" cy="22" r="1.8" fill="currentColor"/>')
  const toolArt = [
    svg('<path fill="#ffd3a2" d="M12 32L6 23Q5 17 11 20L16 24V10Q19 5 22 10V20V6Q25 2 28 6V20V9Q31 5 34 9V23V15Q40 11 40 18V28C40 46 19 47 12 32Z"/>'),
    svg('<path d="M8 42Q17 8 37 7V32Q37 42 30 34L30 31"/><path stroke="#b77c47" stroke-width="6" d="M8 42L13 28"/><circle cx="37" cy="23" r="4" fill="#ff8966"/>'),
    svg('<path stroke-width="5" d="M21 27L36 12"/><path fill="#ffc36c" d="M28 8L41 21Q48 2 28 8Z"/><path fill="#9ac8be" d="M5 43Q5 16 19 20L28 29Q32 43 5 43Z"/>'),
    svg('<path d="M15 21Q23 -2 32 21M15 24Q1 15 5 29L16 34"/><path fill="#83c7ba" d="M13 20H32V27L41 16L45 20L32 38H13Z"/><path d="M38 12L46 20"/>')
  ]
  toolArt.push(
    svg('<path fill="#ffb7d1" d="M15 29L31 7L42 5L40 16L19 33Z"/><path stroke="#fff" d="M24 24L36 11"/><path stroke="#945eaf" stroke-width="6" d="M7 41L16 32"/><path fill="#ffe16b" d="M16 20L20 27L28 28L22 34L23 42L16 38L9 42L10 34L4 28L12 27Z"/>'),
    svg('<path stroke="#925737" stroke-width="5" d="M7 42L31 17"/><path fill="#7ce7ce" d="M25 21Q21 7 43 5Q42 26 25 21Z"/><path fill="#b0eb71" d="M21 26Q9 26 9 14Q22 14 21 26ZM22 27Q34 24 36 35Q25 38 22 27Z"/><path stroke="#fff" d="M29 18L37 11"/><circle fill="#ffb4a1" cx="22" cy="26" r="4"/>')
  )
  const basket = svg('<path d="M13 23L22 9M35 23L26 9"/><path fill="#ffcc78" d="M6 20H42L37 39H11Z"/><path d="M18 26L19 33M30 26L29 33"/>')
  dialog.innerHTML = `
    <div class="bag-head"><h2 id="bagTitle">${basket}내 가방 <small class="bag-count">0/40</small></h2>
      <button type="button" class="bag-close" aria-label="가방 닫기" autofocus>×</button></div>
    <p class="bag-equip"></p>
    <div class="bag-tabs" role="toolbar" aria-label="가방 탭"></div>
    <div class="bag-slots"></div>
    <div class="bag-detail"></div>
    <p class="bag-keys">←→ 탭 · 0–5 도구 · 사용 Space · 가방 B · 닫기 Esc</p>`

  const find = selector => dialog.querySelector(selector)
  const View = (typeof BagView !== 'undefined' ? BagView : require('./bag-view.js'))
  let previous
  function open() {
    if (dialog.open) return
    previous = dialog.ownerDocument.activeElement
    stopMoving()
    dialog.showModal()
  }
  trigger.onclick = open
  find('.bag-close').onclick = () => dialog.close()
  dialog.oncancel = event => { event.preventDefault(); dialog.close() }
  dialog.onclose = () => {
    if (!dialog.open && previous?.isConnected !== false) previous?.focus()
  }
  const escape = text => String(text).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')
  const tabsBox = find('.bag-tabs'), slotsBox = find('.bag-slots'), detailBox = find('.bag-detail')
  const countBox = find('.bag-count'), equipBox = find('.bag-equip')
  let view = [], tab = 'all', picked = null, tool = 0
  // Tools are drawn as held from the page's own choice (the server catches up on the next sync).
  const items = () => view.map(item => item.kind === 'tool' ? { ...item, held: item.key === tool } : item)
  const art = item => item.kind === 'tool' && toolArt[item.key] ? toolArt[item.key] : item.id === 'apple' ? apple : item.id === 'fish' ? fish : '<i>' + View.icon(item.id) + '</i>'
  const set = (node, key, value) => { if (node && node[key] !== value) node[key] = value }
  function draw() {
    const list = items(), shown = View.slots(list, tab)
    set(tabsBox, 'innerHTML', View.tabs.map(t => `<button type="button" data-tab="${t.id}" aria-pressed="${t.id === tab}">${t.name}</button>`).join(''))
    const fill = View.fill(list)
    set(countBox, 'textContent', fill.used + '/' + fill.max)
    set(equipBox, 'textContent', View.equipped(list))
    set(slotsBox, 'innerHTML', tab === 'cook' ? '' : shown.map(item =>
      `<button type="button" data-slot="${escape(item.id)}" aria-pressed="${item.id === picked}"${item.held || item.worn ? ' class="on"' : ''}>${art(item)}<span>${escape(item.name)}</span>${item.n > 1 || item.kind === 'food' || item.kind === 'crop' || item.kind === 'fish' || item.kind === 'furniture' ? '<b>' + item.n + '</b>' : ''}</button>`).join('') || '<div class="bag-none">아직 없어</div>')
    let detail
    if (tab === 'cook') detail = '<h3>요리 <small>집 안에서</small></h3><div class="bag-actions">' + View.recipes.map(r => `<button type="button" data-use="${r.use}">${escape(r.name)}<small>${escape(r.needs)}</small></button>`).join('') + '</div>'
    else {
      const item = list.find(i => i.id === picked)
      detail = item ? `<h3>${art(item)} ${escape(item.name)}${item.n ? ' ×' + item.n : ''}</h3><p>${escape(View.hint(item))}</p><div class="bag-actions">` +
        View.buttons(item).map(b => `<button type="button" data-use="${escape(b.use)}">${escape(b.label)}</button>`).join('') + '</div>'
        : '<p class="bag-none">칸을 골라 줘</p>'
    }
    set(detailBox, 'innerHTML', detail)
  }
  const pick = (node, key) => node.closest?.('[data-' + key + ']')?.dataset[key]
  tabsBox.onclick = event => { const t = pick(event.target, 'tab'); if (View.tabs.some(x => x.id === t)) { tab = t; draw() } }
  slotsBox.onclick = event => { const id = pick(event.target, 'slot'); if (id) { picked = id; draw() } }
  // Only these go to the server; it checks the bag, the place and 복슬이 again.
  const allowed = /^((eat|give|gift|cook):[a-z-]+|place:[a-z-]+|wear[1-5]|feed)$/
  detailBox.onclick = event => {
    const use = pick(event.target, 'use') || ''
    const held = /^tool:([0-5])$/.exec(use)
    if (held) { if (+held[1] < names.length) { equip(+held[1]); dialog.close() } return }
    if (allowed.test(use)) act(use)
  }
  dialog.onkeydown = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const i = View.tabs.findIndex(t => t.id === tab), n = View.tabs.length
    tab = View.tabs[(i + (event.key === 'ArrowRight' ? 1 : n - 1)) % n].id
    draw()
  }
  draw()
  return {
    open,
    select(next) { tool = next; draw() },
    // `bag` is the server's Items.view list (ITEM-01).
    update({ bag = [] }) {
      view = bag
      if (picked && !view.some(i => i.id === picked)) picked = null
      draw()
    }
  }
}

if (typeof module !== 'undefined') module.exports = { createBag, isBagKey }
