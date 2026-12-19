const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const page=fs.readFileSync('public/index.html','utf8')
const read=(a,b)=>{const begin=page.indexOf(a);return page.slice(begin,page.indexOf(b,begin+1))}
test('Space, footer and nearby scenery taps toggle home seating and sync immediately',async()=>{
 const {picnicControls}=await import('../../src/client/picnic/seat.mjs')
 const use={},canvas={}
 const ctx={assert,use,createDragWalk:require('../../src/client/touch/drag.js').createDragWalk,picnic:picnicControls(),x:-4.5,z:4,near:(a,b)=>Math.hypot(ctx.x-a,ctx.z-b),ready:true,room:0,slot:0,pointerPoint:{x:-4.5,z:3.44},careStart:-4000,performance:{now:()=>4000},keys:{},words:{blur(){}},r:{domElement:canvas},innerWidth:800,innerHeight:600,cam:{},T:{Vector2:class{},Vector3:class{},Plane:class{}},wakeCount:0,document:{querySelector:()=>null},isBagKey:()=>false,homeLandscape:{slopeMeshes:[]},ray:{setFromCamera(){},intersectObjects:()=>[],ray:{intersectPlane:()=>ctx.pointerPoint}}}
 ctx.wakeSync=()=>ctx.wakeCount++
 ctx.voyage={benchTarget:(a,b)=>a>=3&&a<=6&&b>=2&&b<=4,sailing:()=>false,land:0,prompt:()=>ctx.benchLabel||'',useAction:()=>{ctx.benchCalls=(ctx.benchCalls||0)+1;return true}}
 use.click=()=>use.onclick()
 vm.createContext(ctx)
 vm.runInContext(read('function seating(){','function context(){')+read('use.onclick=()=>{','love.onclick=')+read('onkeydown=e=>','const stage='),ctx)
 canvas.onpointerdown({clientX:400,clientY:300})
 assert.ok(ctx.picnic.seat)
 assert.equal(ctx.x,-4.5);assert.equal(ctx.z,3.44)
 assert.equal(ctx.wakeCount,1)
 ctx.onkeydown({code:'Space',key:' ',target:{tagName:'BODY'},preventDefault(){}})
 assert.equal(ctx.picnic.seat,null);assert.equal(ctx.wakeCount,2)
 use.click();assert.ok(ctx.picnic.seat);assert.equal(ctx.wakeCount,3)
 use.click();assert.equal(ctx.picnic.seat,null)
 ctx.x=5.7;ctx.z=3.7;ctx.pointerPoint={x:5.7,z:3.4};ctx.benchLabel='벤치에 앉기'
 canvas.onpointerdown({clientX:400,clientY:300})
 assert.equal(ctx.benchCalls,1)
 ctx.onkeydown({code:'Space',key:' ',target:{tagName:'BODY'},preventDefault(){}})
 assert.equal(ctx.benchCalls,2)
})
