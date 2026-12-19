'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { openSupabaseCheckpoint } = require('../../src/server/storage/supabase-checkpoint.cjs');

const state = { schemaVersion: 1, profiles: {
  yun: { snack: 1, fish: 2, harvest: 3, full: 75, look: '00000', suits: null }
}, flowers: [{ x: 1, z: 2, slot: 0, grown: true }] };
const env = { SUPABASE_URL: 'https://test-project.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_fixture_only' };
const response = (rows, status = 200) => new Response(JSON.stringify(rows), { status });

function harness(handler, options = {}) {
  const sent = [];
  const checkpoint = openSupabaseCheckpoint({ env, fetcher: async (url, init) => {
    const request = { url: new URL(url), ...init };
    sent.push(request);
    return handler(request);
  }, ...options });
  return { checkpoint, sent };
}

test('reads one checkpoint or distinguishes an empty table from errors', async () => {
  const { checkpoint, sent } = harness(() => response([{ revision: 7, state }]));
  assert.deepEqual(await checkpoint.read(), { revision: 7, state });
  assert.equal(sent[0].url.pathname, '/rest/v1/kkuik_checkpoints');
  assert.equal(sent[0].url.searchParams.get('island_id'), 'eq.main');
  assert.equal(sent[0].headers.apikey, env.SUPABASE_SECRET_KEY);
  assert.equal(sent[0].headers.authorization, undefined);
  assert.equal(sent[0].redirect, 'error');
  const missing = harness(() => response([])).checkpoint;
  assert.deepEqual(await missing.read(), { revision: 0, state: null });
  for (const rows of [[{ revision: 0, state }], [{ revision: 7, state: { ...state, chat: [] } }], [{ revision: 2, state }, { revision: 3, state }]]) {
    await assert.rejects(harness(() => response(rows)).checkpoint.read(), { code: 'CHECKPOINT_INVALID_RESPONSE' });
  }
});

test('first write inserts, never upserts; a concurrent insert conflicts', async () => {
  const { checkpoint, sent } = harness(() => response([{ revision: 1 }], 201));
  assert.deepEqual(await checkpoint.write(0, state), { revision: 1 });
  assert.equal(sent[0].method, 'POST');
  assert.equal(sent[0].url.searchParams.has('on_conflict'), false);
  assert.match(sent[0].headers.prefer, /return=representation/);
  assert.doesNotMatch(sent[0].headers.prefer, /resolution/);
  assert.deepEqual(JSON.parse(sent[0].body), { island_id: 'main', revision: 1, state });
  await assert.rejects(harness(() => response({ message: 'private' }, 409)).checkpoint.write(0, state), { code: 'CHECKPOINT_CONFLICT' });
});

test('revision-filtered PATCH changes one matching row; stale is never acknowledged', async () => {
  const { checkpoint, sent } = harness(() => response([{ revision: 8 }]));
  assert.deepEqual(await checkpoint.write(7, state), { revision: 8 });
  assert.equal(sent[0].method, 'PATCH');
  assert.equal(sent[0].url.searchParams.get('island_id'), 'eq.main');
  assert.equal(sent[0].url.searchParams.get('revision'), 'eq.7');
  assert.equal(JSON.parse(sent[0].body).revision, 8);
  assert.equal(JSON.parse(sent[0].body).island_id, undefined);
  await assert.rejects(harness(() => response([])).checkpoint.write(7, state), { code: 'CHECKPOINT_CONFLICT' });
  await assert.rejects(harness(() => response([{ revision: 7 }])).checkpoint.write(7, state), { code: 'CHECKPOINT_INVALID_RESPONSE' });
});

test('rejects off-schema or sensitive state before issuing requests', async () => {
  const { checkpoint, sent } = harness(() => { throw Error('must not request'); });
  for (const bad of [
    null, { ...state, schemaVersion: 2 }, { ...state, profiles: { other: state.profiles.yun } },
    { ...state, profiles: { yun: { ...state.profiles.yun, email: 'synthetic@example.invalid' } } },
    { ...state, flowers: [{ x: 100, z: 0, slot: 0 }] },
    { ...state, flowers: new Array(1) },
    { ...state, profiles: { yun: { ...state.profiles.yun, suits: new Array(2) } } }
  ]) await assert.rejects(checkpoint.write(1, bad), { code: 'CHECKPOINT_INVALID_INPUT' });
  for (const revision of [-1, 1.5, Number.MAX_SAFE_INTEGER]) {
    await assert.rejects(checkpoint.write(revision, state), { code: 'CHECKPOINT_INVALID_INPUT' });
  }
  assert.equal(sent.length, 0);
});

test('errors are bounded and sanitized, even during response decode', async () => {
  const unreachable = harness(() => new Promise(() => {}), { timeoutMs: 15 });
  await assert.rejects(unreachable.checkpoint.read(), { code: 'CHECKPOINT_TIMEOUT' });
  assert.equal(unreachable.sent[0].signal.aborted, true);
  const stuckBody = harness(() => ({ ok: true, status: 200, text: () => new Promise(() => {}) }), { timeoutMs: 15 });
  await assert.rejects(stuckBody.checkpoint.write(0, state), { code: 'CHECKPOINT_TIMEOUT' });
  for (const fail of [
    () => { throw Error('raw private credential'); },
    () => response({ message: 'raw private credential' }, 503),
  ]) await assert.rejects(harness(fail).checkpoint.read(), error =>
    error.code === 'CHECKPOINT_UNAVAILABLE' && !String(error).includes('private') && !error.cause);
});

test('host and server credentials are strict; legacy service-role uses Bearer', async () => {
  const jwt = 'eyJhbGciOiJIUzI1NiJ9.' + Buffer.from('{"role":"service_role"}').toString('base64url') + '.fixture';
  const { checkpoint, sent } = harness(() => response([]), { env: {
    SUPABASE_URL: env.SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY: jwt
  } });
  await checkpoint.read();
  assert.equal(sent[0].headers.authorization, 'Bearer ' + jwt);
  for (const over of [
    { SUPABASE_URL: 'https://test-project.supabase.co.evil.invalid' },
    { SUPABASE_URL: 'https://test-project.supabase.co/private' },
    { SUPABASE_URL: 'http://test-project.supabase.co' },
    { SUPABASE_SECRET_KEY: 'sb_publishable_fixture_only' },
    { SUPABASE_SECRET_KEY: '', SUPABASE_SERVICE_ROLE_KEY: jwt.replace(
      Buffer.from('{"role":"service_role"}').toString('base64url'), Buffer.from('{"role":"anon"}').toString('base64url')) }
  ]) assert.throws(() => openSupabaseCheckpoint({ env: { ...env, ...over } }), { code: 'CHECKPOINT_CONFIGURATION' });
});
