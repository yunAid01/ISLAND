(function(root){
  'use strict'
  // New land runs west from a narrow, flat join. Widths are normalized
  // by trapezoidal area, relative to the measured QA shoreline at 5a32dcd.
  function upland(id,start,length,original,relief,colors){
    const N=Math.ceil(length/1.45),M=id===0?134:id===1?74:44
    const rows=[],sin=Math.sin,cos=Math.cos,pi=Math.PI
    let total=0
    for(let i=0;i<=N;i++){
      const t=i/N
      const bays=[
        1+.23*sin(t*17)+.13*cos(t*35),
        1+.19*cos(23*t)-.28*sin(11*t),
        .94+.3*sin(16*t)+.15*cos(24*t),
        1+.22*cos(18*t)+.15*sin(31*t),
        1+.24*sin(19*t)+.13*sin(33*t)
      ]
      const w=Math.pow(Math.max(0,sin(t*pi)),.58)*bays[id]*Math.min(1,i/5)
      total+=w*(i===0||i===N?.5:1)
      rows.push({w})
    }
    const scale=(4*original/length-4)*N/(2*total)
    for(let i=0;i<=N;i++){
      const r=rows[i],t=i/N
      r.width=2+scale*r.w
      const bend=id===2?.86*Math.exp(-(((start-length*t+18)/10)**2)):.29*sin(13*t+id)
      r.center=(r.width-2)*bend
      r.x=start-length*t;r.low=r.center-r.width;r.step=2*r.width/M
      r.y=new Float32Array(M+1)
      for(let j=0;j<=M;j++){
        const z=r.low+r.step*j,u=j/M
        const shoulder=Math.min(1,Math.max(0,(i-2)*length/N/10),(N-i)*length/N/8,Math.min(j,M-j)*r.step/6)
        const ridge=sin(t*pi*3+z*.13)*cos(z*.16+t*6)
        const folds=sin(r.x*.31+z*.27)*cos(z*.39-r.x*.17)
        const caldera=Math.hypot((t-.58)*2.6,z/20)
        const shape=[
          .49+.23*ridge+.17*folds+.1*cos(z*.09),
          .52+.32*sin(t*17+z*.19)+.13*folds,
          .24+.53*(1-Math.exp(-((z-3*sin(12*t))**2)/24))+.15*ridge,
          .36+.46*Math.abs(ridge)+.11*folds,
          .19+.69*Math.exp(-((caldera-.67)**2)/.065)+.08*folds
        ][id]
        r.y[j]=relief*shoulder*Math.max(.02,shape)
      }
    }
    // Limit the grade beside coves, including where a neighbouring
    // cross-section is narrower than this one.
    for(let i=0;i<=N;i++){
      const row=rows[i]
      for(let j=0;j<=M;j++){
        const z=row.low+row.step*j
        for(let k=Math.max(i-7,0);k<=Math.min(i+7,N);k++){
          const other=rows[k]
          const run=Math.abs(other.x-row.x)
          const inset=Math.max(0,other.width-Math.abs(z-other.center))
          row.y[j]=Math.min(row.y[j],.49*Math.hypot(run,inset))
        }
      }
    }
    function sample(x,z,level){
      if(!Number.isFinite(x)||!Number.isFinite(z)||x>start||x<start-length)return level?0:false
      const f=(start-x)*N/length,i=Math.min(N-1,Math.floor(f)),u=f-i
      const a=rows[i],b=rows[i+1],step=a.step*(1-u)+b.step*u
      const q=(z-a.low*(1-u)-b.low*u)/step
      if(q<0||q>M)return level?0:false
      if(!level)return true
      // Same diagonal and barycentric weights as the indexed triangles.
      const j=Math.min(M-1,Math.floor(q)),v=(q-j)*step
      if(v<=a.step*(1-u)){
        const w=v/a.step
        return (1-u-w)*a.y[j]+u*b.y[j]+w*a.y[j+1]
      }
      const w=(step-v)/b.step
      return (1-u)*a.y[j+1]+(u-w)*b.y[j+1]+w*b.y[j]
    }
    const height=(x,z)=>sample(x,z,true)
    const contains=(x,z)=>sample(x,z,false)
    function build(T,parent){
      const positions=[],tints=[],indices=[],uv=[],rim=[]
      const palette=colors.map(c=>new T.Color(c))
      const tint=new T.Color()
      const land=new T.Group();parent.add(land);land.name='western-range-'+id
      for(let i=0;i<=N;i++){
        const row=rows[i]
        for(let j=0;j<=M;j++){
          const x=row.x,z=row.low+j*row.step,y=row.y[j],h=y/relief
          positions.push(x,y,z);uv.push(x*.25,z*.25)
          const path=Math.abs(z-1.35*sin(i*.22))
          tint.copy(palette[0]).lerp(palette[1],Math.min(1,h*1.34))
          if(path<1.8)tint.lerp(palette[2],.68*(1-path/1.8))
          tint.multiplyScalar(.92+.065*sin(x*.73+z)*cos(z*.58)+.055*sin(x*8+z*11))
          tints.push(tint.r,tint.g,tint.b)
          const k=i*(M+1)+j
          if(i<N&&j<M)indices.push(k,k+M+1,k+1,k+1,k+M+1,k+M+2)
        }
        rim.push([row.x,row.low])
      }
      for(let i=N;i>=0;i--)rim.push([rows[i].x,rows[i].low+2*rows[i].width])
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(indices);geo.computeVertexNormals()
      // Repeatable mineral grain, with fine flecks and horizontal seams.
      const pixels=new Uint8Array(64*64*4)
      for(let k=0;k<4096;k++){
        const n=sin(k*431.384+id)*412.57
        const vein=sin((k>>6)*.62+sin(k%64*pi/16))
        const shade=216+Math.floor(32*(n-Math.floor(n)))+(vein>.93?7:0)
        pixels.set([shade,shade,shade,255],k*4)
      }
      const grain=new T.DataTexture(pixels,64,64)
      grain.wrapS=grain.wrapT=T.RepeatWrapping
      grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
      grain.generateMipmaps=true;grain.needsUpdate=true
      const surface=new T.Mesh(geo,new T.MeshStandardMaterial({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,vertexColors:true,map:grain,bumpMap:grain,bumpScale:.026,roughness:id===3?.48:.94}))
      surface.name='upland-'+id;surface.receiveShadow=true;land.add(surface)
      const side=[],strata=[]
      for(let i=0;i<rim.length;i++){
        const [x,z]=rim[i],[a,b]=rim[(i+1)%rim.length]
        for(let k=0;k<3;k++){
          const levels=[0,-.19,-.51,-1.21],y=levels[k],h=levels[k+1]
          side.push(x,y,z,a,y,b,x,h,z,x,h,z,a,y,b,a,h,b)
          tint.copy(palette[k===0?2:3]).multiplyScalar(k===2?.61:.88+.1*sin(i*2))
          for(let j=0;j<6;j++)strata.push(tint.r,tint.g,tint.b)
        }
      }
      const cliff=new T.BufferGeometry()
      cliff.setAttribute('position',new T.Float32BufferAttribute(side,3))
      cliff.setAttribute('color',new T.Float32BufferAttribute(strata,3));cliff.computeVertexNormals()
      land.add(new T.Mesh(cliff,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
      if(root.IslandWater)root.IslandWater.shore(T,land,rim,-.824,1.18)
      // Scatter each biome in small patches. Keep the centre trail clear.
      const batch=[[],[],[]]
      const put=(type,c,x,y,z,w,h,d,tilt=0)=>batch[type].push([c,x,y,z,w,h,d,tilt])
      const seed=n=>Math.abs(sin(n*132.17+id*3.15)*1927.51)%1
      const count=[1730,440,196,170,196][id]
      for(let k=1;k<=count;k++){
        const r=rows[Math.floor((.05+.9*seed(k))*N)]
        const x=r.x,z=r.center+(seed(k+981)*2-1)*(r.width-1)
        if(Math.abs(z)<2.45)continue
        const y=height(x,z),size=.52+.56*seed(k+321)
        const tuft=seed(k+41)
        if(id===4||id===3&&tuft<.5){
          for(let j=-1;j<=1;j++){
            const a=x+j*.29,b=z+.13*j,h=size*(j===0?1.24:.62)
            const base=height(a,b)
            if(!contains(a,b))continue
            if(id===4){
              put(1,0x413847,a,base+h*.32,b,.25,h,.26)
              put(1,tuft>.65?0xff7942:0x756074,a,base+h*.82,b,.24,.076,.25)
            }else put(2,j?0xa6e2f2:0x7dbce6,a,base+h*.42,b,.25,h*1.34,.28,-j*.26)
          }
        }else if(tuft<.42||id===3){
          put(1,0x674735,x,y+.39*size,z,.105*size,1.23*size,.11*size)
          if(id===3||id===1){
            for(let j=0;j<3;j++){
              const w=size*(.81-j*.14)
              put(2,id===3?0xf1fcff:j%2?0x54867a:0x376d68,x,y+size*(.92+j*.4),z,w,1.14*size,w)
            }
          }else{
            const shade=id===2?0x278450:0x65933b
            put(0,shade,x,y+1.09*size,z,.82*size,.61*size,.68*size)
            put(0,id===2?0x83bd35:tuft<.12?0xf1a49b:0x98bc47,x+.21,y+1.48*size,z,.66*size,.52*size,.62*size)
          }
        }else{
          for(let j=0;j<4;j++){
            const a=x+cos(j*2.4)*.42,b=z+sin(j*2.4)*.41
            if(!contains(a,b))continue
            const base=height(a,b)
            put(0,id===1?0x467570:0x59893e,a,base+.06,b,.19,.18,.18)
            put(0,id===1?0xb4e9d8:id===2?0xf76d43:j%2?0xffc453:0xfff2c9,a,base+.24,b,.089,.067,.093)
          }
        }
      }
      const transform=new T.Object3D(),color=new T.Color()
      batch.forEach((list,k)=>{
        if(!list.length)return
        const geo=k===0?new T.IcosahedronGeometry(1,1):new T.CylinderGeometry(k===1?.86:0,1,1,7)
        const plants=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.84}),list.length)
        list.forEach(([c,x,y,z,w,h,d,tilt],i)=>{
          transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.z=tilt
          transform.updateMatrix();plants.setMatrixAt(i,transform.matrix);plants.setColorAt(i,color.setHex(c))
        })
        land.add(plants)
      })
      return land
    }
    return {start,length,rows,build,height,contains}
  }
  const west=[
    upland(0,-49,202,7984,5.2,[0x78ad56,0xd0d36e,0xf2d08b,0xa07455]),
    upland(1,-22.7,94,1612.375,4.7,[0x386e6c,0x95bba1,0xb5b49a,0x575669]),
    upland(2,3,53,450.6875,3.3,[0x247953,0x97cf43,0xe0b977,0x805b3e]),
    upland(3,4,47,388.8125,4.1,[0x85caef,0xf7ffff,0xc8edff,0x5094c8]),
    upland(4,3,51,450.6875,4.8,[0x392c46,0x98615c,0xfb9742,0x543449]),
    upland(5,2.5,47,388.8125,4.2,[0x9e8c3c,0xd47d32,0xe8b548,0x7c4a2e])
  ]
  const positionBudget=280
  const soften=points=>points.flatMap(([x,z],i)=>{
    const [a,b]=points[(i+1)%points.length]
    return [[.85*x+.15*a,.85*z+.15*b],[.15*x+.85*a,.15*z+.85*b]]
  })
  const coast=Object.freeze(soften(soften([[21.75,-3.2],[24,-6],[32,-5],[46,-5],[53,-11],[52,-24],[45,-35],[27,-44],[6,-49],[-9,-46],[-22,-49],[-38,-36],[-47,-26],[-51,-8],[-50,5],[-48,18],[-41,34],[-24,44],[-10,50],[3,47],[18,48],[37,38],[46,27],[51,19],[49,11],[44,4],[32,4.2],[24,5],[21.75,3.2]])).map(Object.freeze))
  const terraces=[
    {id:'terrace-sea-view',x:8,X:14,z:8,Z:12,h:1.6,left:3.2,right:19.2,l:9.5,r:10.5,width:1.05,color:0xa7b783},
    {id:'terrace-orchard-ridge',x:-35,X:-27,z:-9,Z:-4,h:2.15,left:-42,right:-21,l:-7,r:-6,width:1.22,color:0x89a36e}
  ]
  const inBox=(x,z,a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
  // HOME-RELIEF: gentle hills in the open meadows (outside the village, off ramps and ground patches).
  // Each hill (plus its relief skirt) stays clear of the 2.6-wide coastal sand band (coast-beach.js).
  // Smoothstep profile: flat at the rim, steepest slope ≈ 1.5·h/r, well under the 0.19-per-step limit.
  const hills=[
    {id:'hill-west-meadow',x:-36,z:18,r:7,h:2.88},{id:'hill-west-knoll',x:-30,z:27,r:5,h:1.98},
    {id:'hill-west-cove',x:-42,z:4,r:4,h:1.44},{id:'hill-south-dune',x:-20,z:35,r:6,h:2.34},
    {id:'hill-south-lookout',x:-8,z:38,r:7,h:2.88},{id:'hill-northeast-crest',x:35,z:-25,r:9,h:3.42},
    {id:'hill-northeast-shoulder',x:36,z:-16,r:6,h:1.8},{id:'hill-north-knoll',x:23,z:-34,r:6,h:2.16},
    {id:'hill-northwest-knoll',x:-34,z:-27,r:5,h:1.98},{id:'hill-east-bluff',x:43,z:-17,r:6,h:2.34}
  ]
  const smooth=s=>s*s*(3-2*s)
  function hillHeight(x,z){
    let y=0
    for(const k of hills){const d=Math.hypot(x-k.x,z-k.z);if(d<k.r)y+=k.h*smooth(1-d/k.r)}
    return y
  }
  function inside(points,x,z){
    let found=false
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j]
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)found=!found
    }
    return found
  }
  function walkable(x,z){
    if(!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x,z)>positionBudget)return false
    if(((x-14)/2.65)**2+((z+11.35)/1.52)**2<1)return false
    return west[0].contains(x,z)||(x>20&&x<25.44&&Math.abs(z)<1.13)||inside(coast,x,z)
  }
  function earthworkClearance(x,z,padding=.85){
    return terraces.some(t=>inBox(x,z,t.x-padding,t.X+padding,t.z-padding,t.Z+padding)
      ||inBox(x,z,t.left-padding,t.x+padding,t.l-t.width-padding,t.l+t.width+padding)
      ||inBox(x,z,t.X-padding,t.right+padding,t.r-t.width-padding,t.r+t.width+padding))
  }
  function heightAt(x,z){
    if(x<=west[0].start)return west[0].height(x,z)
    for(const t of terraces){
      if(inBox(x,z,t.x,t.X,t.z,t.Z))return t.h
      if(inBox(x,z,t.left,t.x,t.l-t.width,t.l+t.width))return t.h*(x-t.left)/(t.x-t.left)
      if(inBox(x,z,t.X,t.right,t.r-t.width,t.r+t.width))return t.h*(t.right-x)/(t.right-t.X)
    }
    return hillHeight(x,z)
  }
  function canStep(x,z,a,b){
    if(!walkable(a,b)||!Number.isFinite(x)||!Number.isFinite(z))return false
    if(!walkable(x,z))return Math.hypot(x-a,z-b)<.4
    const n=Math.max(1,Math.ceil(Math.hypot(x-a,z-b)/.15))
    let h=heightAt(x,z)
    for(let i=1;i<=n;i++){
      const u=i/n,xx=x+(a-x)*u,zz=z+(b-z)*u,newH=heightAt(xx,zz)
      if(!walkable(xx,zz)||Math.abs(h-newH)>.19)return false
      h=newH
    }
    return true
  }
  function safeStep(x,z,a,b){
    if(!walkable(x,z))return walkable(a,b)?{x:a,z:b}:{x:0,z:0}
    if(canStep(x,z,a,b))return {x:a,z:b}
    if(canStep(x,z,a,z))x=a
    if(canStep(x,z,x,b))z=b
    return {x,z}
  }
  const patches=[
    ['outer-orchard-floor',0xa9ad76,[[-47,-8],[-42,-19],[-30,-21],[-24,-15],[-25,-9],[-37,-10],[-42,-3],[-46,-2]]],
    ['outer-lookout-meadow',0xadc483,[[8,18],[15,15],[25,17],[34,24],[31,31],[20,35],[11,31],[4,25]]],
    ['outer-ridge-woods-floor',0x769969,[[-17,-25],[-19,-38],[-9,-43],[8,-39],[14,-30],[6,-25],[-4,-28]]],
    ['outer-east-promenade',0xcab493,[[25,6],[34,7],[42,8],[46,13],[44,20],[39,24],[35,20],[40,14],[37,11],[27,10]]]
  ]
  // A ramp's walkable incline (outside the flat terrace top), shared by scenery placement.
  const onRamp=(x,z)=>terraces.some(t=>[[t.left,t.x,t.l],[t.X,t.right,t.r]].some(([a,b,c])=>x>=a-.3&&x<=b+.3&&Math.abs(z-c)<=t.width+.3))
  function build(T,scene){
    const group=new T.Group();group.name='expanded-home-terrain';scene.add(group)
    const slopeMeshes=[]
    const shape=p=>new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
    const material=c=>new T.MeshStandardMaterial({color:c,roughness:.97,side:T.DoubleSide})
    function plane(points,y,c,name){
      const mesh=new T.Mesh(new T.ShapeGeometry(shape(points)).rotateX(-Math.PI/2),material(c))
      mesh.name=name;mesh.position.y=y;mesh.receiveShadow=true;group.add(mesh);return mesh
    }
    const grass=material(0xa1ce72)
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=128
      const ink=canvas.getContext('2d')
      if(ink){
        ink.fillStyle='#f4f4e8';ink.fillRect(0,0,128,128)
        let seed=42
        const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
        for(let i=0;i<1200;i++){
          const x=rand()*128,y=rand()*128
          ink.fillStyle=i%4===0?'#ffffffaa':'#6a7c5340';ink.fillRect(x,y,1.2+rand()*2.1,.7+rand()*1.7)
        }
        grass.map=new T.CanvasTexture(canvas);grass.map.colorSpace=T.SRGBColorSpace
        grass.map.wrapS=grass.map.wrapT=T.RepeatWrapping;grass.map.repeat.set(.24,.24)
      }
    }
    const ground=new T.Mesh(new T.ExtrudeGeometry(shape(coast),{depth:.74,bevelEnabled:false}).rotateX(-Math.PI/2),[grass,material(0xb98a5f)])
    ground.name='home-expanded-ground';ground.position.y=-.755;ground.receiveShadow=true;group.add(ground)
    // Hill surface: a height grid over each hill's square, sharing the plateau's grass (same world UVs: u=x, v=-z).
    {
      const step=.75,position=[],uv=[],index=[],colors=[],foot=new T.Color(0x7fae5f),crest=new T.Color(0xf2ffd6),tint=new T.Color()
      for(const k of hills){
        const n=Math.ceil(2*k.r/step),base=position.length/3
        for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
          const x=k.x-k.r+2*k.r*i/n,z=k.z-k.r+2*k.r*j/n
          const y=heightAt(x,z);position.push(x,y+.006,z);uv.push(x,-z)
          tint.setRGB(1,1,1).lerp(foot,Math.min(1,y/.7)*.6).lerp(crest,Math.max(0,Math.min(1,(y-.7)/2.6))*.7);colors.push(tint.r,tint.g,tint.b)
        }
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const a=base+i*(n+1)+j,b=a+n+1
          const cx=k.x-k.r+2*k.r*(i+.5)/n,cz=k.z-k.r+2*k.r*(j+.5)/n
          if(Math.hypot(cx-k.x,cz-k.z)<k.r+step)index.push(a,a+1,b,a+1,b+1,b)
        }
      }
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(position,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      geom.setIndex(index);geom.computeVertexNormals()
      // Its own material: vertex colours shade the foot darker and the crest lighter so the relief reads from above.
      const reliefMaterial=material(0xffffff);reliefMaterial.vertexColors=true;reliefMaterial.side=T.FrontSide
      const relief=new T.Mesh(geom,reliefMaterial);relief.name='home-ground-relief';relief.receiveShadow=true;group.add(relief);slopeMeshes.push(relief)
    }
    const rock=material(0x85786c)
    for(const t of terraces){
      const points=[[t.x,t.z],[t.X,t.z],[t.X,t.Z],[t.x,t.Z]]
      const walls=new T.Mesh(new T.ExtrudeGeometry(shape(points),{depth:t.h-.03,bevelEnabled:false}).rotateX(-Math.PI/2),rock)
      walls.name=t.id+'-retaining-wall';group.add(walls)
      // Retaining-wall stone strips sit behind the walkable ramps; their edge is unchanged.
      const length=t.X-t.x,center=(t.x+t.X)/2
      for(const sign of [-1,1]){
        const edge=sign<0?t.z:t.Z
        for(let j=0;j<3;j++){
          const strip=new T.Mesh(new T.BoxGeometry(length+.035,.095,.063),material([0x6f695f,0x9f9280,0xb8ac93][j]))
          strip.position.set(center,t.h*(.22+j*.26),edge+.018*sign);group.add(strip)
        }
      }
      const posts=new T.InstancedMesh(new T.CylinderGeometry(.075,.098,.59,6),material(0x715847),5)
      for(let i=0;i<5;i++)posts.setMatrixAt(i,new T.Matrix4().makeTranslation(t.x+.18+(length-.36)*i/4,t.h+.275,t.Z-.16))
      group.add(posts)
      const guard=new T.Mesh(new T.BoxGeometry(length-.10,.092,.11),material(0x9d795d))
      guard.position.set(center,t.h+.50,t.Z-.16);group.add(guard)
      slopeMeshes.push(plane(points,t.h,t.color,t.id))
      for(const [a,b,z,y0,y1,name] of [[t.left,t.x,t.l,0,t.h,'west'],[t.X,t.right,t.r,t.h,0,'east']]){
        // Shared height formula for each incline; the sloping surface is not a flat decal.
        const k=t.width,v=[[a,y0+.012,z-k],[b,y1+.012,z-k],[b,y1+.012,z+k],[a,y0+.012,z+k]]
        const geom=new T.BufferGeometry()
        geom.setAttribute('position',new T.Float32BufferAttribute([0,2,1,0,3,2].flatMap(i=>v[i]),3));geom.computeVertexNormals()
        // The flat slab stays as an invisible tap target; what you see is a flight of stone steps with boulder edging.
        const ramp=new T.Mesh(geom,material(0xc8ae82));ramp.name=t.id+'-ramp-'+name;ramp.visible=false;group.add(ramp);slopeMeshes.push(ramp)
        const steps=Math.max(6,Math.round(t.h/.16)),run=(b-a)/steps,rise=(y1-y0)/steps
        const stairs=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material(0xffffff),steps)
        stairs.name=t.id+'-stairs-'+name;stairs.castShadow=stairs.receiveShadow=true
        const stoneTones=[0xb3a38a,0xad9c82,0xb8a88f,0xa99880]
        for(let i=0;i<steps;i++){
          const top=Math.max(y0,y1)===y1?y0+rise*(i+1):y0+rise*i,h=top+.25
          stairs.setMatrixAt(i,new T.Matrix4().makeScale(Math.abs(run)+.02,h,2*k-.08).setPosition(a+run*(i+.5),top-h/2+.012,z))
          stairs.setColorAt(i,new T.Color(stoneTones[(i*7+t.h*10)%4|0]))
        }
        group.add(stairs)
        const edge=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),material(0x9c907f),steps*2)
        edge.name=t.id+'-stair-stones-'+name;edge.castShadow=true
        for(let i=0;i<steps*2;i++){
          const side=i%2?1:-1,u=(Math.floor(i/2)+.5)/steps,y=y0+(y1-y0)*u,size=.11+((i*37)%5)*.018
          edge.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(a+(b-a)*u,y+.02,z+side*(k+.08)),
            new T.Quaternion().setFromEuler(new T.Euler(i*.7,i*1.3,0)),new T.Vector3(size*1.2,size,size)))
        }
        group.add(edge)
        for(const edge of [-1,1]){
          const z0=z+edge*k
          const sub=new T.BufferGeometry()
          sub.setAttribute('position',new T.Float32BufferAttribute([a,0,z0,b,0,z0,b,y1,z0,a,0,z0,b,y1,z0,a,y0,z0],3))
          sub.computeVertexNormals()
          group.add(new T.Mesh(sub,rock))
        }
      }
    }
    for(const [name,c,pts] of patches)plane(pts,.007,c,name)
    const trees=[[-43,-13],[-42,-7],[-39,-19],[-35,-16],[-30,-14],[-34,5],[-42,7],[-37,13],[-23,-28],
      [-15,-30],[-16,-38],[-11,-42],[-8,-34],[-4,-36],[-3,-43],[2,-33],[5,-37],[9,-30],[13,-38],[19,-32],
      [12,26],[18,31],[26,27],[24,22],[27,31],[38,25],[42,19],[40,28],[-12,32],[-8,38],[-18,37],[-25,31]]
    const trunk=new T.InstancedMesh(new T.CylinderGeometry(.19,.33,1.5,7),material(0x89664d),trees.length)
    const crown=new T.InstancedMesh(new T.SphereGeometry(1,10,7),material(0xffffff),trees.length*3)
    const decals=new T.InstancedMesh(new T.CircleGeometry(1,9).rotateX(-Math.PI/2),material(0x6a8958),trees.length)
    trunk.castShadow=crown.castShadow=true
    // VIEW-02: each tree's instance matrices are kept so the close camera can fade a tree in the way.
    const expandedTrees=[]
    for(const [i,[x,z]] of trees.entries()){
      const size=.87+(i%5)*.16,lift=hillHeight(x,z)
      const trunkMatrix=new T.Matrix4().makeScale(size,size,size).setPosition(x,lift+.72*size,z)
      trunk.setMatrixAt(i,trunkMatrix)
      decals.setMatrixAt(i,new T.Matrix4().makeScale(1.35*size,1,.96*size).setPosition(x,lift+.011,z))
      const crownItems=[]
      for(let j=0;j<3;j++){
        const m=new T.Matrix4().makeScale(size*(1.03-.1*j),size*(.69+.05*j),size*.89)
          .setPosition(x+size*.51*(j===0?-1:j===1?1:.08),lift+size*(1.51+j*.34),z+.19*j)
        crown.setMatrixAt(i*3+j,m)
        const colors=z< -24?[0x4d7756,0x60906b,0x729d6f]:x<0?[0x638b4a,0x83a954,0x98b564]:[0x699b64,0x82af69,0x9bc279]
        crown.setColorAt(i*3+j,new T.Color(colors[j]))
        crownItems.push({i:i*3+j,matrix:m,color:colors[j]})
      }
      expandedTrees.push({x,z,trunkIndex:i,trunkMatrix,crownItems})
    }
    group.add(decals,trunk,crown)
    return {group,slopeMeshes,trees:expandedTrees,trunkMesh:trunk,crownMesh:crown}
  }
  const api={west,positionBudget,coast,terraces,hills,hillHeight,patches,onRamp,walkable,heightAt,canStep,safeStep,earthworkClearance,build}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.HomeTerrain=api
})(globalThis)
