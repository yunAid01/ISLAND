'use strict';
const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
const { createProfilePolicy } = require('../domain/profile-access.cjs');

const cookieName = '__Host-island';
const flags = '; Path=/; Secure; HttpOnly; SameSite=Strict';
const lifetime = 15 * 60 * 1000;

// Preview has no database credentials. Only the existing login service decides membership.
const authority='https://kkuik-island.onrender.com'
async function previewConfig(){
  const response=await fetch(authority+'/login-config',{redirect:'error',signal:AbortSignal.timeout(55000)})
  if(!response.ok)throw Error('Login unavailable')
  const {origin,key}=await response.json()
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(origin)||!/^sb_publishable_[\w-]+$/.test(key))throw Error('Invalid login configuration')
  return {origin,key,preview:true}
}
async function previewMember(header){
  const response=await fetch(authority+'/session',{method:'POST',headers:{Authorization:header},redirect:'error',signal:AbortSignal.timeout(8000)})
  if(!response.ok)return {status:[401,403].includes(response.status)?response.status:503}
  const {profile}=await response.json()
  const cookie=response.headers.get('set-cookie')?.split(';')[0]
  if(!/^__Host-island=[a-f0-9]{64}$/.test(cookie))return {status:503}
  await fetch(authority+'/logout',{method:'POST',headers:{cookie},redirect:'error',signal:AbortSignal.timeout(3000)})
  return ['yun','park'].includes(profile)?{status:200,profile}:{status:403}
}
function configuration(env) {
  const url = new URL(env.SUPABASE_URL);
  const key = env.SUPABASE_PUBLISHABLE_KEY;
  if (!['staging', 'production'].includes(env.KKUIK_DEPLOYMENT) ||
      url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' ||
      url.search || url.hash || !/^sb_publishable_[\w-]+$/.test(key)) throw Error('Invalid hosting settings');
  const policy = createProfilePolicy({
    yun: env.ALLOWED_PROFILE_YUN_USER_ID, park: env.ALLOWED_PROFILE_PARK_USER_ID
  });
  return { origin: url.origin, key, policy };
}

async function verify(header, config) {
  const bearer = /^Bearer ([^\s]+)$/i.exec(header || '');
  if (!bearer) return { status: 401 };
  try {
    let result
    if(config.preview)result=await previewMember(header)
    else {
    const response = await fetch(config.origin + '/auth/v1/user', {
      headers: { apikey: config.key, Authorization: 'Bearer ' + bearer[1] },
      signal: AbortSignal.timeout(5000), redirect: 'error'
    });
    if (!response.ok) return { status: response.status >= 500 ? 503 : 401 };
    const user = await response.json();
    result = config.policy(user);
    }
    if (result.status !== 200) return result;
    // Only use the already verified token's expiration to shorten the local session.
    const payload = JSON.parse(Buffer.from(bearer[1].split('.')[1], 'base64url').toString());
    if (!Number.isSafeInteger(payload.exp) || payload.exp * 1000 <= Date.now()) return { status: 401 };
    return { ...result, until: Math.min(Date.now() + lifetime, payload.exp * 1000) };
  } catch { return { status: 503 }; }
}

function createGate(env, users) {
  let config;
  const preview=env.KKUIK_DEPLOYMENT==='voyage-preview'
  try { if(!preview)config = configuration(env); }
  catch { return async (_, res) => { res.writeHead(503); res.end('Hosting configuration required'); }; }
  const login = fs.readFileSync(require.resolve('../../client/profile/login.html'));
  const page=preview?login.toString().replace('🌿 꾸익 섬','⛵ 꾸익 섬 검수판').replace('초대받은 계정으로 로그인하세요.','기존 초대 계정으로 로그인하세요. 검수판 기록은 서버 재시작 시 초기화됩니다.'):login
  let pending
  const sessions = new Map();
  function drop(key) {
    const current = sessions.get(key);
    if (current) users.delete(current.player);
    sessions.delete(key);
  }
  return async function gate(req, res) {
    if(preview&&!config){
      if(!['/','/session','/login-config'].includes(req.url)){res.writeHead(401);res.end();return}
      try {config=await (pending??=previewConfig())}
      catch {pending=null;res.writeHead(503);res.end('Login unavailable');return}
    }
    const finish = (status, body = '') => { res.writeHead(status); res.end(body); };
    const json = body => {
      res.setHeader('Content-Type', 'application/json');
      finish(200, JSON.stringify(body));
    };
    if (req.headers['sec-fetch-site'] === 'cross-site' && req.method !== 'GET') return finish(403);
    for (const [key, s] of sessions) if (s.until <= Date.now()) drop(key);
    const key = req.headers.cookie?.match(/(?:^|;\s*)__Host-island=([a-f0-9]{64})(?:;|$)/)?.[1];
    if (req.url === '/session' && req.method === 'POST') {
      const result = await verify(req.headers.authorization, config);
      if (result.status !== 200) return finish(result.status);
      drop(key);
      const next = randomBytes(32).toString('hex');
      const player = randomBytes(16).toString('hex');
      sessions.set(next, { profile: result.profile, until: result.until, player });
      res.setHeader('Set-Cookie', cookieName + '=' + next + flags);
      return json({ profile: result.profile });
    }
    if (req.url === '/logout' && req.method === 'POST') {
      drop(key);
      res.setHeader('Set-Cookie', cookieName + '=' + flags + '; Max-Age=0');
      return finish(204);
    }
    const session = sessions.get(key);
    if (req.url === '/login-config' && req.method === 'GET') {
      return json({ origin: config.origin, key: config.key });
    }
    if (!session) {
      if (req.url === '/' && req.method === 'GET') {
        res.setHeader('Content-Type', 'text/html;charset=utf-8');
        res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; frame-ancestors 'none'; connect-src 'self' " + config.origin);
        return finish(401, page);
      }
      return finish(401);
    }
    if (req.url === '/session' && req.method === 'GET') return json({ profile: session.profile });
    return session;
  };
}
module.exports = { createGate };
