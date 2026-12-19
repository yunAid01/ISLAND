// MAP-01: the island map (menu → 🗺️ 지도). Draws the home island from HomeTerrain.walkable,
// its landmarks, and a small sea chart of the four voyage islands (each is its own world,
// reached by boat from the east dock). Dots: me (and my partner when on the same island).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.IslandMap = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  const landmarks = Object.freeze([
    { name: '두 집', icon: '🏠', x: 0, z: -5 },
    { name: '광장', icon: '⛲', x: 0, z: 1 },
    { name: '섬 가게', icon: '🐚', x: 18, z: -5 },
    { name: '부두 · 출항', icon: '⛵', x: 24, z: 0 },
    { name: '낚시 데크', icon: '🎣', x: 14, z: -8 },
    { name: '사과밭', icon: '🍎', x: -16, z: 0 },
    { name: '밭', icon: '🥕', x: 5, z: 34 },
    { name: '서쪽 고원', icon: '⛰️', x: -30, z: 0 }
  ].map(Object.freeze))
  const views = Object.freeze({
    near: Object.freeze({ name: '본섬 가까이', x: [-36, 44], z: [-30, 46] }),
    all: Object.freeze({ name: '섬 전체', x: [-262, 62], z: [-140, 140] })
  })
  const islands = Object.freeze([
    { land: 1, name: '안개섬', icon: '🌫️', color: '#7aa6a3' },
    { land: 2, name: '아마존 강섬', icon: '🌴', color: '#4f9a5a' },
    { land: 3, name: '얼음섬', icon: '❄️', color: '#9fd3ee' },
    { land: 4, name: '용암섬', icon: '🌋', color: '#d9714a' },
    { land: 5, name: '다람쥐 섬', icon: '🌰', color: '#c98a3c' }
  ].map(Object.freeze))
  const where = land => land ? islands.find(i => i.land === land)?.name || '바다' : '꾸익 섬'
  // Fit the view into w×h with the same scale both ways; north (smaller z) is up.
  function project(view, w, h, x, z) {
    const vw = view.x[1] - view.x[0], vh = view.z[1] - view.z[0], s = Math.min(w / vw, h / vh)
    const ox = (w - vw * s) / 2, oy = (h - vh * s) / 2
    return { x: ox + (x - view.x[0]) * s, y: oy + (z - view.z[0]) * s, s }
  }
  // Land is cached per view as an offscreen canvas (sampled once).
  const cache = new Map()
  function land(doc, H, view, w, h) {
    const key = view.name + w + 'x' + h
    if (cache.has(key)) return cache.get(key)
    const c = doc.createElement('canvas'); c.width = w; c.height = h
    const g = c.getContext('2d'), o = project(view, w, h, view.x[0], view.z[0]), step = Math.max(.5, 3 / o.s)
    g.fillStyle = '#9fd4e6'; g.fillRect(0, 0, w, h)
    for (let x = view.x[0]; x < view.x[1]; x += step) for (let z = view.z[0]; z < view.z[1]; z += step) {
      if (!H.walkable(x, z)) continue
      const p = project(view, w, h, x, z), hi = H.heightAt ? H.heightAt(x, z) : 0
      g.fillStyle = hi > 2.5 ? '#8fb86a' : hi > .3 ? '#a6cf78' : '#bfe08a'
      g.fillRect(p.x, p.y, step * o.s + 1, step * o.s + 1)
    }
    cache.set(key, c)
    return c
  }
  function dot(g, p, color, label) {
    g.beginPath(); g.arc(p.x, p.y, 7, 0, Math.PI * 2); g.fillStyle = color; g.fill()
    g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke()
    g.font = 'bold 13px system-ui'; g.fillStyle = '#2d4a40'; g.fillText(label, p.x + 10, p.y - 8)
  }
  function draw(canvas, H, view, { me, partner, land: on = 0 } = {}) {
    const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height
    g.clearRect(0, 0, w, h)
    if (on) { // on a voyage island: the sea chart only
      chart(g, w, h, on)
    } else {
      g.drawImage(land(canvas.ownerDocument || document, H, view, w, h), 0, 0)
      g.textAlign = 'left'
      for (const l of landmarks) {
        const p = project(view, w, h, l.x, l.z)
        if (p.x < 0 || p.y < 0 || p.x > w || p.y > h) continue
        g.font = view === views.all ? '16px system-ui' : '22px system-ui'; g.fillText(l.icon, p.x - 11, p.y + 8)
        if (view !== views.all) { g.font = 'bold 12px system-ui'; g.fillStyle = '#3c4f45'; g.fillText(l.name, p.x + 12, p.y + 4) }
      }
      if (partner) dot(g, project(view, w, h, partner.x, partner.z), '#ff8fb0', '여친')
      if (me) dot(g, project(view, w, h, me.x, me.z), '#3d8bfd', '나')
    }
  }
  // A small schematic chart: the dock on the left, the four islands on routes to the east.
  function chart(g, w, h, on) {
    g.fillStyle = '#7cc3dc'; g.fillRect(0, 0, w, h)
    const dock = { x: 60, y: h / 2 }
    g.font = '28px system-ui'; g.fillText('🏝️', dock.x - 18, dock.y + 10)
    g.font = 'bold 13px system-ui'; g.fillStyle = '#21434a'; g.fillText('꾸익 섬 부두', dock.x - 30, dock.y + 34)
    islands.forEach((isle, i) => {
      const p = { x: w * .42 + (i % 2) * w * .3, y: h * (.14 + i * .18) }
      g.setLineDash([6, 6]); g.strokeStyle = '#ffffffaa'; g.lineWidth = 2
      g.beginPath(); g.moveTo(dock.x + 20, dock.y); g.quadraticCurveTo((dock.x + p.x) / 2, p.y, p.x - 24, p.y); g.stroke(); g.setLineDash([])
      g.beginPath(); g.arc(p.x, p.y, 22, 0, Math.PI * 2); g.fillStyle = isle.color; g.fill()
      g.font = '22px system-ui'; g.fillText(isle.icon, p.x - 11, p.y + 8)
      g.font = 'bold 13px system-ui'; g.fillStyle = '#16343a'; g.fillText(isle.name + ' (' + isle.land + '번)', p.x + 28, p.y + 5)
      if (isle.land === on) dot(g, { x: p.x, y: p.y - 26 }, '#3d8bfd', '나 여기!')
    })
  }
  return { landmarks, views, islands, where, project, draw, chart }
})
