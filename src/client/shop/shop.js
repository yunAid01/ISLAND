// SHOP-01: the shop window. Today's stock (buy with shells) and my sellable things (from the bag view).
// Buttons carry the server action in data-act; the server checks reach, shells and stock.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.ShopView = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  const esc = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')
  function renderShop({ shells = 0, stock = [], bag = [] }) {
    const buy = stock.map(s => `<div class="shop-row"><span>${esc(s.name)}</span><button type="button" data-act="buy:${esc(s.id)}"${shells < s.cost ? ' disabled' : ''}>🐚 ${s.cost}</button></div>`).join('') || '<p>오늘은 다 팔렸어</p>'
    const sell = bag.filter(i => i.price > 0 && i.n > 0).map(i => `<div class="shop-row"><span>${esc(i.name)} <b>${i.n}</b></span>` +
      `<button type="button" data-act="sell:${esc(i.id)}:1">1개 · 🐚 ${i.price}</button>` +
      (i.n > 1 ? `<button type="button" data-act="sell:${esc(i.id)}:${Math.min(i.n, 999)}">전부 · 🐚 ${i.price * Math.min(i.n, 999)}</button>` : '') + '</div>').join('') || '<p>팔 물건이 없어 · 밭이나 바다에서 구해 와</p>'
    return `<p class="shop-shells">내 조개 🐚 ${shells}</p><h3>오늘의 물건</h3>${buy}<h3>팔기</h3>${sell}`
  }
  return { renderShop }
})
