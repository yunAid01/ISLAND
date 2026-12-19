'use strict';

const profiles = new Set(['yun', 'park']);
const playerFields = ['snack', 'fish', 'harvest', 'full', 'look', 'suits'];
const limits = { responseBytes: 65536, flowers: 200 };
const messages = {
  CONFIGURATION: 'Invalid checkpoint server configuration.',
  INVALID_INPUT: 'Invalid checkpoint input.',
  INVALID_RESPONSE: 'Invalid checkpoint service response.',
  CONFLICT: 'Checkpoint changed; reload before retrying.',
  UNAVAILABLE: 'Checkpoint service unavailable.',
  TIMEOUT: 'Checkpoint service timed out; write outcome may be unknown.'
};

function fault(kind) {
  const error = new Error(messages[kind]);
  error.code = 'CHECKPOINT_' + kind;
  return error;
}

function plain(value) {
  if (!value || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function shape(value, required, allowed = required) {
  if (!plain(value)) return false;
  const fields = Object.getOwnPropertyDescriptors(value);
  return required.every(k => Object.hasOwn(fields, k)) && Reflect.ownKeys(fields).every(k =>
    allowed.includes(k) && fields[k].enumerable && Object.hasOwn(fields[k], 'value'));
}

function dense(list, max) {
  return Array.isArray(list) && list.length <= max && Object.keys(list).length === list.length
    && Array.from({ length: list.length }, (_, i) => Object.hasOwn(list, i)).every(Boolean);
}

function cleanState(value) {
  if (!shape(value, ['schemaVersion', 'profiles', 'flowers'], ['schemaVersion', 'profiles', 'flowers', 'farm', 'home']) || value.schemaVersion !== 1
      || !shape(value.profiles, [], [...profiles]) || !dense(value.flowers, limits.flowers)) return null;
  const clean = { schemaVersion: 1, profiles: {}, flowers: [] };
  if(Object.hasOwn(value,'farm')){const farm=require('../domain/farm.cjs');if(!farm.loadable(value.farm))return null;clean.farm=farm.upgrade(value.farm);}
  if(Object.hasOwn(value,'home')){if(!require('../domain/home.cjs').valid(value.home))return null;clean.home=structuredClone(value.home);}
  for (const [id, player] of Object.entries(value.profiles)) {
    if (!shape(player, playerFields, [...playerFields, 'voyage', 'crops', 'items', 'closet', 'dex', 'shells'])) return null;
    const { snack, fish, harvest, full, look, suits } = player;
    if (![snack, fish, harvest, full].every(n => Number.isSafeInteger(n) && n >= 0) || full > 100
      || (look !== null && (typeof look !== 'string' || !/^[0-3]{4}[012]$/.test(look)))
      || (suits !== null && (!dense(suits, 2) || suits.length !== 2 ||
        !suits.every(require('../../shared/outfit-code.js').isSuit)))) return null;
    clean.profiles[id] = { snack, fish, harvest, full, look, suits: suits === null ? null : [...suits] };
    if(Object.hasOwn(player,'crops')){if(!Number.isSafeInteger(player.crops)||player.crops<0)return null;clean.profiles[id].crops=player.crops;}
    if(Object.hasOwn(player,'items')){if(!require('../../shared/items.js').valid(player.items))return null;clean.profiles[id].items={...player.items};}
    if(Object.hasOwn(player,'closet')){if(!require('../../shared/closet.js').valid(player.closet))return null;clean.profiles[id].closet=[...player.closet];}
    if(Object.hasOwn(player,'dex')){if(!require('../domain/dex.cjs').valid(player.dex))return null;clean.profiles[id].dex={...player.dex};}
    if(Object.hasOwn(player,'shells')){if(!require('../domain/shop.cjs').validShells(player.shells))return null;clean.profiles[id].shells=player.shells;}
    if (Object.hasOwn(player,'voyage')) {
      const rules = require('../domain/voyage.cjs');
      if (!shape(player.voyage,Object.keys(rules.fresh())) || !rules.valid(player.voyage)) return null;
      clean.profiles[id].voyage = structuredClone(player.voyage);
    }
  }
  for (const flower of value.flowers) {
    if (!shape(flower, ['x', 'z', 'slot'], ['x', 'z', 'slot', 'grown'])) return null;
    const { x, z, slot, grown } = flower;
    if (!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x, z) > 28 || ![0,1].includes(slot)
        || (Object.hasOwn(flower, 'grown') && typeof grown !== 'boolean')) return null;
    clean.flowers.push(grown === undefined ? { x, z, slot } : { x, z, slot, grown });
  }
  return clean;
}

function validLegacyKey(key) {
  if (typeof key !== 'string' || key.length > 4096 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(key)) return false;
  // Validate key type only. Supabase verifies the credential; this does not authenticate a player.
  try { return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString('utf8')).role === 'service_role'; }
  catch { return false; }
}

function config(env) {
  if (typeof env?.SUPABASE_URL !== 'string' || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(env.SUPABASE_URL))
    throw fault('CONFIGURATION');
  const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  const legacy = validLegacyKey(key);
  if (!legacy && (typeof key !== 'string' || key.length > 4096 || !/^sb_secret_[A-Za-z0-9_-]+$/.test(key)))
    throw fault('CONFIGURATION');
  const headers = { accept: 'application/json', apikey: key };
  if (legacy) headers.authorization = 'Bearer ' + key;
  return { endpoint: new URL('/rest/v1/kkuik_checkpoints', env.SUPABASE_URL), headers };
}

function openSupabaseCheckpoint({ env = process.env, fetcher = globalThis.fetch, timeoutMs = 4000 } = {}) {
  const { endpoint, headers } = config(env);
  if (typeof fetcher !== 'function' || !Number.isInteger(timeoutMs) || timeoutMs < 10 || timeoutMs > 10000)
    throw fault('CONFIGURATION');

  async function request(method, filters, payload) {
    const url = new URL(endpoint);
    url.search = new URLSearchParams(filters).toString();
    const controller = new AbortController();
    const options = { method, headers: { ...headers }, redirect: 'error', signal: controller.signal };
    if (payload) {
      options.headers['content-type'] = 'application/json';
      options.headers.prefer = method === 'POST' ? 'missing=default,return=representation' : 'return=representation';
      options.body = JSON.stringify(payload);
    }
    let timer;
    async function exchange() {
      let reply;
      try { reply = await fetcher(url, options); }
      catch { throw fault('UNAVAILABLE'); }
      if (reply?.status === 409 && method !== 'GET') throw fault('CONFLICT');
      // Keep the HTTP status (e.g. 401 wrong key, 404 missing table) so /healthz can name the cause.
      if (!reply?.ok) throw Object.assign(fault('UNAVAILABLE'), { status: Number(reply?.status) || 0 });
      let data;
      try {
        const body = await reply.text();
        if (Buffer.byteLength(body, 'utf8') > limits.responseBytes) throw Error();
        data = JSON.parse(body);
      } catch { throw fault('INVALID_RESPONSE'); }
      if (!Array.isArray(data)) throw fault('INVALID_RESPONSE');
      return data;
    }
    try {
      return await Promise.race([
        new Promise((_, reject) => {
          timer = setTimeout(() => { reject(fault('TIMEOUT')); controller.abort(); }, timeoutMs);
        }),
        exchange()
      ]);
    } finally { clearTimeout(timer); }
  }

  return {
    async read() {
      const rows = await request('GET', { island_id: 'eq.main', select: 'revision,state', limit: '2' });
      if (!rows.length) return { revision: 0, state: null };
      if (rows.length !== 1 || !shape(rows[0], ['revision', 'state'])
          || !Number.isSafeInteger(rows[0].revision) || rows[0].revision < 1) throw fault('INVALID_RESPONSE');
      const state = cleanState(rows[0].state);
      if (!state) throw fault('INVALID_RESPONSE');
      return { revision: rows[0].revision, state };
    },
    async write(expectedRevision, candidate) {
      let state;
      try { state = cleanState(candidate); } catch { throw fault('INVALID_INPUT'); }
      if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0
          || expectedRevision >= Number.MAX_SAFE_INTEGER || !state) throw fault('INVALID_INPUT');
      const revision = expectedRevision + 1;
      const rows = expectedRevision === 0
        ? await request('POST', { select: 'revision' }, { island_id: 'main', revision, state })
        : await request('PATCH', { island_id: 'eq.main', revision: 'eq.' + expectedRevision, select: 'revision' },
          { revision, state, saved_at: new Date().toISOString() });
      if (expectedRevision > 0 && !rows.length) throw fault('CONFLICT');
      if (rows.length !== 1 || !shape(rows[0], ['revision']) || rows[0].revision !== revision)
        throw fault('INVALID_RESPONSE');
      return { revision };
    }
  };
}

module.exports = { openSupabaseCheckpoint };
