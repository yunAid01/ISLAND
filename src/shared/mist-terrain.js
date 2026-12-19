(function(root){
  'use strict'
  // The very same contours are used for the mesh and for movement on both peers.
  const seal=points=>Object.freeze(points.map(point=>Object.freeze(point)))
  const soften=points=>points.flatMap(([x,z],i)=>{
    const [nx,nz]=points[(i+1)%points.length]
    return [[x*.8+nx*.2,z*.8+nz*.2],[x*.2+nx*.8,z*.2+nz*.8]]
  })
  const coast=seal(soften(soften([[24,-2],[22,-7],[20,-13],[14,-18],[8,-22],[1,-25],[-8,-23],[-15,-21],[-22,-15],[-25,-7],[-23,-3],[-26,4],[-23,12],[-17,19],[-9,20],[-5,24],[3,24],[9,21],[15,16],[16,11],[20,7],[21,3],[24,2]])))
  const lake=seal([[-9,6],[-7,4.8],[-3,5.5],[.3,6.9],[1.8,9.5],[-.6,11.7],[-3.5,13],[-7.7,12.9],[-10.1,10.7]])
  const river=seal([[-8,10],[-11,11.7],[-12.9,13.2],[-13.2,15.6],[-15,17.8],[-16,19.1],[-17.6,18.2],[-16.4,16.8],[-14.9,15.1],[-14.5,12.6],[-12,10.3],[-9.5,8.7]])
  const cliff=seal([[-16,-2],[-14,-4],[-10,-3.8],[-7.2,-1.1],[-6.5,2.6],[-7.7,5.35],[-11.4,4.45],[-15.7,3.4]])
  const bridge=Object.freeze({xMin:-16.5,xMax:-8.6,z:13.8,halfWidth:.8})
  function inside(points,x,z){
    let yes=false
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j]
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
    }
    return yes
  }
  function walkable(x,z){
    if(!Number.isFinite(x)||!Number.isFinite(z))return false
    if(((x-14)/2.65)**2+((z+11.35)/1.52)**2<1)return false
    if(x>=21&&x<=25.4&&Math.abs(z)<1.13)return true
    const home=typeof module==="object"&&module.exports?require("./home-terrain.js"):root.HomeTerrain
    if(home?.west[1].contains(x,z))return true
    if(!inside(coast,x,z)||inside(cliff,x,z))return false
    const onBridge=x>=bridge.xMin&&x<=bridge.xMax&&Math.abs(z-bridge.z)<=bridge.halfWidth
    return onBridge||(!inside(lake,x,z)&&!inside(river,x,z))
  }
  function safeStep(x,z,toX,toZ){
    if(!walkable(x,z))return walkable(toX,toZ)?{x:toX,z:toZ}:{x:24,z:0}
    if(!Number.isFinite(toX)||!Number.isFinite(toZ))return {x,z}
    const dx=toX-x,dz=toZ-z
    const steps=Math.min(256,Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14)))
    for(let i=0;i<steps;i++){
      const xx=x+dx/steps,zz=z+dz/steps
      if(walkable(xx,zz)){x=xx;z=zz}
      else if(walkable(xx,z))x=xx
      else if(walkable(x,zz))z=zz
      else break
    }
    return {x,z}
  }
  const api=Object.freeze({coast,lake,river,cliff,bridge,walkable,safeStep})
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.MistTerrain=api
})(globalThis)
