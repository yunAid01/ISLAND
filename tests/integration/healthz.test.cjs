'use strict';
// Render health check and post-deploy probe: /healthz answers without a login,
// names the running commit, and leaks nothing about players or configuration.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { settings, withServer } = require('../fixtures/staging.cjs');

test('HEALTH: /healthz answers 200 with the deployed commit even behind the login gate', async () => {
  await withServer({ ...settings, RENDER_GIT_COMMIT: 'a'.repeat(40) }, async request => {
    const res = await request('/healthz');
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /^application\/json/);
    assert.deepEqual(await res.json(), { ok: true, commit: 'a'.repeat(40), save: 'pending' }, 'no save tried yet');
    assert.equal((await request('three.min.js')).status, 401, 'the game itself stays protected');
  });
});

test('HEALTH: /healthz still answers when hosted configuration is missing, so a bad deploy is visible but alive', async () => {
  await withServer({}, async request => {
    const res = await request('/healthz');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true, commit: null, save: 'pending' });
  });
});

test('HEALTH: only GET /healthz is special; other methods and look-alike paths are not', async () => {
  await withServer(settings, async request => {
    assert.notEqual((await request('/healthz', { method: 'POST' })).status, 200);
    assert.notEqual((await request('/healthz/extra')).status, 200);
  });
});
