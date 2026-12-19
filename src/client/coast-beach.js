(function(root){
  'use strict'
  // Beach seen from above: grass -> dry sand -> wet sand -> foam -> shallow -> deep water.
  // Everything here is visual only; walkable land stays HomeTerrain.coast.
  const SAND=0xf3cf82,SAND_EDGE=0xe8bd73,WET=0xc79f66,UNDER=0xa88a5e
  function area(ring){let a=0;for(let i=0;i<ring.length;i++){const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];a+=x*v-z*u}return a}
  // Positive distance pushes the ring away from the island, negative pulls it inland.
  function offsetRing(ring,distance){
    const sign=area(ring)>=0?1:-1
    return ring.map(([x,z],i)=>{
      const [a,b]=ring[(i+ring.length-1)%ring.length],[c,d]=ring[(i+1)%ring.length]
      const len=Math.hypot(c-a,d-b)||1
      return [x+sign*(d-b)*distance/len,z-sign*(c-a)*distance/len]
    })
  }
  // A closed strip through several rings: [{ring,y,color}] from inland to sea.
  function strip(T,rings,skip){
    const pos=[],col=[],tmp=new T.Color()
    const n=rings[0].ring.length
    const put=(r,i)=>{const [x,z]=r.ring[i%n];pos.push(x,r.y,z);tmp.set(r.color);col.push(tmp.r,tmp.g,tmp.b)}
    for(let k=0;k<rings.length-1;k++){
      const a=rings[k],b=rings[k+1]
      for(let i=0;i<n;i++){if(skip&&[a.ring[i],b.ring[i],a.ring[(i+1)%n],b.ring[(i+1)%n]].some(q=>skip(...q)))continue;put(a,i);put(b,i);put(b,i+1);put(a,i);put(b,i+1);put(a,i+1)}
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    g.computeVertexNormals()
    return g
  }
  function material(T){return new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})}
  function sandBand(T,parent,coast,{y=-.007,width=2.6,skip}={}){
    const rings=[{ring:offsetRing(coast,-width),y,color:SAND},{ring:offsetRing(coast,-width*.35),y,color:SAND},{ring:coast,y,color:SAND_EDGE}]
    const mesh=new T.Mesh(strip(T,rings,skip),material(T))
    mesh.name='home-sand-band';mesh.receiveShadow=true;parent.add(mesh)
    return mesh
  }
  function apron(T,parent,coast,{top=-.015,bottom=-1.2,width=3.2,waterY=-.84,skip}={}){
    const waterline=width*(top-waterY)/(top-bottom)
    const at=d=>top+(bottom-top)*d/width
    const rings=[[0,SAND_EDGE],[waterline*.62,SAND_EDGE],[waterline,WET],[width,UNDER]]
      .map(([d,color])=>({ring:d?offsetRing(coast,d):coast,y:d===width?bottom:d?at(d):top,color}))
    const mesh=new T.Mesh(strip(T,rings,skip),material(T))
    mesh.name='home-beach-apron';mesh.receiveShadow=true;mesh.userData.waterline=waterline;parent.add(mesh)
    return mesh
  }
  const api={offsetRing,sandBand,apron}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.CoastBeach=api
})(globalThis)
