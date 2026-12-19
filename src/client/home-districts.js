(function(root){
  'use strict'
  const routes=[
    {id:'apricot',color:0xe2af9e,width:.72,points:[[-3.44,-3.25],[-3.25,-2.28],[-2.15,-1.55],[-1.28,-.65]]},
    {id:'mint',color:0x99bbaa,width:.72,points:[[2.56,-3.25],[2.64,-2.21],[1.96,-1.50],[1.2,-.61]]},
    {id:'wharf',color:0xdcca9c,width:.85,points:[[2.17,.38],[4.65,.12],[7.35,.25],[9.8,-.24],[12.6,-.61],[15.65,-.24],[18.32,.18],[20.8,0]]},
    {id:'fishing',color:0xa5bfa6,width:.68,points:[[11.8,-.54],[12.18,-2.11],[12.81,-3.15],[13.57,-4.79],[14.23,-6.26],[14,-7.8]]},
    {id:'orchard',color:0xc9b17d,width:.74,points:[[-2.27,.22],[-4.67,.56],[-7.62,.44],[-10.23,-.02],[-12.4,-.72],[-15.4,-.14]]}
  ]
  function ribbon(points,width){
    if(points.length<2)return []
    const rails=points.map(([x,z],i)=>{
      const [u,v]=points[Math.max(0,i-1)],[p,q]=points[Math.min(points.length-1,i+1)]
      const length=Math.hypot(p-u,q-v)||1,nx=(q-v)/length*width,nz=(u-p)/length*width
      return [[x+nx,0,z+nz],[x-nx,0,z-nz]]
    })
    const verts=[]
    for(let i=0;i<rails.length-1;i++){
      const [a,b]=rails[i],[c,d]=rails[i+1]
      verts.push(...a,...c,...b,...c,...d,...b)
    }
    return verts
  }
  function build(T,scene){
    const g=new T.Group();g.name='home-districts';scene.add(g)
    const material=c=>new T.MeshStandardMaterial({color:c,roughness:.96,side:T.DoubleSide})
    const disk=(id,r,x,z,y,c)=>{
      const o=new T.Mesh(new T.CircleGeometry(r,48),material(c))
      o.name=id;o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;g.add(o)
      return o
    }
    disk('village-plaza-border',2.47,0,.1,.041,0xc4a583)
    disk('village-plaza',2.27,0,.1,.044,0xe2cda3)
    const tiles=new T.InstancedMesh(new T.CircleGeometry(.11,7).rotateX(-Math.PI/2),material(0xeee0b8),28)
    for(let i=0;i<28;i++){
      const a=i*Math.PI/14
      tiles.setMatrixAt(i,new T.Matrix4().makeTranslation(2.18*Math.cos(a),.048,.1+2.18*Math.sin(a)))
    }
    tiles.name='plaza-stone-inlays';g.add(tiles)
    for(const [i,{id,points,width,color}] of routes.entries()){
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',new T.Float32BufferAttribute(ribbon(points,width),3))
      geometry.computeVertexNormals()
      const path=new T.Mesh(geometry,material(color))
      path.name='home-route-'+id;path.position.y=.031+i*.001;path.receiveShadow=true;g.add(path)
    }
    for(const [i,x,z,angle,c] of [[0,15.9,-.25,Math.PI/2,0x658d86],[1,13.62,-4.97,Math.PI,0x547d70],
      [2,-12.4,-.72,-Math.PI/2,0xa48454]]){
      const arrow=new T.Shape([[-.25,-.20],[0,.29],[.25,-.20],[0,-.11]].map(([a,b])=>new T.Vector2(a,b)))
      const marker=new T.Mesh(new T.ShapeGeometry(arrow).rotateX(-Math.PI/2),material(c))
      marker.name='home-wayfinding-'+i;marker.rotation.y=angle;marker.position.set(x,.049,z);g.add(marker)
    }
    return g
  }
  const api={routes,ribbon,build}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.HomeDistricts=api
})(globalThis)
