'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const {createKkuikWardrobe, defaults} = require('../../src/client/character/wardrobe.js');
const {validLook, validSuits} = require('../../src/server/storage/progress.cjs');
const canvas = () => {
  const strokes = [];
  return {strokes, getContext:()=>new Proxy({},{
    get:(_,k)=>(...args)=>strokes.push([k,...args]),
    set:(_,k,v)=>{strokes.push([k,v]);return true}
  })};
};
function rig() {
  const body=new T.Group(), head=new T.Group(), coat=new T.Mesh(new T.SphereGeometry(),new T.MeshStandardMaterial());
  const arms=[new T.Group(),new T.Group()],legs=[new T.Group(),new T.Group()];
  body.add(head,coat,...arms,...legs);
  const legacy=new T.Group();head.add(legacy);
  return {body,head,coat,arms,legs,legacy};
}
test('두 꾸익씨의 기본 외형과 얼굴이 다르고 기존 저장 형식에서 유효하다',()=>{
  const a=rig(),b=rig();
  const yun=createKkuikWardrobe(T,a,'yun',canvas),park=createKkuikWardrobe(T,b,'park',canvas);
  assert.ok(validLook(defaults.yun.look));assert.ok(validLook(defaults.park.look));
  assert.ok(validSuits([defaults.yun.suit,defaults.park.suit]));
  assert.ok(a.head.getObjectByName('hair-0').visible);
  assert.ok(b.head.getObjectByName('hair-2').visible);
  assert.equal(a.legacy.visible,false);
  assert.notDeepEqual(a.head.getObjectByName('kkuik-face').material[0].map.image.strokes,b.head.getObjectByName('kkuik-face').material[0].map.image.strokes);
  assert.equal(yun.style(defaults.yun.look,defaults.yun.suit),true);
  assert.equal(park.style(defaults.park.look,defaults.park.suit),true);
});
test('머리 네 가지와 색, 옷 패턴·형태를 바꾸어도 리그와 메시 개수는 유지된다',()=>{
  const a=rig(),w=createKkuikWardrobe(T,a,'yun',canvas);
  const count=()=>{let n=0;a.body.traverse(()=>n++);return n};
  const initial=count(), coat=a.coat, arm=a.arms[0];
  for(let i=0;i<4;i++){
    assert.ok(w.style('0'+i+i+'01','aabbcc112233'+i+(i%3)));
    const group=a.head.getObjectByName('hair-'+i);
    assert.ok(group.visible);
    for(let j=0;j<4;j++)assert.equal(a.head.getObjectByName('hair-'+j).visible,i===j);
    assert.equal(count(),initial);
  }
  assert.equal(a.coat,coat);assert.equal(a.arms[0],arm);
  assert.ok(w.style('03001','4c79aafff3da41'));
  assert.ok(a.body.getObjectByName('wardrobe-skirt').visible);
  assert.ok(!a.body.getObjectByName('wardrobe-scarf').visible);
  assert.ok(w.style('03001','4c79aafff3da02'));
  assert.ok(a.body.getObjectByName('wardrobe-scarf').visible);
  const map=a.coat.material.map;
  assert.ok(w.style('03001','4c79aafff3da02'));
  assert.equal(a.coat.material.map,map);
  assert.equal(w.style('xxxxx','bad'),false);
  assert.equal(a.coat.material.map,map);
});
test('실제 플레이어 연결은 로그인 슬롯, 의상 변경을 지키고, 다섯째 자리 값과 상관없이 늘 꾸익씨로 보인다',()=>{
  const {attachPlayerWardrobe}=require('../../src/client/character/wardrobe.js');
  const a=rig();
  a.style=(look)=>{a.prev=look;a.legacy.visible=look[4]!=='1'};
  a.animate=()=>{a.head.position.y=1.5;a.head.rotation.z=.2};
  a.express=()=>{a.head.rotation.x=.3};
  a.skirt=new T.Group();a.scarf=new T.Group();a.ribbon=new T.Group();
  a.body.add(a.skirt,a.scarf,a.ribbon);
  const legacyWear=(o,suit)=>{if(o.fabric===suit)return;o.fabric=suit;o.skirt.visible=suit[13]==='1';o.scarf.visible=o.ribbon.visible=suit[13]==='2'};
  const w=attachPlayerWardrobe(T,a,legacyWear,canvas);
  w.wear('aabbcc11223301');
  a.style('03001',0);
  assert.equal(a.head.visible,false);assert.equal(a.coat.visible,false);
  const yun=a.body.getObjectByName('wardrobe-player-yun');
  assert.ok(yun.visible);assert.ok(yun.getObjectByName('wardrobe-skirt').visible);
  assert.equal(a.skirt.visible,false);
  a.animate();a.express();
  assert.equal(yun.getObjectByName('wardrobe-player-head').position.y,1.5);
  assert.ok(Math.abs(yun.getObjectByName('wardrobe-player-head').rotation.x-.3)<1e-9);
  const legacy=a.coat.material.map;
  w.wear('aabbcc11223302');
  assert.ok(yun.getObjectByName('wardrobe-scarf').visible);
  assert.equal(a.coat.material.map,legacy);
  // CHAR-01: players are always 꾸익씨. The old fifth digit (bear/person/rabbit) no longer turns the player into an animal.
  a.style('03000',0);assert.ok(yun.visible);assert.equal(a.head.visible,false);assert.equal(a.coat.visible,false);assert.equal(a.scarf.visible,false);
  a.style('03231',1);
  const park=a.body.getObjectByName('wardrobe-player-park');
  assert.ok(park.visible);assert.equal(yun.visible,false);
  assert.ok(park.getObjectByName('hair-2').visible);
  a.style('03232',1);assert.ok(park.visible);assert.equal(a.head.visible,false);
  a.style('03001',0);assert.equal(yun.visible,true);assert.equal(a.body.children.filter(x=>x.name==='wardrobe-player-yun').length,1);
});
test('both player faces blink and smile with reusable textures',()=>{
 for(const who of ['yun','park']){
  const w=createKkuikWardrobe(T,rig(),who,canvas)
  w.style(defaults[who].look,defaults[who].suit)
  const mat=w.model.getObjectByName('kkuik-face').material[0],open=mat.map
  w.expression('blink');const closed=mat.map;assert.notEqual(closed,open)
  w.expression('joy');assert.notEqual(mat.map,closed)
  w.expression('blink');assert.equal(mat.map,closed)
  w.expression('open');assert.equal(mat.map,open)
 }
})

test('CHAR-04: 꾸익씨 모델은 외곽선·옷깃 디테일·고해상도 얼굴(512px)과 축소 비율(playerScale)을 가진다', () => {
  const { playerScale } = require('../../src/client/character/wardrobe.js');
  assert.ok(playerScale >= 0.78 && playerScale <= 0.90, 'compact miniature scale: ' + playerScale);
  const a = rig(), w = createKkuikWardrobe(T, a, 'yun', canvas);
  assert.ok(a.head.getObjectByName('kkuik-outline'), 'toon ink outline on head');
  assert.ok(a.body.getObjectByName('wardrobe-collar'), 'tailored neckline collar on body');
  const faceCanvas = a.head.getObjectByName('kkuik-face').material[0].map.image;
  assert.ok(faceCanvas.width >= 512 && faceCanvas.height >= 512, 'crisp 512px face texture');
});
