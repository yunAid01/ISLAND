'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');
test('AUTH-01: missing hosted configuration fails closed', async () => {
  await withServer({}, async request => {
    assert.equal((await sync(request, 'yun')).status, 503);
    assert.equal((await request('index.html')).status, 503);
  });
});
test('AUTH-01: game and sync require a verified session bound to one profile', async () => {
  await withServer(settings, async request => {
    assert.equal((await request('three.min.js')).status, 401);
    assert.equal((await request('/_launch')).status, 401);
    assert.equal((await sync(request, 'yun')).status, 401);
    assert.equal((await login(request, 'expired')).status, 401);
    assert.equal((await login(request, 'invalid')).status, 401);
    assert.equal((await login(request, 'down')).status, 503);
    assert.equal((await login(request, 'third')).status, 403);
    assert.equal((await sync(request, 'park', '__Host-island=invalid')).status, 401);
    const active = [];
    for (const name of ['park', 'yun']) {
      const response = await login(request, name);
      assert.equal(response.status, 200);
      const header = response.headers.get('set-cookie');
      for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict']) assert.ok(header.includes(flag));
      const cookie = header.split(';')[0];
      const wrong = name === 'yun' ? 'park' : 'yun';
      assert.equal((await sync(request, wrong, cookie)).status, 403);
      const session = await sync(request, name, cookie);
      assert.equal(session.status, 200);
      const state = await session.json();
      assert.equal(state.slot, name === 'yun' ? 0 : 1);
      assert.deepEqual(state.links, []);
      assert.equal((await request('three.min.js', { headers: { cookie } })).status, 200);
      if (name === 'yun') assert.equal(state.peer.slot, 1);
      assert.equal((await sync(request, name)).status, 401);
      active.push({ name, cookie });
    }
    for (const { name, cookie } of active) {
      await request('logout', { method: 'POST', headers: { cookie } });
      assert.equal((await sync(request, name, cookie)).status, 401);
    }
  });
});

test('AUTH-01: a host port alone must not silently enable LAN mode', async () => {
  await withServer({ KKUIK_DEPLOYMENT: null, PORT: '8080' }, async request => {
    assert.equal((await sync(request, 'yun')).status, 503);
  });
});

test('AUTH-01: isolated LAN entry still uses the invitation and profile picker', async () => {
  await withServer({ KKUIK_DEPLOYMENT: null }, async request => {
    assert.equal((await request('/')).status, 404);
    assert.equal((await sync(request, 'park')).status, 200);
    assert.equal((await sync(request, 'park')).status, 409);
    assert.equal((await sync(request, 'yun')).status, 200);
    assert.equal((await request('/session')).status, 404);
  });
});
