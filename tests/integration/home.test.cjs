'use strict';
// BUILD-01 through the real server: a chair placed in the west house is saved and shown to us both.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');

test('집 안에 의자를 놓으면 저장되고, 다시 들어와도 그 자리에 있다', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-home-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const db = path.join(dir, 'checkpoint');
  const yun = { snack: 0, fish: 0, harvest: 0, full: 40, look: null, suits: null, items: { chair: 1 } };
  fs.writeFileSync(db, JSON.stringify({ revision: 1, state: { schemaVersion: 1, profiles: { yun }, flowers: [] } }));
  const config = { ...settings, FAKE_DB: db };
  const play = async changes => {
    let reply;
    await withServer(config, async request => {
      const cookie = (await login(request, 'yun')).headers.get('set-cookie').split(';')[0];
      const r = await sync(request, 'yun', cookie, { x: 0, z: 0, room: 1, ...changes });
      assert.equal(r.status, 200); reply = await r.json();
    });
    return reply;
  };
  let out = await play({ action: 'place:chair:2:1' });
  assert.deepEqual(out.home, [{ id: 'chair', x: 1, z: 0.5, r: 0 }]);
  assert.equal(out.bag.some(v => v.id === 'chair'), false);
  out = await play({});
  assert.deepEqual(out.home, [{ id: 'chair', x: 1, z: 0.5, r: 0 }]);
  assert.deepEqual(JSON.parse(fs.readFileSync(db, 'utf8')).state.home[1], [{ id: 'chair', x: 1, z: 0.5, r: 0 }]);
});

test('앞마당에 울타리를 놓으면 저장되고, 마당에 있을 때 보인다', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-yard-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const db = path.join(dir, 'checkpoint');
  const yun = { snack: 0, fish: 0, harvest: 0, full: 40, look: null, suits: null, items: { fence: 1 } };
  fs.writeFileSync(db, JSON.stringify({ revision: 1, state: { schemaVersion: 1, profiles: { yun }, flowers: [], home: { 1: [], 2: [] } } }));
  let out;
  await withServer({ ...settings, FAKE_DB: db }, async request => {
    const cookie = (await login(request, 'yun')).headers.get('set-cookie').split(';')[0];
    const r = await sync(request, 'yun', cookie, { x: -6, z: 0, room: 0, action: 'place:fence:-12:1' });
    assert.equal(r.status, 200); out = await r.json();
  });
  assert.deepEqual(out.home, [{ id: 'fence', x: -6, z: 0.5, r: 0 }]);
  assert.deepEqual(JSON.parse(fs.readFileSync(db, 'utf8')).state.home.yard, [{ id: 'fence', x: -6, z: 0.5, r: 0 }]);
});
