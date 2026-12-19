'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const T = require('../../public/vendor/three.min.js')

function load() {
  const context = { T, document: {createElement() {
    const strokes = []
    const g = new Proxy({}, { get: (_,method) => (...args) => strokes.push([method,...args]) })
    return {strokes,getContext:()=>g}
  }}, Path2D:class {constructor(d){this.d=d}},
  ball(color,x,y,z,w,h,d,parent){
    const part=new T.Mesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({color}))
    part.position.set(x,y,z);part.scale.set(w,h,d);parent.add(part)
    return part
  },
  cyl(color,x,y,z,w,h,b=w,n=9){
    const part=new T.Mesh(new T.CylinderGeometry(w,b,h,n),new T.MeshStandardMaterial({color}))
    part.position.set(x,y,z);return part
  }}
  vm.createContext(context)
  vm.runInContext(fs.readFileSync('src/client/voyage.js','utf8'),context)
  return context
}
function rig(){
  const joint=()=>new T.Group().add(new T.Mesh())
  const faceMat=new T.MeshStandardMaterial()
  const fur=new T.Mesh(new T.SphereGeometry(),[faceMat,new T.MeshStandardMaterial()])
  return {head:new T.Group().add(fur),p:new T.Group(),body:new T.Group(),shadow:new T.Group(),fur,faceMat,
    maps:[new T.Texture(),new T.Texture()],coat:new T.Mesh(),ears:[joint(),joint()],
    arms:[joint(),joint()],legs:[joint(),joint()]}
}
// CHAR-01 (docs/CHARACTERS.md): the two followers are pets like 복슬이 — 곰돌이 and 토끼 — not copies of the players.
test('곰돌이는 둥근 귀, 토끼는 위로 선 긴 귀로 실루엣이 다르다',()=>{
  const {dressPet}=load()
  const bear=rig(),bunny=rig()
  dressPet(bear,0);dressPet(bunny,1)
  assert.equal(bear.p.name,'bear-pet');assert.equal(bunny.p.name,'rabbit-pet')
  const ears=(p,name)=>{const list=[];p.head.traverse(o=>{if(o.name===name)list.push(o)});return list}
  assert.equal(ears(bear,'bear-ear').length,2);assert.equal(ears(bear,'rabbit-ear').length,0)
  assert.equal(ears(bunny,'rabbit-ear').length,2);assert.equal(ears(bunny,'bear-ear').length,0)
  for(const ear of ears(bunny,'rabbit-ear'))assert.ok(ear.scale.y>2*ear.scale.x,'rabbit ears are long')
  for(const ear of ears(bear,'bear-ear'))assert.ok(Math.abs(ear.scale.y-ear.scale.x)<.05,'bear ears are round')
  // The old floppy dog ears of the shared rig are hidden, not removed (the rig animates them).
  for(const p of [bear,bunny])for(const ear of p.ears)assert.equal(ear.children[0].visible,false)
  const strokes=p=>p.faceMat.map.image.strokes
  assert.notDeepEqual(strokes(bear),strokes(bunny))
  assert.notEqual(bear.coat.material.color.getHex(),bunny.coat.material.color.getHex())
})
test('펫 장난의 기본·깜짝·삐침·웃음 표정이 다르고 복귀할 때 텍스처와 관절을 재사용한다',()=>{
  const {dressPet}=load()
  for(const id of [0,1]){
    const p=rig(),arm=p.arms[0],leg=p.legs[0]
    const update=dressPet(p,id)
    const face=p.faceMat
    const frames=[Infinity,400,1900,3950,Infinity].map(age=>{
      update(age,800)
      return face.map
    })
    assert.equal(new Set(frames.map(f=>JSON.stringify(f.image.strokes))).size,4)
    assert.equal(frames[0],frames[4])
    assert.equal(p.arms[0],arm);assert.equal(p.legs[0],leg)
    p.head.updateMatrixWorld()
    p.head.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
})
test('펫 메뉴 이름이 꾸익씨 동료가 아니라 곰돌이·토끼다',()=>{
  const html=fs.readFileSync('public/index.html','utf8')
  assert.match(html,/곰돌이·토끼·용용이/)
  assert.doesNotMatch(html,/꾸익씨 동료/)
})

// PET-01: 용용이 — our own chubby mint-green baby dragon: round nub horns, round ears,
// plump cheeks, a plain cream belly, small wings, back nubs and a wagging tail.
// No branched antlers, single fang, cheek whiskers or striped belly (that combo is a real mascot).
test('용용이는 둥근뿔·둥근귀·크림배·날개·등돌기·꼬리가 있는 민트초록 아기용이다',()=>{
  const {dressPet}=load()
  const dragon=rig(), bear=rig()
  dressPet(dragon,2);dressPet(bear,0)
  assert.equal(dragon.p.name,'dragon-pet')
  const count=(p,name)=>{let n=0;for(const root of [p.head,p.body])root.traverse(o=>{if(o.name===name)n++});return n}
  assert.equal(count(dragon,'dragon-horn'),2)
  assert.equal(count(dragon,'dragon-horn-branch'),0,'plain round horns, no antler branches')
  assert.equal(count(dragon,'dragon-ear'),2)
  assert.equal(count(dragon,'dragon-wing'),2)
  assert.equal(count(dragon,'dragon-spike'),3)
  assert.equal(count(dragon,'dragon-belly'),1)
  assert.equal(count(dragon,'pet-tail'),1)
  assert.equal(count(dragon,'bear-ear')+count(dragon,'rabbit-ear'),0)
  assert.equal(count(bear,'dragon-horn'),0)
  const green=new T.Color(dragon.arms[0].children[0].material.color)
  assert.ok(green.g>green.r&&green.g>green.b,'mint-green body')
  assert.equal(dragon.coat.material.color.getHex(),dragon.arms[0].children[0].material.color.getHex(),'chibi green body coat')
  for(const ear of dragon.ears)assert.equal(ear.children[0].visible,false)
})

test('PET-01 퀄리티: 용용이는 둥근 뿔·볼록 볼·날개 퍼덕임·꼬리 흔들기·4표정이 동작한다', () => {
  const { dressPet } = load();
  const dragon = rig();
  const update = dressPet(dragon, 2);
  let cheeks = 0, ears = 0, fangs = 0, branches = 0;
  const horns = [], wings = [];
  let tail = null;
  for (const root of [dragon.head, dragon.body]) {
    root.traverse(o => {
      if (o.name === 'dragon-cheek') cheeks++;
      if (o.name === 'dragon-ear') ears++;
      if (o.name === 'dragon-fang') fangs++;
      if (o.name === 'dragon-horn-branch') branches++;
      if (o.name === 'dragon-horn') horns.push(o);
      if (o.name === 'dragon-wing') wings.push(o);
      if (o.name === 'pet-tail') tail = o;
    });
  }
  assert.equal(cheeks, 2, 'plump dumpling cheeks exist');
  assert.equal(ears, 2, 'rounded green ears flank the horns');
  assert.equal(branches, 0, 'no antler side branches');
  assert.equal(fangs, 0, 'no single snaggletooth');
  let belly = null;
  dragon.body.traverse(o => { if (o.name === 'dragon-belly') belly = o; });
  assert.equal(belly.children.length, 0, 'plain belly, no stripes');
  assert.equal(horns.length, 2);
  for (const h of horns) assert.ok(h.position.y < 0.85, 'horns sit snugly on head, not floating: ' + h.position.y);

  // Wings flap and tail wags over time.
  update(Infinity, 0, 0.5, 0.016);
  const w0 = wings[0].rotation.y, t0 = tail.rotation.y;
  update(Infinity, 260, 0.5, 0.016);
  assert.notEqual(wings[0].rotation.y, w0, 'dragon wings flap');
  assert.notEqual(tail.rotation.y, t0, 'dragon tail wags');

  // Dragon also has 4 distinct expressions and reuses textures.
  const frames = [Infinity, 400, 1900, 3950, Infinity].map(age => { update(age, 800); return dragon.faceMat.map; });
  assert.equal(new Set(frames.map(f => JSON.stringify(f.image.strokes))).size, 4);
  assert.equal(frames[0], frames[4]);
});
