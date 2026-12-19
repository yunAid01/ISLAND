'use strict';
// FARM-02 ③ through the real server: crops saved in my bag are cooked at home and given to 복슬이.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');

test('집에서 수프를 끓이고, 저장했다가 다시 들어와도 가방에 있다', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-pantry-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const db = path.join(dir, 'checkpoint');
  const yun = { snack: 3, fish: 0, harvest: 0, full: 40, look: null, suits: null, items: { carrot: 2, tomato: 1, strawberry: 1 } };
  fs.writeFileSync(db, JSON.stringify({ revision: 1, state: { schemaVersion: 1, profiles: { yun }, flowers: [] } }));
  const config = { ...settings, FAKE_DB: db };
  const bagOf = reply => Object.fromEntries(reply.bag.filter(v => v.n && v.kind !== 'gear').map(v => [v.id, v.n]));
  await withServer(config, async request => {
    const cookie = (await login(request, 'yun')).headers.get('set-cookie').split(';')[0];
    const send = async changes => { const r = await sync(request, 'yun', cookie, changes); assert.equal(r.status, 200); return r.json(); };
    let out = await send({ room: 0, x: 0, z: 2, action: 'cook:soup' });
    assert.match(out.msg, /집 안/);
    out = await send({ room: 1, x: 0, z: 2.25, action: 'cook:soup' });
    assert.match(out.msg, /수프 완성/);
    assert.deepEqual(bagOf(out), { apple: 3, carrot: 1, soup: 1, strawberry: 1 });
  });
  const row = JSON.parse(fs.readFileSync(db, 'utf8'));
  assert.deepEqual(row.state.profiles.yun.items, { carrot: 1, strawberry: 1, soup: 1 });
});
