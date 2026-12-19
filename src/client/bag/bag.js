'use strict'

function isBagKey(e) {
  return e.code === 'KeyB' && !e.isComposing && !e.repeat && !e.ctrlKey && !e.metaKey &&
    !e.altKey && !e.target.isContentEditable && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
}

function createBag(dialog, trigger, names, equip, stopMoving, act = () => {}) {
  const svg = paths => '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>'
  const apple = svg('<path fill="#ed735a" d="M24 15C3 6 4 36 17 42L24 40L31 42C44 36 45 6 24 15Z"/><path d="M24 16Q24 8 19 6"/><path fill="#89bf69" d="M24 12Q26 3 37 5Q34 14 24 12Z"/><path stroke="#fff3cb" d="M14 25Q14 21 17 20"/>')
  const fish = svg('<path fill="#80cdd3" d="M5 24Q18 4 35 20L44 14V34L35 28Q18 44 5 24Z"/><path d="M21 15Q15 24 21 33M25 21L30 24L25 27"/><circle cx="13" cy="22" r="1.8" fill="currentColor"/>')
  const tools = [
    svg('<path fill="#ffd3a2" d="M12 32L6 23Q5 17 11 20L16 24V10Q19 5 22 10V20V6Q25 2 28 6V20V9Q31 5 34 9V23V15Q40 11 40 18V28C40 46 19 47 12 32Z"/>'),
    svg('<path d="M8 42Q17 8 37 7V32Q37 42 30 34L30 31"/><path stroke="#b77c47" stroke-width="6" d="M8 42L13 28"/><circle cx="37" cy="23" r="4" fill="#ff8966"/>'),
    svg('<path stroke-width="5" d="M21 27L36 12"/><path fill="#ffc36c" d="M28 8L41 21Q48 2 28 8Z"/><path fill="#9ac8be" d="M5 43Q5 16 19 20L28 29Q32 43 5 43Z"/>'),
    svg('<path d="M15 21Q23 -2 32 21M15 24Q1 15 5 29L16 34"/><path fill="#83c7ba" d="M13 20H32V27L41 16L45 20L32 38H13Z"/><path d="M38 12L46 20"/>')
  ]
  tools.push(
    svg('<path fill="#ffb7d1" d="M15 29L31 7L42 5L40 16L19 33Z"/><path stroke="#fff" d="M24 24L36 11"/><path stroke="#945eaf" stroke-width="6" d="M7 41L16 32"/><path fill="#ffe16b" d="M16 20L20 27L28 28L22 34L23 42L16 38L9 42L10 34L4 28L12 27Z"/>'),
    svg('<path stroke="#925737" stroke-width="5" d="M7 42L31 17"/><path fill="#7ce7ce" d="M25 21Q21 7 43 5Q42 26 25 21Z"/><path fill="#b0eb71" d="M21 26Q9 26 9 14Q22 14 21 26ZM22 27Q34 24 36 35Q25 38 22 27Z"/><path stroke="#fff" d="M29 18L37 11"/><circle fill="#ffb4a1" cx="22" cy="26" r="4"/>')
  )
  const basket = svg('<path d="M13 23L22 9M35 23L26 9"/><path fill="#ffcc78" d="M6 20H42L37 39H11Z"/><path d="M18 26L19 33M30 26L29 33"/>')
  dialog.innerHTML = `
    <div class="bag-head"><h2 id="bagTitle">${basket}내 가방</h2>
      <button type="button" class="bag-close" aria-label="가방 닫기" autofocus>×</button></div>
    <h3>도구 <span class="bag-equipped"></span></h3>
    <div class="bag-grid">${tools.slice(0,names.length).map((icon,i)=>`<button type="button" data-tool="${i}"><kbd>${i}</kbd>${icon}${names[i]}</button>`).join('')}</div>
    <h3>복슬이 장비</h3>
    <div class="bag-grid bag-gear"></div>
    <h3>먹을 것 · 수확물</h3>
    <div class="bag-food"></div>
    <h3>가구 <small>집 안에서 놓기</small></h3>
    <div class="bag-furn"></div>
    <h3>요리 <small>집 안에서</small></h3>
    <div class="bag-grid bag-cook"><button type="button" data-use="cook:soup">🥣 채소 수프<b>당근+토마토</b></button><button type="button" data-use="cook:jam">🍓 딸기잼<b>딸기 2</b></button><button type="button" data-use="cook:pie">🥧 호박파이<b>호박 1</b></button></div>
    <h3>소지품</h3>
    <div class="bag-grid">
      <div>${apple}사과 <b class="bag-apples">–</b></div>
      <div>${fish}물고기 <b class="bag-fish">–</b></div>
      <div>🌱 수확물 <b class="bag-crops">없음</b></div><div class="bag-empty" aria-hidden="true"></div>
    </div>
    <p>서쪽 사과밭 · 연못 옆 낚시 데크<br>꽃삽으로 심은 꽃에 물을 주면 자라요.<br>4 별사탕 검 · 5 새싹 창 · 0 빈손 · 장비를 누르면 복슬이가 장착/해제<br>사용 Space · 가방 B · 닫기 Esc</p>`

  const find = selector => dialog.querySelector(selector)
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
  const buttons = names.map((_, i) => {
    const button = find('[data-tool="' + i + '"]')
    button.onclick = () => { equip(i); dialog.close() }
    return button
  })
  const apples = find('.bag-apples'), caught = find('.bag-fish'), cropCount = find('.bag-crops')
  // ITEM-01 ②: pet gear lives in my bag. Equipping sends the server's `wear<bit>` action.
  const gearBox = find('.bag-gear'), gearBits = new Map()
  const escape = text => String(text).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')
  // FARM-02 ③: eat, give to 복슬이, cook — the server checks the bag, the place and 복슬이.
  const foodBox = find('.bag-food'), cookBox = find('.bag-cook'), furnBox = find('.bag-furn')
  const useClick = event => {
    const use = event.target.closest?.('[data-use]')?.dataset.use
    if (/^(eat|give|gift|cook):[a-z-]+$/.test(use || '')) act(use)
  }
  foodBox.onclick = cookBox.onclick = useClick
  // BUILD-01: the page picks the cell in front of me (index.html placeHere).
  furnBox.onclick = event => { const use = event.target.closest?.('[data-use]')?.dataset.use; if (/^place:[a-z]+$/.test(use || '')) act(use) }
  gearBox.onclick = event => {
    const id = event.target.closest?.('[data-gear]')?.dataset.gear
    const bit = gearBits.get(id)
    if (bit > 0) act('wear' + bit)
  }
  return {
    open,
    select(tool) {
      buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === tool)))
      find('.bag-equipped').textContent = names[tool] + ' 사용 중'
    },
    // `bag` is the server's Items.view list (ITEM-01); crops are shown by kind.
    update({snack, fish, bag = []}) {
      const crops = bag.filter(item => item.kind === 'crop').map(item => item.name + ' ' + item.n).join(' · ') || '없음'
      if (cropCount && cropCount.textContent !== crops) cropCount.textContent = crops
      if (apples.textContent !== String(snack)) apples.textContent = snack
      if (caught.textContent !== String(fish)) caught.textContent = fish
      const gear = bag.filter(item => item.kind === 'gear')
      gearBits.clear(); for (const item of gear) gearBits.set(item.id, item.bit)
      const html = gear.map(item => item.bit > 0
        ? `<button type="button" data-gear="${escape(item.id)}" aria-pressed="${item.worn}">🐾 ${escape(item.name)}<b>${item.worn ? '장착 중' : '넣어 둠'}</b></button>`
        : `<div>🐾 ${escape(item.name)} <b>늘 장착</b></div>`).join('') || '<div>아직 없어 · 항해에서 얻어 와</div>'
      if (gearBox.innerHTML !== html) gearBox.innerHTML = html
      const food = bag.filter(item => item.kind === 'crop' || item.kind === 'food').map(item =>
        `<div class="bag-row">${escape(item.name)} <b>${item.n}</b><button type="button" data-use="eat:${escape(item.id)}">먹기</button><button type="button" data-use="give:${escape(item.id)}">복슬이 주기</button><button type="button" data-use="gift:${escape(item.id)}">선물</button></div>`).join('') || '<div>아직 없어 · 밭에서 키워 봐</div>'
      if (foodBox.innerHTML !== food) foodBox.innerHTML = food
      const furn = bag.filter(item => item.kind === 'furniture').map(item =>
        `<div class="bag-row">${escape(item.name)} <b>${item.n}</b><button type="button" data-use="place:${escape(item.id)}">앞에 놓기</button></div>`).join('') || '<div>아직 없어 · 섬 가게에서 사 와</div>'
      if (furnBox.innerHTML !== furn) furnBox.innerHTML = furn
    }
  }
}

if (typeof module !== 'undefined') module.exports = { createBag, isBagKey }
