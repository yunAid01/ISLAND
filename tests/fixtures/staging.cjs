'use strict';
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');

const settings = {
  SUPABASE_SECRET_KEY: 'sb_secret_fixture',
  SUPABASE_URL: 'https://fixture.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture',
  ALLOWED_PROFILE_YUN_USER_ID: 'fixture-yun',
  ALLOWED_PROFILE_PARK_USER_ID: 'fixture-park',
  // These suites exercise the optional login gate (OPEN-01 made it opt-in).
  ISLAND_LOGIN: 'on'
};
// Stub only upstream fetch in the child. All requests to the game use actual HTTP.
const provider = `
const fs = await import('node:fs');
const db = process.env.FAKE_DB;
let row = db && fs.existsSync(db) ? JSON.parse(fs.readFileSync(db, 'utf8')) : null;
async function checkpoint(url, options) {
  if (options.headers.apikey !== 'sb_secret_fixture') throw Error('unexpected database key');
  // FAKE_MODE_FILE lets a test change the database mood while the server keeps running.
  const file = process.env.FAKE_MODE_FILE;
  const mode = file && fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim() : process.env.FAKE_MODE;
  if (options.method === 'GET') {
    if (mode === 'offline') throw Error('offline');
    if (/^refuse[0-9]{3}$/.test(mode)) return new Response('{}', { status: +mode.slice(6) });
    if (mode === 'corrupt') return Response.json([{revision: 2, state: {}}]);
    return Response.json(row ? [row] : []);
  }
  const { revision, state } = JSON.parse(options.body);
  if (options.method === 'POST' && row) return new Response(null, {status: 409});
  if (options.method === 'PATCH' && (!row || mode === 'conflict' ||
      url.searchParams.get('revision') !== 'eq.' + row.revision)) return Response.json([]);
  if (revision !== (row?.revision || 0) + 1) throw Error('revision mismatch');
  await new Promise(resolve => setTimeout(resolve, 20));
  row = { revision, state };
  if (db) fs.writeFileSync(db, JSON.stringify(row));
  if (mode === 'lost') throw Error('missing acknowledgement');
  return Response.json([{ revision }]);
}
globalThis.fetch = async (url, options) => {
  if (url instanceof URL && url.pathname === '/rest/v1/kkuik_checkpoints') return checkpoint(url, options);
  const headers = new Headers(options.headers);
  if(process.env.KKUIK_DEPLOYMENT==='voyage-preview'){
    if(options.redirect!=='error')throw Error('unexpected redirect')
    if(url==='https://kkuik-island.onrender.com/login-config')return Response.json({origin:'https://fixture.supabase.co',key:'sb_publishable_fixture'})
    if(url==='https://kkuik-island.onrender.com/logout')return new Response(null,{status:204})
    if(url==='https://kkuik-island.onrender.com/session'){
      const profile=headers.get('authorization').slice(7).split('.')[0]
      if(!['yun','park'].includes(profile))return new Response(null,{status:403})
      return Response.json({profile},{headers:{'set-cookie':'__Host-island='+'a'.repeat(64)+'; Secure'}})
    }
    throw Error('unexpected preview request')
  }
  if (String(url) !== 'https://fixture.supabase.co/auth/v1/user' ||
      headers.get('apikey') !== 'sb_publishable_fixture' ||
      options.redirect !== 'error') throw Error('unexpected verification request');
  const account = headers.get('authorization')?.slice(7).split('.')[0];
  if (account === 'expired') return Response.json({id:'fixture-yun'});
  if (account === 'down') throw Error('offline');
  if (account === 'invalid') return new Response(null, { status: 401 });
  return Response.json({ id: 'fixture-' + account, user_metadata: { profile: 'park' } });
};`;

async function withServer(config, check) {
  const env = { TEST_ISLAND: '1', KKUIK_DEPLOYMENT: 'staging', ...config };
  if (config.KKUIK_DEPLOYMENT === null) delete env.KKUIK_DEPLOYMENT;
  if (process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot;
  const server = spawn(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(provider),
    require.resolve('../../island.cjs')], { env, stdio: ['ignore', 'pipe', 'ignore'] });
  const stopped = once(server, 'exit');
  try {
    const line = await Promise.race([once(server.stdout, 'data').then(([b]) => String(b)),
      stopped.then(() => { throw Error('Server exited before test'); })]);
    const base = new URL(line.match(/http:\/\/\S+/)[0]);
    const request = (route, options = {}) => fetch(new URL(route, base),
      { ...options, signal: AbortSignal.timeout(4000), redirect: 'manual' });
    await check(request);
  } finally {
    server.kill();
    await stopped;
  }
}
function login(request, token) {
  const exp = Math.floor(Date.now()/1000) + (token === 'expired' ? -10 : 600);
  const payload = Buffer.from(JSON.stringify({exp})).toString('base64url');
  token += '.' + payload + '.fixture';
  return request('session', { method: 'POST', headers: { Authorization: 'Bearer ' + token } });
}
function sync(request, profile, cookie = '', changes = {}) {
  return request('sync', { method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ id: randomBytes(16).toString('hex'), profile, room: 0, x: 0, z: 0, ...changes }) });
}
module.exports = { settings, withServer, login, sync };
