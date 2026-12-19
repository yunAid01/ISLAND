(function(root){
  'use strict'
  const palettes={home:[0x206681,0x479eb0,0x91e1d8],expedition:[0x285d82,0x4599b1,0xb2ebe4],mist:[0x2c4a72,0x426f93,0xb7e1e2],lava:[0x2b2434,0x4c3648,0xff9b4a]}
  // Two swells share the same world-space height for water and its foam.
  // Three smooth layered swells with the same 0.121 envelope for fluid wave motion.
  const displacement=`
    uniform float uSeconds,uMotion;
    float swellHeight(vec2 p){
      float first=sin(dot(p,vec2(0.43,0.66))-uSeconds*1.22);
      float second=sin(dot(p,vec2(-0.59,0.28))-uSeconds*0.84);
      float third=cos(dot(p,vec2(0.24,-0.74))+uSeconds*1.56);
      return uMotion*(first*0.062+second*0.036+third*0.023);
    }
  `
  const worldVertex=`
    varying vec2 vPoint;
    varying float vLift;
    ${displacement}
    void main(){
      vec4 world=modelMatrix*vec4(position,1.0);
      vPoint=world.xz;
      vLift=swellHeight(vPoint);
      world.y += vLift;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`
  const waterFragment=`
    uniform float uSeconds;
    uniform vec3 uDeep,uLight,uGlint;
    varying vec2 vPoint;
    varying float vLift;
    void main(){
      vec2 p=vPoint;
      float phase=0.8*p.x+1.16*p.y+0.63*sin(0.64*p.x-0.27*p.y+uSeconds*0.22)+uSeconds*1.15;
      float swell=0.5+0.5*sin(phase);
      float crossSwell=0.5+0.5*cos(0.33*p.x-0.78*p.y-uSeconds*0.72);
      float ripple=0.5+0.5*sin(1.45*p.x-1.1*p.y+uSeconds*1.75);
      vec3 water=mix(uDeep,uLight,clamp(0.18+swell*0.34+crossSwell*0.21+ripple*0.08+vLift*1.45,0.06,0.91));
      float streak=smoothstep(0.965,0.999,swell)*smoothstep(0.68,0.97,crossSwell)+smoothstep(0.94,0.995,ripple)*smoothstep(0.05,0.12,vLift)*0.45;
      gl_FragColor=vec4(mix(water,uGlint,clamp(streak*0.62,0.0,0.88)),1.0);
      #include <colorspace_fragment>
    }`
  const foamVertex=`
    varying vec2 vFoam;
    ${displacement}
    void main(){
      vFoam=uv;
      vec4 world=modelMatrix*vec4(position,1.0);
      world.y += swellHeight(world.xz);
      gl_Position=projectionMatrix*viewMatrix*world;
    }
  `
  const foamFragment=`
    uniform float uSeconds;
    uniform vec3 uTint;
    varying vec2 vFoam;
    void main(){
      float pulse=0.38+0.16*sin(vFoam.y*0.87-uSeconds*2.1);
      float front=1.0-smoothstep(0.017,0.074,abs(vFoam.x-pulse));
      float tail=1.0-smoothstep(0.025,0.12,abs(vFoam.x-pulse-0.25));
      float broken=0.33+0.67*smoothstep(-0.25,0.76,cos(vFoam.y*2.36)+0.29*sin(vFoam.y*0.55));
      float shallow=(1.0-smoothstep(0.0,1.0,vFoam.x))*.24;
      vec3 hue=mix(uTint*vec3(.55,.92,.88),uTint,clamp(front+tail,0.0,1.0));
      gl_FragColor=vec4(hue,shallow+(0.56*front+0.20*tail)*broken);
      #include <colorspace_fragment>
    }`
  function ocean(T,parent,{x=0,z=0,radius=48,y=-.842,palette='home'}={}){
    const [deep,light,glint]=palettes[palette]||palettes.home
    const material=new T.ShaderMaterial({
      uniforms:{uSeconds:{value:0},uMotion:{value:1},uDeep:{value:new T.Color(deep)},uLight:{value:new T.Color(light)},uGlint:{value:new T.Color(glint)}},
      vertexShader:worldVertex,fragmentShader:waterFragment
    })
    const water=new T.Mesh(new T.RingGeometry(0,radius,64,32).rotateX(-Math.PI/2),material)
    water.name='moving-water-'+palette;water.position.set(x,y,z);parent.add(water)
    return water
  }
  function shore(T,parent,coast,y=-.828,halfWidth=1.35,widthAt){
    const pos=[],uv=[]
    let area=0,along=0
    for(let i=0;i<coast.length;i++){
      const [x,z]=coast[i],[nx,nz]=coast[(i+1)%coast.length]
      area+=x*nz-z*nx
    }
    const sign=area>=0?1:-1
    const out=coast.map(([x,z],i)=>{
      const [a,b]=coast[(i+coast.length-1)%coast.length],[c,d]=coast[(i+1)%coast.length]
      const len=Math.hypot(c-a,d-b)||1
      const w=halfWidth*(widthAt?widthAt(x,z):1)
      return [x+sign*(d-b)*w/len,z-sign*(c-a)*w/len]
    })
    function v(point,across,dist){pos.push(point[0],y,point[1]);uv.push(across,dist)}
    coast.forEach((p,i)=>{
      const j=(i+1)%coast.length,q=coast[j],next=along+Math.hypot(q[0]-p[0],q[1]-p[1])
      v(p,0,along);v(q,0,next);v(out[j],1,next)
      v(p,0,along);v(out[j],1,next);v(out[i],1,along)
      along=next
    })
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    const material=new T.ShaderMaterial({
      uniforms:{uSeconds:{value:0},uMotion:{value:1},uTint:{value:new T.Color(0xccfff4)}},
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:foamVertex,fragmentShader:foamFragment
    })
    const waves=new T.Mesh(geometry,material)
    waves.name='rolling-shore-foam';parent.add(waves)
    return waves
  }
  function time(parent,t,reduced){
    for(const child of parent.children){
      const clock=child.material?.uniforms?.uSeconds
      if(clock){
        clock.value=reduced?0:t/1000
        child.material.uniforms.uMotion.value=reduced?0:1
      }
    }
  }
  const api={ocean,shore,time}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.IslandWater=api
})(globalThis)
