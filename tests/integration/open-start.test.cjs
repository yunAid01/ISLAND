'use strict';
// OPEN-01 (owner decision 12/19): only the two of us use the island, so the hosted game starts
// with the character picker — no login. The gate comes back only with ISLAND_LOGIN=on.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { settings, withServer, sync } = require('../fixtures/staging.cjs');
const open = { ...settings }; delete open.ISLAND_LOGIN;

test('OPEN: 운영도 로그인 없이 게임 화면과 파일이 열린다', async () => {
  await withServer(open, async request => {
    const page = await request('/');
    assert.equal(page.status, 200);
    assert.match(await page.text(), /꾸익 섬/);
    assert.equal((await request('three.min.js')).status, 200);
    const session = await request('session');
    assert.equal(session.status, 200);
    assert.deepEqual(await session.json(), { open: true }, 'the page shows the character picker');
    assert.equal((await request('logout', { method: 'POST' })).status, 204);
  });
});

test('OPEN: 캐릭터만 고르면 바로 들어가고, 윤꾸익·박꾸익 외에는 거절', async () => {
  await withServer(open, async request => {
    const yun = await sync(request, 'yun');
    assert.equal(yun.status, 200);
    assert.equal((await yun.json()).slot, 0);
    const park = await sync(request, 'park');
    assert.equal(park.status, 200);
    assert.equal((await park.json()).slot, 1);
    assert.ok((await sync(request, 'stranger')).status >= 400);
  });
});

test('OPEN: ISLAND_LOGIN=on이면 예전처럼 로그인 관문', async () => {
  await withServer(settings, async request => {
    assert.equal((await request('three.min.js')).status, 401);
  });
});
