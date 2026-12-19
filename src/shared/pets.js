// PET-01: who walks with me. 복슬이 always comes (it has care, food and gear on the server);
// the others are picked in the pet panel. At most MAX pets follow at once (owner rule 12/19).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.Pets = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  const MAX = 3
  const list = Object.freeze([
    { id: 'boksl', name: '복슬이', fixed: true },
    { id: 'bear', name: '곰돌이' },
    { id: 'rabbit', name: '토끼' },
    { id: 'dragon', name: '용용이' }
  ].map(Object.freeze))
  const known = new Set(list.map(p => p.id))
  // A party is always 복슬이 + up to MAX-1 others, unique, in list order.
  function normalize(ids) {
    const want = new Set(Array.isArray(ids) ? ids.filter(id => known.has(id)) : [])
    const party = ['boksl']
    for (const p of list) if (!p.fixed && want.has(p.id) && party.length < MAX) party.push(p.id)
    return party
  }
  // Tap a pet: bring it along, or let it rest. Returns { party, full } — full when nobody new fits.
  function toggle(ids, id) {
    const party = normalize(ids)
    const pet = list.find(p => p.id === id)
    if (!pet || pet.fixed) return { party, full: false }
    if (party.includes(id)) return { party: party.filter(x => x !== id), full: false }
    if (party.length >= MAX) return { party, full: true }
    return { party: normalize([...party, id]), full: false }
  }
  // Saved on this device only for now (localStorage), like the old follow toggle.
  const fromText = text => { try { return normalize(JSON.parse(text)) } catch { return normalize(['bear', 'rabbit']) } }
  return { MAX, list, normalize, toggle, fromText }
})
