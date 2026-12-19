const test=require('node:test')
const assert=require('node:assert/strict')
const T=require('../../public/vendor/three.min.js')
const {offsetRing,sandBand,apron}=require('../../src/client/coast-beach.js')
const square=[[0,0],[4,0],[4,4],[0,4]]
function inside(points,x,z){let hit=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[c,d]=points[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit}return hit}
test('바깥으로 민 해안선은 섬 밖에, 안으로 민 해안선은 섬 안에 있다',()=>{
  for(const ring of [square,[...square].reverse()]){
    for(const [x,z] of offsetRing(ring,1))assert.ok(!inside(square,x,z),`outside ${x},${z}`)
    for(const [x,z] of offsetRing(ring,-1))assert.ok(inside(square,x,z),`inside ${x},${z}`)
  }
})
test('모래 띠는 걸을 수 있는 땅 위에 얇게 깔리고 물가 쪽이 더 진하다',()=>{
  const group=new T.Group()
  const band=sandBand(T,group,square,{y:.01,width:1})
  assert.equal(band.name,'home-sand-band')
  const p=band.geometry.attributes.position,c=band.geometry.attributes.color
  assert.ok(p.count>=square.length*6)
  for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-.01)<1e-6)
  assert.ok(c,'vertex colors')
  assert.equal(band.receiveShadow,true)
})
test('모래 비탈은 해안선 높이에서 바다 밑까지 내려가 갈색 벽을 덮는다',()=>{
  const group=new T.Group()
  const slope=apron(T,group,square,{top:-.015,bottom:-1.2,width:3,waterY:-.84})
  assert.equal(slope.name,'home-beach-apron')
  const p=slope.geometry.attributes.position
  let hi=-9,lo=9
  for(let i=0;i<p.count;i++){hi=Math.max(hi,p.getY(i));lo=Math.min(lo,p.getY(i))}
  assert.ok(Math.abs(hi+.015)<1e-6);assert.ok(Math.abs(lo+1.2)<1e-6)
  for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)+1.2)<1e-6)assert.ok(!inside(square,p.getX(i),p.getZ(i)))
  assert.ok(slope.geometry.attributes.color,'젖은 모래 색')
  assert.ok(slope.userData.waterline>0&&slope.userData.waterline<3,'물이 비탈 중간에서 만난다')
})
test('항구처럼 빼라고 한 구간에는 모래를 깔지 않는다',()=>{
  const group=new T.Group()
  const all=sandBand(T,group,square,{width:1}).geometry.attributes.position.count
  const cut=sandBand(T,group,square,{width:1,skip:(x,z)=>x>3&&z>3}).geometry.attributes.position.count
  assert.ok(cut<all)
  const p=apron(T,group,square,{skip:(x,z)=>x>3&&z>3}).geometry.attributes.position
  for(let i=0;i<p.count;i++)assert.ok(!(p.getX(i)>3.5&&p.getZ(i)>3.5&&Math.abs(p.getY(i)+.015)<1e-6))
})

test('해변 모래 색이 ground-texture 모래 팔레트와 맞는다', () => {
  const Ground = require('../../src/client/scenery/ground-texture.js');
  const { colors } = require('../../src/client/coast-beach.js');
  assert.equal(colors.SAND, parseInt(Ground.palettes.sand.base.slice(1), 16));
  assert.equal(colors.SAND_EDGE, parseInt(Ground.palettes.sand.deep.slice(1), 16));
});
