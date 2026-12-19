// UI-02c: my closet — up to 24 outfit codes (shared/outfit-code.js). Server checks and saves it;
// the wardrobe dialog shows it as cards. Wearing stays the existing `suits` pair (me, my 복슬이).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./outfit-code.js'))
  else root.Closet = make(root.OutfitCode)
})(typeof globalThis === 'object' ? globalThis : this, function (OutfitCode) {
  'use strict'
  const MAX = 24
  const { isSuit, outfits } = OutfitCode
  // Ready-made: plain cream tee, mint stripes, pink dots, sky check, red hearts dress, pinstripe pajamas.
  const STARTER = Object.freeze(['fff4e0e6c79a00', '9ad9c4ffffff10', 'ffb3c7ffffff20', '9cc9f0ffffff30', 'ff8f8fffe6ee41', outfits.pajama])
  const starter = () => [...STARTER]
  const valid = list => Array.isArray(list) && list.length >= 1 && list.length <= MAX && list.every(isSuit) && new Set(list).size === list.length
  function add(list, code) {
    if (!isSuit(code)) return { ok: false, list, msg: '이 옷은 넣을 수 없어' }
    if (list.includes(code)) return { ok: false, list, msg: '이미 옷장에 있어' }
    if (list.length >= MAX) return { ok: false, list, msg: '옷장은 ' + MAX + '벌까지야. 한 벌을 빼 줘' }
    return { ok: true, list: [...list, code], msg: '옷장에 넣었어 👕' }
  }
  function drop(list, code) {
    if (!list.includes(code)) return { ok: false, list, msg: '옷장에 없는 옷이야' }
    if (list.length <= 1) return { ok: false, list, msg: '마지막 한 벌은 남겨 둘게' }
    return { ok: true, list: list.filter(c => c !== code), msg: '옷장에서 뺐어' }
  }
  // Server actions `closetAdd:<code>` / `closetDrop:<code>`; null for anything else.
  function act(u, action) {
    const hit = /^closet(Add|Drop):([a-f0-9]{14})$/.exec(action || '')
    if (!hit) return null
    const r = (hit[1] === 'Add' ? add : drop)(valid(u.closet) ? u.closet : starter(), hit[2])
    u.closet = r.list
    return { msg: r.msg }
  }
  return { MAX, starter, valid, add, drop, act }
})
