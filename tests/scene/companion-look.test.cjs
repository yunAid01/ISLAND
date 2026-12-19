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
  }}
  vm.createContext(context)
  vm.runInContext(fs.readFileSync('src/client/voyage.js','utf8'),context)
  return context
}
function rig(){
  const joint=()=>new T.Group().add(new T.Mesh())
  const faceMat=new T.MeshStandardMaterial()
  const fur=new T.Mesh(new T.SphereGeometry(),[faceMat,new T.MeshStandardMaterial()])
  return {head:new T.Group().add(fur),p:new T.Group(),shadow:new T.Group(),fur,faceMat,
    maps:[new T.Texture(),new T.Texture()],coat:new T.Mesh(),ears:[joint(),joint()],
    arms:[joint(),joint()],legs:[joint(),joint()]}
}
test('같은 옷 색으로 보더라도 두 동료의 앞머리와 뒤 실루엣, 얼굴이 다르다',()=>{
  const {dressCompanion}=load()
  const yun=rig(),park=rig()
  dressCompanion(yun,0);dressCompanion(park,1)
  assert.ok(yun.head.getObjectByName('parted-fringe'))
  assert.ok(park.head.getObjectByName('round-fringe'))
  assert.ok(park.head.getObjectByName('low-tie').position.z<0)
  assert.ok(!yun.head.getObjectByName('low-tie'))
  const strokes=p=>p.faceMat.map.image.strokes
  assert.notDeepEqual(strokes(yun),strokes(park))
})
test('동료 장난의 기본·깜짝·삐침·웃음 표정이 다르고 복귀할 때 텍스처와 관절을 재사용한다',()=>{
  const {dressCompanion}=load()
  for(const id of [0,1]){
    const p=rig(),arm=p.arms[0],leg=p.legs[0]
    const update=dressCompanion(p,id)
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
