// MAP-01 + MAP-RENEWAL-01: illustrated storybook island map (menu → 🗺️ 지도).
// Draws the home island from HomeTerrain.walkable with layered ocean gradients,
// sandy shoreline contours, topographic elevation shading, village paths,
// renewed 3D landmarks, compass rose, and a rich sea chart of the four voyage islands.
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
    { name: '서쪽 고원', icon: '⛰️', x: -30, z: 0 },
    { name: '바람개비 풍차', icon: '🌬️', x: 35, z: -25 },
    { name: '별빛 전망대', icon: '🏮', x: -8, z: 38 },
    { name: '꽃 아치 고원', icon: '🌸', x: -31, z: -6.5 },
    { name: '절벽 등대', icon: '🗼', x: 43, z: -17 }
  ].map(Object.freeze))
  const views = Object.freeze({
    near: Object.freeze({ name: '본섬 가까이', x: [-36, 48], z: [-32, 46] }),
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
  function drawWaveHints(g, w, h, color) {
    g.strokeStyle = color
    g.lineWidth = 1.4
    for (let y = 26; y < h - 18; y += 34) {
      for (let x = 22 + ((y / 34) % 2) * 32; x < w - 24; x += 68) {
        g.beginPath()
        g.moveTo(x - 10, y)
        g.quadraticCurveTo(x - 5, y - 4, x, y)
        g.quadraticCurveTo(x + 5, y + 4, x + 10, y)
        g.stroke()
      }
    }
  }
  function drawCompass(g, x, y) {
    g.save()
    g.beginPath(); g.arc(x, y, 18, 0, Math.PI * 2)
    g.fillStyle = 'rgba(255,250,238,0.82)'; g.fill()
    g.lineWidth = 1.5; g.strokeStyle = '#6c8d8f'; g.stroke()
    g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 4, y); g.lineTo(x - 4, y); g.closePath()
    g.fillStyle = '#d9534f'; g.fill()
    g.beginPath(); g.moveTo(x, y + 12); g.lineTo(x + 4, y); g.lineTo(x - 4, y); g.closePath()
    g.fillStyle = '#5c7c80'; g.fill()
    g.font = 'bold 9px system-ui'; g.fillStyle = '#244247'; g.textAlign = 'center'
    g.fillText('N', x, y - 21)
    g.restore()
  }
  // Land is cached per view as an offscreen canvas (sampled once).
  const cache = new Map()
  function land(doc, H, view, w, h) {
    const key = view.name + w + 'x' + h
    if (cache.has(key)) return cache.get(key)
    const c = doc.createElement('canvas'); c.width = w; c.height = h
    const g = c.getContext('2d'), o = project(view, w, h, view.x[0], view.z[0])
    const step = Math.max(.38, 1.85 / o.s)
    // Layered ocean backdrop
    const sea = g.createLinearGradient(0, 0, 0, h)
    sea.addColorStop(0, '#78bfd9')
    sea.addColorStop(0.5, '#92d0e4')
    sea.addColorStop(1, '#71b8d4')
    g.fillStyle = sea; g.fillRect(0, 0, w, h)
    drawWaveHints(g, w, h, 'rgba(255,255,255,0.22)')

    const cell = step * o.s + 1.15
    const landPts = []
    for (let x = view.x[0]; x < view.x[1]; x += step) {
      for (let z = view.z[0]; z < view.z[1]; z += step) {
        if (!H.walkable(x, z)) continue
        const p = project(view, w, h, x, z), hi = H.heightAt ? H.heightAt(x, z) : 0
        landPts.push([p.x, p.y, hi])
      }
    }
    // Pass 1: shallow turquoise surf foam halo
    g.fillStyle = 'rgba(205,244,248,0.68)'
    for (const [px, py] of landPts) g.fillRect(px - 3.6, py - 3.6, cell + 7.2, cell + 7.2)
    // Pass 2: warm sandy beach rim
    g.fillStyle = '#f0dbb2'
    for (const [px, py] of landPts) g.fillRect(px - 1.6, py - 1.6, cell + 3.2, cell + 3.2)
    // Pass 3: multi-band topographic terrain shading
    for (const [px, py, hi] of landPts) {
      g.fillStyle = hi > 3.2 ? '#cde38c' : hi > 2.2 ? '#98c66c' : hi > 0.45 ? '#a9d37b' : '#bee28d'
      g.fillRect(px, py, cell, cell)
    }
    // Trace cozy village paths & plaza on close-up view
    if (view === views.near) {
      const road = pts => {
        g.beginPath()
        pts.forEach(([rx, rz], i) => {
          const pt = project(view, w, h, rx, rz)
          if (i === 0) g.moveTo(pt.x, pt.y); else g.lineTo(pt.x, pt.y)
        })
        g.stroke()
      }
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, o.s * 0.9); g.strokeStyle = 'rgba(235,214,174,0.88)'
      road([[-15.4, -0.14], [-8, 0.4], [0, 0.1], [10, -0.2], [24, 0]])
      road([[11.8, -0.5], [14, -7.8]])
      road([[0, 0.1], [0, -4.5]])
      const plaza = project(view, w, h, 0, 0.1)
      g.beginPath(); g.arc(plaza.x, plaza.y, Math.max(5, o.s * 2.2), 0, Math.PI * 2)
      g.fillStyle = '#e7d4ab'; g.fill()
    }
    // Subtle storybook border frame
    g.strokeStyle = 'rgba(255,250,235,0.55)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4)
    cache.set(key, c)
    return c
  }
  function pillLabel(g, x, y, text) {
    g.font = 'bold 11px system-ui'
    const tw = g.measureText ? g.measureText(text).width : text.length * 7
    const padX = 5, bh = 16
    g.fillStyle = 'rgba(255,252,244,0.84)'
    g.fillRect(x - 2, y - 12, tw + padX * 2, bh)
    g.fillStyle = '#2d443b'
    g.fillText(text, x + padX - 2, y)
  }
  function dot(g, p, color, label) {
    g.beginPath(); g.arc(p.x, p.y, 11, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill()
    g.beginPath(); g.arc(p.x, p.y, 7, 0, Math.PI * 2); g.fillStyle = color; g.fill()
    g.lineWidth = 2.6; g.strokeStyle = '#fff'; g.stroke()
    pillLabel(g, p.x + 11, p.y - 4, label)
  }
  function draw(canvas, H, view, { me, partner, land: on = 0 } = {}) {
    const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height
    g.clearRect(0, 0, w, h)
    if (on) { // on a voyage island: the sea chart only
      chart(g, w, h, on)
    } else {
      g.drawImage(land(canvas.ownerDocument || document, H, view, w, h), 0, 0)
      drawCompass(g, w - 30, 38)
      g.textAlign = 'left'
      for (const l of landmarks) {
        const p = project(view, w, h, l.x, l.z)
        if (p.x < 4 || p.y < 4 || p.x > w - 4 || p.y > h - 4) continue
        g.beginPath(); g.arc(p.x, p.y, view === views.all ? 9 : 12, 0, Math.PI * 2)
        g.fillStyle = 'rgba(255,252,244,0.75)'; g.fill()
        g.font = view === views.all ? '14px system-ui' : '18px system-ui'; g.fillText(l.icon, p.x - (view === views.all ? 8 : 10), p.y + 6)
        if (view !== views.all) pillLabel(g, p.x + 13, p.y + 4, l.name)
      }
      if (partner) dot(g, project(view, w, h, partner.x, partner.z), '#ff8fb0', '여친')
      if (me) dot(g, project(view, w, h, me.x, me.z), '#3d8bfd', '나')
    }
  }
  // A storybook nautical sea chart: the dock on the left, the four islands on routes to the east.
  function chart(g, w, h, on) {
    const sea = g.createLinearGradient(0, 0, w, h)
    sea.addColorStop(0, '#5eaec9')
    sea.addColorStop(0.5, '#78c3dc')
    sea.addColorStop(1, '#58a4c2')
    g.fillStyle = sea; g.fillRect(0, 0, w, h)
    drawWaveHints(g, w, h, 'rgba(255,255,255,0.2)')
    drawCompass(g, w - 32, 38)
    const dock = { x: 64, y: h / 2 }
    g.beginPath(); g.arc(dock.x, dock.y, 26, 0, Math.PI * 2); g.fillStyle = 'rgba(240,219,178,0.85)'; g.fill()
    g.beginPath(); g.arc(dock.x, dock.y, 21, 0, Math.PI * 2); g.fillStyle = '#a9d37b'; g.fill()
    g.font = '24px system-ui'; g.fillText('🏝️', dock.x - 14, dock.y + 8)
    pillLabel(g, dock.x - 32, dock.y + 38, '꾸익 섬 부두')
    islands.forEach((isle, i) => {
      const p = { x: w * .42 + (i % 2) * w * .3, y: h * (.14 + i * .18) }
      g.setLineDash([6, 6]); g.strokeStyle = 'rgba(255,248,220,0.85)'; g.lineWidth = 2.2
      g.beginPath(); g.moveTo(dock.x + 24, dock.y); g.quadraticCurveTo((dock.x + p.x) / 2, p.y, p.x - 26, p.y); g.stroke(); g.setLineDash([])
      g.beginPath(); g.arc(p.x, p.y, 26, 0, Math.PI * 2); g.fillStyle = 'rgba(218,246,250,0.58)'; g.fill()
      g.beginPath(); g.arc(p.x, p.y, 21, 0, Math.PI * 2); g.fillStyle = isle.color; g.fill()
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.stroke()
      g.font = '21px system-ui'; g.fillText(isle.icon, p.x - 11, p.y + 8)
      pillLabel(g, p.x + 28, p.y + 5, isle.name + ' (' + isle.land + '번)')
      if (isle.land === on) dot(g, { x: p.x, y: p.y - 28 }, '#3d8bfd', '나 여기!')
    })
    g.strokeStyle = 'rgba(255,250,235,0.55)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4)
  }
  return { landmarks, views, islands, where, project, draw, chart }
})
