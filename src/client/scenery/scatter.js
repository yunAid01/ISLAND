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
  function scatterPlan({seed=1,count,bounds:[x0,z0,x1,z1],minGap=.5,accept=()=>true,maxTries=count*30}){
    let state=(seed>>>0)||1
    const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
    const cell=minGap/Math.SQRT2,grid=new Map(),items=[]
    const key=(i,j)=>i*100003+j
    for(let tries=0;tries<maxTries&&items.length<count;tries++){
      const x=x0+rand()*(x1-x0),z=z0+rand()*(z1-z0),k=rand()
      if(!accept(x,z))continue
      const i=Math.floor((x-x0)/cell),j=Math.floor((z-z0)/cell)
      let near=false
      for(let a=-2;a<=2&&!near;a++)for(let b=-2;b<=2&&!near;b++){
        const p=grid.get(key(i+a,j+b))
        if(p&&Math.hypot(p.x-x,p.z-z)<minGap)near=true
      }
      if(near)continue
      const item={x:Math.round(x*1000)/1000,z:Math.round(z*1000)/1000,k}
      grid.set(key(i,j),item);items.push(item)
    }
    return items
  }
  const api={scatterPlan,insidePolygon}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.Scatter=api
})(typeof globalThis!=='undefined'?globalThis:this)
