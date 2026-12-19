// LANDMARK-ICE: 얼음섬에는 멀리서도 알아볼 수 있는 얼음 종탑이 하나 서 있다.
const test=require('node:test')
const assert=require('node:assert/strict')
const T=require('../../public/vendor/three.min.js')
const {createIceBell}=require('../../src/client/landmark/ice-bell.js')

test('얼음 종탑은 이름 붙은 하나의 무리로, 섬 안쪽에 우뚝 선다',()=>{
  const island=new T.Group()
  const bell=createIceBell(T,island)
  assert.equal(bell.group.parent,island)
  assert.equal(bell.group.name,'landmark:ice-bell')
  const box=new T.Box3().setFromObject(bell.group)
  assert.ok(box.max.y>3.2,'나무(약 2.3)보다 높아 멀리서 보인다')
  assert.ok(Math.hypot(bell.group.position.x-14,bell.group.position.z)<11-2,'섬 가장자리 안쪽')
})

test('기둥에는 부딪히고, 아치 아래로는 지나갈 수 있다',()=>{
  const bell=createIceBell(T,new T.Group())
  const {x,z}=bell.group.position
  for(const p of bell.pillars)assert.ok(bell.blocks(x+p.x,z+p.z),'기둥 자리는 막힘')
  assert.equal(bell.blocks(x,z),false,'아치 한가운데는 지나감')
  assert.equal(bell.blocks(x+4,z+4),false)
})

test('종은 천천히 흔들리고, 움직임 줄이기 설정이면 가만히 있다',()=>{
  const bell=createIceBell(T,new T.Group())
  bell.update(0);const a=bell.bell.rotation.z
  bell.update(900);assert.notEqual(bell.bell.rotation.z,a)
  bell.update(900,true);assert.equal(bell.bell.rotation.z,0)
})

test('종탑이 연못·낚시터·괴물·몹(부엉이·여우)·보물·선착장 자리를 막지 않는다',()=>{
  const bell=createIceBell(T,new T.Group())
  for(const [px,pz] of [[14,-11.35],[14,-8],[17,0],[21,0],[24,0],[9,6],[11,-7]])
    assert.ok(Math.hypot(bell.group.position.x-px,bell.group.position.z-pz)>3.5)
})
