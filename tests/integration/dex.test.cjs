'use strict';
// UI-02d through the real server: cooking writes the dish in my 도감, saved across restarts;
// the 도감 is sent only while it is open.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');

test('요리하면 도감에 적히고, 다시 들어와도 남아 있다', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-dex-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const db = path.join(dir, 'checkpoint');
  const park = { snack: 0, fish: 0, harvest: 0, full: 40, look: null, suits: null, items: { pumpkin: 1 } };
  fs.writeFileSync(db, JSON.stringify({ revision: 1, state: { schemaVersion: 1, profiles: { park }, flowers: [] } }));
  const config = { ...settings, FAKE_DB: db };
  const play = async changes => {
    let reply;
    await withServer(config, async request => {
      const cookie = (await login(request, 'park')).headers.get('set-cookie').split(';')[0];
      const r = await sync(request, 'park', cookie, { x: 0, z: 2.25, room: 1, ...changes });
      assert.equal(r.status, 200); reply = await r.json();
    });
    return reply;
  };
  let out = await play({ action: 'cook:pie' });
  assert.match(out.msg, /도감에 새로/);
  assert.equal(out.dex, undefined, '닫혀 있으면 안 보낸다');
  out = await play({ dexOpen: true });
  const dish = out.dex.find(tab => tab.id === 'dish');
  assert.equal(dish.found, 1);
  assert.match(dish.entries.find(e => e.id === 'pie').seen, /^\d{4}-\d{2}-\d{2}$/);
});
