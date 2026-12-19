// Reusable placement for small scenery details (grass tufts, flowers, pebbles) on any island.
// Pure and seeded: both players' screens compute the same spots, and tests can check them in Node.
// It only decides WHERE; the caller draws with its own batched shapes (no new draw calls).
(function(root){
  'use strict'
  function insidePolygon(points,x,z){
    let found=false
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [ax,az]=points[i],[bx,bz]=points[j]
      if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)found=!found
    }
    return found
  }
  // Dart throwing on a coarse grid: up to `count` items, each at least `minGap` apart.
  // Each item carries k (0..1) so the caller can pick a variant without another random stream.
  // clusterChance: after a placed item, try 1-2 buddies close by, so tufts and stones grow in clumps.
  function scatterPlan({seed=1,count,bounds:[x0,z0,x1,z1],minGap=.5,accept=()=>true,maxTries=count*30,clusterChance=0,clusterSpread=minGap*1.5}){
    let state=(seed>>>0)||1
    const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
    const cell=minGap/Math.SQRT2,grid=new Map(),items=[]
    const key=(i,j)=>i*100003+j
    function tryPlace(x,z,k){
      if(x<x0||x>x1||z<z0||z>z1||!accept(x,z))return null
      const rx=Math.round(x*1000)/1000,rz=Math.round(z*1000)/1000
      const i=Math.floor((rx-x0)/cell),j=Math.floor((rz-z0)/cell)
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
        const p=grid.get(key(i+a,j+b))
        if(p&&Math.hypot(p.x-rx,p.z-rz)<minGap)return null
      }
      const item={x:rx,z:rz,k}
      grid.set(key(i,j),item);items.push(item)
      return item
    }
    for(let tries=0;tries<maxTries&&items.length<count;tries++){
      const base=tryPlace(x0+rand()*(x1-x0),z0+rand()*(z1-z0),rand())
      if(!base||!clusterChance||rand()>=clusterChance)continue
      const buddies=1+(rand()<.45?1:0)
      for(let c=0;c<buddies&&items.length<count;c++){
        const ang=rand()*Math.PI*2,dist=minGap+rand()*clusterSpread
        tryPlace(base.x+Math.cos(ang)*dist,base.z+Math.sin(ang)*dist,rand())
      }
    }
    return items
  }
  const api={scatterPlan,insidePolygon}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.Scatter=api
})(typeof globalThis!=='undefined'?globalThis:this)
