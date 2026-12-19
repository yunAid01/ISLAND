// Reusable painted ground for every island: grass, sand and layered soil (cliff sides).
// Draws onto any Canvas 2D context, so the same code paints in the browser and is checked in Node.
// Seeded: both players see the same ground. Original patterns, no external images.
// Use: Ground.texture(T, 'grass', {seed, size, repeat, palette}) → THREE.CanvasTexture (repeating).
(function(root){
  'use strict'
  const TAU=Math.PI*2
  const palettes={
    grass:{base:'#93c879',light:'#b5dc8c',deep:'#6fa95e',warm:'#c2d47a',blade:'#5e9a4c',bladeLight:'#c6e69a',clover:'#7fb866'},
    sand:{base:'#f6dca2',light:'#fff0c8',deep:'#e5c486',grain:'#c9a46a',shell:'#fff7ef',shellEdge:'#f2b9a4'},
    soil:{base:'#9a7458',bands:['#b08664','#86624a','#a57b59','#735443','#bf9772','#8d6a50'],pebble:'#d9c5a8'}
  }
  // The gradient is fixed in canvas space, so each wrapped copy shifts the canvas rather than the shape.
  const around=size=>[-size,0,size].flatMap(dx=>[-size,0,size].map(dy=>[dx,dy]))
  function seeded(seed){let s=(seed>>>0)||1;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}

  function grass(g,size,p,rand){
    g.fillStyle=p.base;g.fillRect(0,0,size,size)
    // Soft tone patches break up the flat green (drawn twice across the seam so tiles join).
    for(let i=0;i<34;i++){
      const x=rand()*size,y=rand()*size,r=size*(.06+rand()*.16),tone=[p.light,p.deep,p.warm][i%3]
      const grad=g.createRadialGradient(x,y,0,x,y,r)
      grad.addColorStop(0,tone+'88');grad.addColorStop(1,tone+'00')
      g.fillStyle=grad
      for(const [dx,dy] of around(size)){g.save();g.translate(dx,dy);g.beginPath();g.ellipse(x,y,r,r*.8,0,0,TAU);g.fill();g.restore()}
    }
    // Three-blade tufts and single blades.
    const blades=Math.round(size*size/180)
    g.lineCap='round'
    for(let i=0;i<blades;i++){
      const x=rand()*size,y=rand()*size,h=size*(.008+rand()*.014),lean=(rand()-.5)*h
      g.strokeStyle=rand()<.62?p.blade+'b0':p.bladeLight+'c8';g.lineWidth=.6+rand()*1.1
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+lean*.3,y-h*.6,x+lean,y-h);g.stroke()
    }
    // Tiny clovers.
    for(let i=0;i<Math.round(size/14);i++){
      const x=rand()*size,y=rand()*size,r=size*.004+rand()*size*.003
      g.fillStyle=p.clover+'cc'
      for(let k=0;k<3;k++){const a=k*TAU/3;g.beginPath();g.ellipse(x+r*Math.cos(a),y+r*Math.sin(a),r,r*.8,a,0,TAU);g.fill()}
    }
  }
  function sand(g,size,p,rand){
    g.fillStyle=p.base;g.fillRect(0,0,size,size)
    for(let i=0;i<22;i++){
      const x=rand()*size,y=rand()*size,r=size*(.08+rand()*.14),tone=i%2?p.light:p.deep
      const grad=g.createRadialGradient(x,y,0,x,y,r)
      grad.addColorStop(0,tone+'70');grad.addColorStop(1,tone+'00')
      g.fillStyle=grad
      for(const [dx,dy] of around(size)){g.save();g.translate(dx,dy);g.beginPath();g.ellipse(x,y,r,r*.7,0,0,TAU);g.fill();g.restore()}
    }
    for(let i=0;i<Math.round(size*size/90);i++){
      g.fillStyle=rand()<.5?p.grain+'55':p.light+'aa'
      g.fillRect(rand()*size,rand()*size,.8+rand()*1.4,.8+rand()*1.4)
    }
    // A few small shells.
    for(let i=0;i<Math.round(size/90);i++){
      const x=rand()*size,y=rand()*size,r=size*.008+rand()*size*.006
      g.fillStyle=p.shell;g.strokeStyle=p.shellEdge;g.lineWidth=1
      g.beginPath();g.ellipse(x,y,r,r*.75,rand()*TAU,0,TAU);g.fill();g.stroke()
    }
  }
  function soil(g,size,p,rand){
    g.fillStyle=p.base;g.fillRect(0,0,size,size)
    // Horizontal strata of different thickness, top (v=1) to bottom.
    let y=0
    for(let i=0;y<size;i++){
      const h=size*(.07+rand()*.12)
      g.fillStyle=p.bands[i%p.bands.length];g.fillRect(0,y,size,h)
      y+=h
    }
    for(let i=0;i<Math.round(size/5);i++){
      const x=rand()*size,yy=rand()*size,r=1+rand()*size*.012
      g.fillStyle=p.pebble+'99';g.beginPath();g.ellipse(x,yy,r*1.4,r,0,0,TAU);g.fill()
    }
  }
  const painters={grass,sand,soil}
  function paint(kind,g,size,{seed=1,palette}={}){
    if(!painters[kind])throw new TypeError('Unknown ground: '+kind)
    painters[kind](g,size,{...palettes[kind],...palette},seeded(seed))
    return g
  }
  function texture(T,kind,{seed=1,size=512,repeat=[1,1],palette}={}){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size
    paint(kind,canvas.getContext('2d'),size,{seed,palette})
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(repeat[0],repeat[1])
    map.anisotropy=4
    return map
  }
  const api={paint,texture,palettes}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.Ground=api
})(typeof globalThis!=='undefined'?globalThis:this)
