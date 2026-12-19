const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync(require('node:path').join(__dirname,'../../public/index.html'),'utf8')
const helpers=html.slice(html.indexOf('function residentEase'),html.indexOf('function actor'))
const gait=html.slice(html.indexOf('function animate(dx,dz,t,dt,gait)'),html.indexOf('let pic=new T.Sprite'))
function actorGait(){
 return new Function(`const T={MathUtils:{clamp:(v,l,h)=>Math.min(h,Math.max(l,v))}}
 const body=({rotation:{set(){}},position:{set(){}}}),head=({rotation:{set(){}},position:{set(){}}})
 const arms=[({rotation:{},position:{set(){}}}),({rotation:{},position:{set(){}}})]
 const legs=[({rotation:{},position:{set(){}}}),({rotation:{},position:{set(){}}})]
 const ears=[{rotation:{}},{rotation:{}}],faceMat={},maps=[],pic={position:{},material:{}}
 let spawned=false,phase=0,speed=0,yaw=0,target=0,lean=0,faceTurn=0,rhythm=1
 ${helpers}
 ${gait}
 return {animate,legs,residentEase}`)()
}
test('resident moving legs alternate and settle at rest',()=>{
 const {animate,legs,residentEase}=actorGait()
 assert.equal(residentEase(0),0);assert.equal(residentEase(1),1)
 assert.ok(residentEase(.1)<.1)
 const profile={pace:.92,steps:6.6}
 for(let i=0;i<28;i++)animate(.014,0,i*16,1/60,profile)
 assert.ok(Math.abs(legs[0].rotation.x)>.1)
 assert.equal(legs[0].rotation.x,-legs[1].rotation.x)
 for(let i=28;i<120;i++)animate(0,0,i*16,1/60,profile)
 assert.equal(Math.abs(legs[0].rotation.x),0)
})
test('reduced motion keeps resident limbs still even as position changes',()=>{
 const {animate,legs}=actorGait()
 for(let i=0;i<28;i++)animate(.014,0,i*16,1/60,{pace:.92,steps:6.6,reduced:true})
 assert.equal(Math.abs(legs[0].rotation.x),0)
})
