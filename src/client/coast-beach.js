(function(root){
  'use strict'
  // Beach seen from above: grass -> dry sand -> wet sand -> foam -> shallow -> deep water.
  // Everything here is visual only; walkable land stays HomeTerrain.coast.
  // Match Ground.palettes.sand (ground-texture.js) so inner and outer beaches blend seamlessly.
  const SAND=0xf6dca2,SAND_EDGE=0xe5c486,WET=0xc9a46a,UNDER=0xa88a5e
  function area(ring){let a=0;for(let i=0;i<ring.length;i++){const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];a+=x*v-z*u}return a}
  // Positive distance pushes the ring away from the island, negative pulls it inland.
  function offsetRing(ring,distance,widthAt){
    const sign=area(ring)>=0?1:-1
    return ring.map(([x,z],i)=>{
      const [a,b]=ring[(i+ring.length-1)%ring.length],[c,d]=ring[(i+1)%ring.length]
      const len=Math.hypot(c-a,d-b)||1
      const amount=distance*(widthAt?widthAt(x,z):1)
      return [x+sign*(d-b)*amount/len,z-sign*(c-a)*amount/len]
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
  function sandBand(T,parent,coast,{y=-.007,width=2.6,skip,widthAt}={}){
    const rings=[{ring:offsetRing(coast,-width,widthAt),y,color:SAND},{ring:offsetRing(coast,-width*.35,widthAt),y,color:SAND},{ring:coast,y,color:SAND_EDGE}]
    const mesh=new T.Mesh(strip(T,rings,skip),material(T))
    mesh.name='home-sand-band';mesh.receiveShadow=true;parent.add(mesh)
    return mesh
  }
  function apron(T,parent,coast,{top=-.015,bottom=-1.2,width=3.2,waterY=-.84,skip,widthAt}={}){
    const waterline=width*(top-waterY)/(top-bottom)
    const at=d=>top+(bottom-top)*d/width
    const rings=[[0,SAND_EDGE],[waterline*.62,SAND_EDGE],[waterline,WET],[width,UNDER]]
      .map(([d,color])=>({ring:d?offsetRing(coast,d,widthAt):coast,y:d===width?bottom:d?at(d):top,color}))
    const mesh=new T.Mesh(strip(T,rings,skip),material(T))
    mesh.name='home-beach-apron';mesh.receiveShadow=true;mesh.userData.waterline=waterline;parent.add(mesh)
    return mesh
  }
  // WAVE-01: waves run up the sandy slope and slide back. A see-through sheet over the apron from just
  // under the water line (uv.x 0) up onto the wet sand (uv.x 1); its edge carries lacy foam and leaves a
  // darker wet trail as it recedes. Fast run-up, slow backwash, phase drifting along the shore.
  const swashFragment=`
    uniform float uSeconds,uMotion;
    uniform vec3 uFoam,uFilm,uWet;
    varying vec2 vSwash;
    void main(){
      float along=vSwash.y,x=vSwash.x;
      float c=fract(uSeconds*0.19+along*0.012+0.18*sin(along*0.05));
      float reach=mix(0.62,mix(smoothstep(0.0,0.3,c),1.0-smoothstep(0.3,1.0,c),step(0.3,c)),uMotion);
      reach=0.08+0.8*reach+0.035*sin(along*1.7+uSeconds*0.6)+0.02*sin(along*4.3);
      float film=1.0-smoothstep(reach-0.02,reach,x);
      float lace=0.55+0.45*sin(along*6.0+x*30.0+uSeconds*1.3)*sin(along*2.3-uSeconds*0.7);
      float edge=(1.0-smoothstep(0.0,0.09,abs(x-reach)))*(0.45+0.55*lace);
      float wet=step(reach,x)*(1.0-smoothstep(0.6,0.98,x))*0.32;
      vec3 hue=mix(uWet,uFilm,film);
      hue=mix(hue,uFoam,clamp(edge*1.2+film*(1.0-x)*0.15,0.0,1.0));
      float alpha=max(wet,film*(0.38+0.35*(1.0-x)))+edge*0.9;
      gl_FragColor=vec4(hue,clamp(alpha,0.0,0.92));
      #include <colorspace_fragment>
    }`
  const swashVertex=`
    varying vec2 vSwash;
    void main(){vSwash=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`
  function swash(T,parent,coast,{top=-.015,bottom=-1.2,width=3.2,waterY=-.84,skip,widthAt,lift=.012}={}){
    const waterline=width*(top-waterY)/(top-bottom)
    const at=d=>top+(bottom-top)*d/width
    const sea=Math.min(width,waterline+.5),land=waterline*.18
    const a=offsetRing(coast,sea,widthAt),b=offsetRing(coast,land,widthAt),n=coast.length
    const pos=[],uv=[]
    let along=0
    const put=(ring,i,d,u,v)=>{const [x,z]=ring[i%n];pos.push(x,at(d)+lift,z);uv.push(u,v)}
    for(let i=0;i<n;i++){
      const [x,z]=coast[i],[p,q]=coast[(i+1)%n],next=along+Math.hypot(p-x,q-z)
      if(!(skip&&[a[i],b[i],a[(i+1)%n],b[(i+1)%n]].some(pt=>skip(...pt)))){
        put(a,i,sea,0,along);put(b,i,land,1,along);put(b,i+1,land,1,next)
        put(a,i,sea,0,along);put(b,i+1,land,1,next);put(a,i+1,sea,0,next)
      }
      along=next
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    const sheet=new T.Mesh(g,new T.ShaderMaterial({
      uniforms:{uSeconds:{value:0},uMotion:{value:1},uFoam:{value:new T.Color(0xffffff)},uFilm:{value:new T.Color(0x9fe3dc)},uWet:{value:new T.Color(0x9c7a4c)}},
      transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:swashVertex,fragmentShader:swashFragment
    }))
    sheet.name='home-swash';sheet.renderOrder=2;parent.add(sheet)
    return sheet
  }
  const api={offsetRing,sandBand,apron,swash,colors:{SAND,SAND_EDGE,WET,UNDER}}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.CoastBeach=api
})(globalThis)
