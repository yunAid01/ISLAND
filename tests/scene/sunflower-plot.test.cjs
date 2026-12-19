'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const visual=require('../../src/client/farm/sunflower.js');
test('flower head stays hidden until ripe, disappears on harvest and has its own labels',()=>{
  const parts=visual.build((color,...args)=>({color,args}),0,0,{},1);
  assert.ok(parts.some(o=>o.color===0xffd65c)); assert.ok(parts.every(o=>o.visible===false));
  visual.show(parts,3000,2999);assert.ok(parts.every(o=>o.visible===false));
  visual.show(parts,3000,3000);assert.ok(parts.every(o=>o.visible===true));
  visual.show(parts,0,3001);assert.ok(parts.every(o=>o.visible===false));
  assert.equal(visual.name('sunflower'),'해바라기');assert.equal(visual.name('carrot'),'당근');
});
test('the real browser entry loads the field and its crops, and the server keeps rewards generic',()=>{
  const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..','..');
  const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8'), server=fs.readFileSync(path.join(root,'island.cjs'),'utf8'),bag=fs.readFileSync(path.join(root,'src/client/bag/bag-view.js'),'utf8');
  assert.ok(html.includes('src/client/farm/sunflower.js')&&html.includes('src/client/farm/crop-models.js')&&html.includes('CropModels.plot')&&html.includes('CropModels.stage')&&html.includes('id=seedButton'));
  assert.ok(server.includes('farm:farm.view(progress.farm)')&&server.includes("'src/client/farm/crop-models.js'"));
  assert.ok(bag.includes("'먹을 것'")&&bag.includes("item.kind === 'crop'")); // UI-02a: harvest lives in the 먹을 것 tab
});
