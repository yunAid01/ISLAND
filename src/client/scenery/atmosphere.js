// ART-02: warm afternoon lighting, indigo night palette, tone mapping, gentle horizon fog
// and a grid-snapped shadow frustum that follows the player across the expanded island.
// Pure and deterministic: both players see the same light for the same clock hour.
(function(root){
  'use strict'
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
  const smoothstep=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
  const lerp=(a,b,t)=>a+(b-a)*t
  function lerpHex(c0,c1,t){
    const r=Math.round(lerp((c0>>16)&255,(c1>>16)&255,t))
    const g=Math.round(lerp((c0>>8)&255,(c1>>8)&255,t))
    const b=Math.round(lerp(c0&255,c1&255,t))
    return (r<<16)|(g<<8)|b
  }

  function configureRenderer(T,renderer){
    if(!renderer)return renderer
    if(T&&T.ACESFilmicToneMapping!==undefined)renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.02
    if(T&&T.SRGBColorSpace!==undefined)renderer.outputColorSpace=T.SRGBColorSpace
    return renderer
  }

  // Day (12h) -> warm golden afternoon (15h..18h) -> deep indigo night (20h..04h).
  function palette(hour){
    const h=((hour%24)+24)%24
    const distNoon=Math.abs(h-12)
    const afternoon=smoothstep(distNoon,2.2,5.0)*(1-smoothstep(distNoon,5.5,7.8))
    const dusk=smoothstep(distNoon,5.0,8.0)
    const skyColor=lerpHex(lerpHex(0xfff9e7,0xffe8c2,afternoon),0x4f64a8,dusk)
    const groundColor=lerpHex(lerpHex(0xffdfcc,0xf5c89e,afternoon),0x3b3d70,dusk)
    const sunColor=lerpHex(lerpHex(0xfff2cc,0xffd699,afternoon),0xc7b8d8,dusk)
    const fogColor=lerpHex(lerpHex(0xbfe8ec,0xf2d9b8,afternoon),0x273561,dusk)
    // Lower sun elevation in afternoon/dusk casts longer, warmer diorama shadows.
    const sunX=lerp(lerp(-9.5,-13.5,afternoon),-10,dusk)
    const sunY=lerp(lerp(13.5,9.5,afternoon),11.5,dusk)
    const sunZ=lerp(lerp(7.5,10.0,afternoon),7.5,dusk)
    return {
      dusk,afternoon,skyColor,groundColor,
      skyIntensity:lerp(1.52,1.05,dusk),
      sunColor,
      sunIntensity:lerp(lerp(1.92,2.08,afternoon),.46,dusk),
      sunOffset:[sunX,sunY,sunZ],
      emissiveIntensity:dusk*1.35,
      fogColor,fogNear:lerp(42,26,dusk),fogFar:lerp(148,108,dusk)
    }
  }

  // Snap shadow focus to a world grid so moving smoothly never causes shadow edge shimmer.
  function followShadow(sun,x,z,offset,state,{step=1}={}){
    if(!sun||!sun.target||!sun.position)return false
    const sx=Math.round(x/step)*step,sz=Math.round(z/step)*step
    const [ox,oy,oz]=offset
    if(state&&state.x===sx&&state.z===sz&&state.ox===ox&&state.oy===oy&&state.oz===oz)return false
    if(state)Object.assign(state,{x:sx,z:sz,ox,oy,oz})
    sun.target.position.set(sx,0,sz)
    if(typeof sun.target.updateMatrixWorld==='function')sun.target.updateMatrixWorld()
    sun.position.set(sx+ox,oy,sz+oz)
    if(sun.shadow)sun.shadow.needsUpdate=true
    return true
  }

  const api={configureRenderer,palette,followShadow}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.Atmosphere=api
})(typeof globalThis!=='undefined'?globalThis:this)
