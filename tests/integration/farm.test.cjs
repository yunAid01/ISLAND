'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const farm=require('../../src/server/domain/farm.cjs'),{openProgress}=require('../../src/server/storage/progress.cjs');
const player=(x,z,tool)=>({x,z,tool,room:0,snack:3,fish:0,pet:{full:50}});
test('shared plot restores, grows and pays only one player',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'island-farm-'));t.after(()=>fs.rmSync(dir,{force:true,recursive:true}));
 fs.writeFileSync(path.join(dir,'island.json'),JSON.stringify({version:1,profiles:{},flowers:[{x:1,z:1,slot:0}]}));
 let state=openProgress(dir);
 const [x,z]=farm.field[0],a=player(x,z,2),b=player(x,z,3);
 assert.equal(farm.act(state.farm,a,'farmPlant0',1000).act,'plant');
 assert.equal(farm.act(state.farm,a,'farmPlant0',1001),null);
 assert.equal(farm.act(state.farm,b,'farmWater0',1100).act,'water');
 await state.save('yun',a);state=openProgress(dir);assert.equal(state.flowers.length,1);
 b.tool=0; const ready=1100+farm.crops.carrot.grow;
 assert.equal(farm.act(state.farm,b,'farmPick0',ready-1),null);
 assert.equal(farm.act(state.farm,b,'farmPick0',ready).act,'pick');
 a.tool=0;assert.equal(farm.act(state.farm,a,'farmPick0',ready),null);
 await state.save('park',b);state=openProgress(dir);
 assert.deepEqual({...state.restore('park',ready).items},{carrot:farm.crops.carrot.yield});assert.deepEqual({...state.restore('yun',ready).items},{});
 assert.deepEqual(state.farm[0],[-1,0]);
 assert.equal(farm.act(state.farm,player(x+2,z,2),'farmPlant0',ready),null);
});

const {settings,withServer,login,sync}=require('../fixtures/staging.cjs');
async function playerSession(request,profile){
 const res=await login(request,profile);assert.equal(res.status,200);
 return res.headers.get('set-cookie').split(';')[0];
}
test('hosted fixture shares farm across restart and serializes simultaneous harvest',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'island-farm-http-'));t.after(()=>fs.rmSync(dir,{force:true,recursive:true}));
 const db=path.join(dir,'fixture.json'),[x,z]=farm.field[0];
 const config={...settings,FAKE_DB:db};
 const send=async (request,p,c,tool,action,at={x,z})=>{
  const r=await sync(request,p,c,{...at,tool,action});assert.equal(r.status,200);return r.json();
 };
 await withServer(config,async request=>{
  const yun=await playerSession(request,'yun'),park=await playerSession(request,'park');
  const apple=await send(request,'yun',yun,0,'fruit',{x:-16,z:0});
  assert.equal(apple.farmMotion.kind,'apple');
  const planted=await send(request,'yun',yun,2,'farmPlant0:tomato');assert.equal(planted.farmMotion.kind,'plant');
  const watered=await send(request,'park',park,3,'farmWater0');assert.equal(watered.farmMotion.kind,'water');
  assert.ok(watered.farm.plots[0][1]>watered.now);
 });
 const checkpoint=JSON.parse(fs.readFileSync(db,'utf8'));
 checkpoint.state.farm[0][1]=Date.now()-1; // Advance only the isolated fake clock checkpoint.
 fs.writeFileSync(db,JSON.stringify(checkpoint));
 await withServer(config,async request=>{
  const park=await playerSession(request,'park'),yun=await playerSession(request,'yun');
  const out=await Promise.all([send(request,'park',park,0,'farmPick0'),send(request,'yun',yun,0,'farmPick0')]);
  // ITEM-01: the picked crop lands in the picker's bag by kind (tomato), shown in `bag`.
  const got=o=>o.bag.find(v=>v.id==='tomato')?.n||0;
  assert.equal(got(out[0])+got(out[1]),farm.crops.tomato.yield);
  assert.ok(out.every(o=>o.bag.some(v=>v.id==='hand')&&o.bag.some(v=>v.id==='apple')));
  assert.equal(out.filter(o=>o.farmMotion?.kind==='pick').length,1);
  assert.ok(out.every(o=>o.farm.plots[0][0]===-1&&o.farm.plots[0][1]===0));
 });
});
