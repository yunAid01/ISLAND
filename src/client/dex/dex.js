// UI-02d: 도감 dialog. Draws the server's dex view (server/domain/dex.cjs): tabs with
// found/total and cards — known ones with the first-found day, unknown ones as ??? with a hint.
// Pets walked with are remembered on this device (petsMet) and filled in here.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.DexView = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  const petNames = { boksl: '복슬이', bear: '곰돌이', rabbit: '토끼', dragon: '용용이' }
  const esc = text => String(text).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')
  function withPets(view, met) {
    return view.map(tab => {
      if (tab.id !== 'pet') return tab
      const entries = tab.entries.map(e => {
        const id = e.id.slice(4)
        return !e.seen && met.includes(id) ? { id: e.id, name: petNames[id] || id, seen: '함께 산책' } : e
      })
      return { ...tab, entries, found: entries.filter(e => e.seen).length }
    })
  }
  function renderDex(view, current, met) {
    const tabs = withPets(view, met)
    const tab = tabs.find(t => t.id === current) || tabs[0]
    if (!tab) return '<p>도감을 불러오는 중…</p>'
    return '<div class="dex-tabs" role="group" aria-label="도감 종류">' + tabs.map(t =>
      `<button type="button" data-tab="${esc(t.id)}" aria-pressed="${t.id === tab.id}">${esc(t.name)} ${t.found}/${t.entries.length}</button>`).join('') + '</div>' +
      '<div class="dex-grid">' + tab.entries.map(e => e.seen
        ? `<div class="dex-card known"><b>${esc(e.name)}</b><small>${esc(e.seen)}</small></div>`
        : `<div class="dex-card unknown"><b>???</b><small>${esc(e.hint || '')}</small></div>`).join('') + '</div>'
  }
  return { renderDex, withPets }
})
