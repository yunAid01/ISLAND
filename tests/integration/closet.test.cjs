'use strict';
// UI-02c through the real server: an outfit put in my closet is still there after a restart.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');
const Closet = require('../../src/shared/closet.js');

test('옷장에 넣은 옷은 다시 들어와도 남아 있고, 뺀 옷은 사라진다', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-closet-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const config = { ...settings, FAKE_DB: path.join(dir, 'checkpoint') };
  const play = async changes => {
    let reply;
    await withServer(config, async request => {
      const cookie = (await login(request, 'park')).headers.get('set-cookie').split(';')[0];
      const r = await sync(request, 'park', cookie, { x: 0, z: 2, room: 0, ...changes });
      assert.equal(r.status, 200); reply = await r.json();
    });
    return reply;
  };
  let out = await play({});
  assert.deepEqual(out.closet, Closet.starter());
  out = await play({ action: 'closetAdd:123456abcdef21' });
  assert.match(out.msg, /넣었어/);
  out = await play({});
  assert.equal(out.closet.at(-1), '123456abcdef21');
  out = await play({ action: 'closetDrop:' + Closet.starter()[0] });
  assert.equal(out.closet.includes(Closet.starter()[0]), false);
});
