(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports=make()
  else root.SunflowerPlot=make()
})(typeof globalThis==='object'?globalThis:this,function () {
  'use strict'
  const name=kind=>kind==='sunflower'?'해바라기':'당근'
  function build(ball,x,z,parent,scale=1,y=0) {
    const make=(color,dx,dy,dz,sx,sy,sz)=>
      ball(color,x+dx*scale,y+dy*scale,z+dz*scale,sx*scale,sy*scale,sz*scale,parent)
    const parts=[
      make(0x588947,0,.44,0,.058,.35,.055),
      make(0x7ca84f,-.12,.47,0,.16,.055,.085),
      make(0x7ca84f,.12,.56,0,.16,.055,.085),
      make(0x785331,0,.79,0,.132,.133,.061)
    ]
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      const petal=make(0xffd65c,.165*Math.cos(a),.79+.165*Math.sin(a),-.012,.103,.064,.043)
      if(petal.rotation)petal.rotation.z=a
      parts.push(petal)
    }
    parts.forEach(o=>{o.visible=false})
    return parts
  }
  function show(parts,stamp,now) {
    const visible=stamp>1&&stamp<=now
    for(const part of parts){if(part.visible!==visible)part.visible=visible}
  }
  return {name,build,show}
})
