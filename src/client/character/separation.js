// MOVE-01: keep characters and pets from stacking on top of each other (radius 0.45)
// and ensure pet movement never steps into water or unwalkable terrain.
(function(root){
  'use strict'

  function separate(actors,{radius=.45,canStand,iterations=2}={}){
    const minDist=radius*2
    for(let iter=0;iter<iterations;iter++){
      for(let i=0;i<actors.length;i++){
        for(let j=i+1;j<actors.length;j++){
          const a=actors[i],b=actors[j]
          let dx=b.x-a.x,dz=b.z-a.z
          let dist=Math.hypot(dx,dz)
          if(dist>=minDist)continue
          if(dist<1e-5){dx=1;dz=0;dist=1}
          const push=minDist-dist
          const nx=dx/dist,nz=dz/dist
          const aShare=a.pinned?0:b.pinned?1:.5
          const bShare=b.pinned?0:a.pinned?1:.5
          if(aShare>0){
            const ax=a.x-nx*push*aShare,az=a.z-nz*push*aShare
            if(!canStand||canStand(ax,az)){a.x=ax;a.z=az}
          }
          if(bShare>0){
            const bx=b.x+nx*push*bShare,bz=b.z+nz*push*bShare
            if(!canStand||canStand(bx,bz)){b.x=bx;b.z=bz}
          }
        }
      }
    }
    return actors
  }

  function safePetTarget(fromX,fromZ,toX,toZ,terrain){
    if(!terrain||typeof terrain.safeStep!=='function')return {x:toX,z:toZ}
    if(terrain.canStep(fromX,fromZ,toX,toZ))return {x:toX,z:toZ}
    // Step incrementally toward target and stop at the last walkable spot before water/cliff.
    const dist=Math.hypot(toX-fromX,toZ-fromZ)
    const steps=Math.max(1,Math.ceil(dist/.5))
    let cur={x:fromX,z:fromZ}
    for(let i=1;i<=steps;i++){
      const u=i/steps
      const next=terrain.safeStep(cur.x,cur.z,fromX+(toX-fromX)*u,fromZ+(toZ-fromZ)*u)
      if(next.x===cur.x&&next.z===cur.z)break
      cur=next
    }
    return cur
  }

  const api={separate,safePetTarget}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.Separation=api
})(typeof globalThis!=='undefined'?globalThis:this)
