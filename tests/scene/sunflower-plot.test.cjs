'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const farm=require('../../src/server/domain/farm.cjs');
const visual=require('../../src/client/farm/sunflower.js');
test('the fourth plot grows a sunflower without changing legacy plot stamps',()=>{
  assert.deepEqual(farm.kinds,['carrot','carrot','carrot','sunflower']);
  const stamps=[0,1,4000,5000]; assert.equal(farm.valid(stamps),true);
  const [x,z]=farm.field[3], a={x,z,tool:0},b={x,z,tool:0};
  assert.equal(farm.act(stamps,a,'farmPick3',4999),null);
  assert.equal(farm.act(stamps,a,'farmPick3',5000),'pick');
  assert.equal(farm.act(stamps,b,'farmPick3',5000),null);
  assert.deepEqual(stamps,[0,1,4000,0]);assert.equal(a.crops,1);assert.equal(b.crops,undefined);
});
test('flower head stays hidden until ripe, disappears on harvest and has its own labels',()=>{
  const parts=visual.build((color,...args)=>({color,args}),0,0,{},1);
  assert.ok(parts.some(o=>o.color===0xffd65c)); assert.ok(parts.every(o=>o.visible===false));
  visual.show(parts,3000,2999);assert.ok(parts.every(o=>o.visible===false));
  visual.show(parts,3000,3000);assert.ok(parts.every(o=>o.visible===true));
  visual.show(parts,0,3001);assert.ok(parts.every(o=>o.visible===false));
  assert.equal(visual.name('sunflower'),'해바라기');assert.equal(visual.name('carrot'),'당근');
});
test('the real browser entry loads the flower, and the server keeps rewards generic',()=>{
  const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..','..');
  const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8'), server=fs.readFileSync(path.join(root,'island.cjs'),'utf8'),bag=fs.readFileSync(path.join(root,'src/client/bag/bag.js'),'utf8');
  assert.ok(html.includes('src/client/farm/sunflower.js')&&html.includes('SunflowerPlot.build')&&html.includes('SunflowerPlot.show'));
  assert.ok(server.includes('field:farm.field,kinds:farm.kinds,plots:progress.farm')&&server.includes("'src/client/farm/sunflower.js'"));
  assert.ok(bag.includes('수확물'));
});
