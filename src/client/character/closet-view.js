// UI-02c: how closet cards look. Pure HTML strings so the wardrobe dialog (and tests) can render them.
// Gemini may restyle `.closet-card` / `.closet-swatch` freely; keep the data-wear / data-drop names.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('../../shared/outfit-code.js'))
  else root.ClosetView = make(root.OutfitCode)
})(typeof globalThis === 'object' ? globalThis : this, function (OutfitCode) {
  'use strict'
  const { isSuit, patternNames, cutNames } = OutfitCode
  function swatch(code) {
    const a = '#' + code.slice(0, 6), b = '#' + code.slice(6, 12)
    return [
      a,
      `repeating-linear-gradient(0deg,${a} 0 8px,${b} 8px 14px)`,
      `radial-gradient(circle,${b} 3px,transparent 4px) 0 0/12px 12px,${a}`,
      `repeating-linear-gradient(0deg,${b}55 0 6px,transparent 6px 12px),repeating-linear-gradient(90deg,${b}55 0 6px,${a} 6px 12px)`,
      `radial-gradient(circle at 35% 40%,${b} 3px,transparent 4px) 0 0/14px 14px,radial-gradient(circle at 65% 40%,${b} 3px,transparent 4px) 0 0/14px 14px,${a}`,
      `repeating-linear-gradient(90deg,${a} 0 7px,${b} 7px 8px)`
    ][+code[12]] || a
  }
  function cards(list, worn) {
    return list.filter(isSuit).map(code =>
      `<div class="closet-card"><button type="button" class="closet-wear" data-wear="${code}" aria-pressed="${code === worn}">` +
      `<span class="closet-swatch" style="background:${swatch(code)}"></span>${cutNames[+code[13]]} · ${patternNames[+code[12]]}</button>` +
      `<button type="button" class="closet-drop" data-drop="${code}" aria-label="옷장에서 빼기">×</button></div>`).join('')
  }
  return { swatch, cards }
})
