'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');

function database(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-cloud-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return path.join(dir, 'checkpoint');
}

async function connect(request, profile) {
  const response = await login(request, profile);
  assert.equal(response.status, 200);
  const cookie = response.headers.get('set-cookie').split(';')[0];
  return changes => sync(request, profile, cookie, changes);
}
async function saved(response) {
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.saveStatus, 'saved');
  return body;
}

test('CLOUD-SAVE-01 restores independent profiles and flowers after reverse login', async t => {
  const config = { ...settings, FAKE_DB: database(t) };
  const a = { look: '10110', suits: ['12345612345611', 'abcd12abcd1220'] };
  const b = { look: '20232', suits: ['abcdefabcdef30', '01234501234542'] };
  await withServer(config, async request => {
    const yun = await connect(request, 'yun');
    const park = await connect(request, 'park');
    await saved(await yun({ ...a, action: 'feed', say: 'fake-chat', nonce: 1 }));
    await saved(await park({ ...b, x: -16, action: 'fruit' }));
    const writes = await Promise.all([yun({action: 'flower'}), park({action: 'flower', x: 4})]);
    for (const response of writes) await saved(response);
    await saved(await park({ action: 'water' }));
  });
  const raw = fs.readFileSync(config.FAKE_DB, 'utf8');
  assert.ok(!raw.includes('fake-chat'));
  assert.equal(JSON.parse(raw).state.schemaVersion, 1);
  await withServer(config, async request => {
    const park = await connect(request, 'park');
    const second = await saved(await park({join: true, ...a}));
    const yun = await connect(request, 'yun');
    const first = await saved(await yun({join: true, ...b}));
    assert.deepEqual(first.appearance, a);
    assert.deepEqual(second.appearance, b);
    assert.deepEqual([first.snack, second.snack, first.pet.full, second.pet.full], [2,5,77,52]);
    assert.deepEqual(first.flowers, second.flowers);
    assert.deepEqual(first.flowers.sort((u,v)=>u.x-v.x), [
      {x:0,z:0,slot:0,grown:true}, {x:4,z:0,slot:1}
    ]);
    assert.deepEqual(first.chat, []);
  });
  assert.equal(fs.readFileSync(config.FAKE_DB, 'utf8'), raw);
});

for (const mode of ['offline', 'corrupt', 'unconfigured']) {
  test('CLOUD-SAVE-01 blocks gameplay when database is ' + mode, async t => {
    const config = { ...settings, FAKE_DB: database(t), FAKE_MODE: mode };
    if (mode === 'unconfigured') delete config.SUPABASE_SECRET_KEY;
    await withServer(config, async request => {
      const yun = await connect(request, 'yun');
      assert.equal((await yun({ action: 'feed' })).status, 503);
      assert.ok(!fs.existsSync(config.FAKE_DB));
    });
  });
}
test('CLOUD-SAVE-01 conflict and lost acknowledgement stop queued writes until restart', async t => {
  const config = { ...settings, FAKE_DB: database(t) };
  await withServer(config, async request => {
    const yun = await connect(request, 'yun');
    await saved(await yun({}));
  });
  for (const mode of ['conflict','lost']) {
    await withServer({ ...config, FAKE_MODE: mode }, async request => {
      const yun = await connect(request, 'yun');
      const park = await connect(request, 'park');
      const failed = await yun({action:'feed'});
      assert.equal(failed.status, mode === 'conflict' ? 409 : 503);
      assert.equal((await park({action:'flower'})).status, 503);
    });
    const row = JSON.parse(fs.readFileSync(config.FAKE_DB, 'utf8'));
    assert.equal(row.revision, mode === 'conflict' ? 1 : 2);
    assert.equal(row.state.flowers.length, 0);
  }
  await withServer(config, async request => {
    const yun = await connect(request, 'yun');
    assert.equal((await saved(await yun({}))).snack, 2);
  });
});

test('voyage restores dock, separated crews and offline letters in reverse login order',async t=>{
  const config={...settings,FAKE_DB:database(t)}
  await withServer(config,async request=>{
    const yun=await connect(request,'yun')
    await saved(await yun({action:'mail:같이 가자'}))
    const trip=await saved(await yun({x:24,action:'sail3'}))
    assert.equal(trip.expedition.land,3)
    assert.ok(trip.expedition.arrive>trip.now)
  })
  await withServer(config,async request=>{
    const park=await connect(request,'park')
    const first=await saved(await park({join:true}))
    assert.deepEqual(first.expedition.letters,['같이 가자'])
    assert.equal(first.expedition.otherLand,3)
    const yun=await connect(request,'yun')
    const second=await saved(await yun({join:true}))
    assert.equal(second.expedition.land,3)
    assert.equal(second.peer,null)
    assert.equal(second.expedition.guide.species.length,15)
    const together=await saved(await park({x:24,action:'sail3'}))
    assert.equal(together.peer.slot,0)
  })
})
