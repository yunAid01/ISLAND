'use strict';
// SHOP-01 through the real server: sell carrots at the stall, the shells are saved.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');
const shop = require('../../src/server/domain/shop.cjs');

test('가게에서 당근을 팔면 조개가 생기고, 다시 들어와도 남아 있다', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-shop-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const db = path.join(dir, 'checkpoint');
  const yun = { snack: 0, fish: 0, harvest: 0, full: 40, look: null, suits: null, items: { carrot: 3 } };
  fs.writeFileSync(db, JSON.stringify({ revision: 1, state: { schemaVersion: 1, profiles: { yun }, flowers: [] } }));
  const config = { ...settings, FAKE_DB: db };
  const [x, z] = [shop.stall[0], shop.stall[1] + 1];
  const play = async changes => {
    let reply;
    await withServer(config, async request => {
      const cookie = (await login(request, 'yun')).headers.get('set-cookie').split(';')[0];
      const r = await sync(request, 'yun', cookie, { x, z, room: 0, ...changes });
      assert.equal(r.status, 200); reply = await r.json();
    });
    return reply;
  };
  let out = await play({ action: 'sell:carrot:3' });
  assert.equal(out.shells, 24);
  assert.equal(out.shop.length, 3);
  out = await play({});
  assert.equal(out.shells, 24);
  assert.equal(out.bag.some(v => v.id === 'carrot'), false);
});
