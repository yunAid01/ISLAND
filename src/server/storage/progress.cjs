'use strict';
const voyage = require('../domain/voyage.cjs');
const farm = require('../domain/farm.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { isSuit } = require('../../shared/outfit-code.js');
const Items = require('../../shared/items.js');
const Closet = require('../../shared/closet.js');
const dex = require('../domain/dex.cjs');
const shop = require('../domain/shop.cjs');
const House = require('../domain/home.cjs');
const { randomUUID } = require('node:crypto');

const validLook = value => typeof value === 'string' && /^[0-3]{4}[012]$/.test(value);
const validSuits = value => Array.isArray(value) && value.length === 2 &&
  value.every(isSuit);

function validPlayer(p) {
  return p && (p.crops===undefined || Number.isSafeInteger(p.crops)&&p.crops>=0) && (p.items===undefined || Items.valid(p.items)) && (p.closet===undefined || Closet.valid(p.closet)) && (p.dex===undefined || dex.valid(p.dex)) && (p.shells===undefined || shop.validShells(p.shells)) && (p.voyage === undefined || voyage.valid(p.voyage)) && [p.snack, p.fish, p.harvest, p.full].every(n => Number.isSafeInteger(n) && n >= 0)
    && p.full <= 100 && (p.look === null || validLook(p.look))
    && (p.suits === null || validSuits(p.suits));
}

function validFlower(f) {
  return f && Number.isFinite(f.x) && Number.isFinite(f.z) && Math.hypot(f.x, f.z) <= 28
    && [0, 1].includes(f.slot) && (f.grown === undefined || typeof f.grown === 'boolean');
}

function load(file) {
  let raw;
  try { raw = fs.readFileSync(file, 'utf8'); }
  catch (error) {
    if (error.code === 'ENOENT') return { version: 1, profiles: {}, flowers: [] };
    throw error;
  }
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !Array.isArray(data.flowers) || data.flowers.length > 200 ||
      (data.farm!==undefined&&!farm.loadable(data.farm)) || (data.home!==undefined&&!House.valid(data.home)) || !data.flowers.every(validFlower) || !data.profiles || typeof data.profiles !== 'object' ||
      Array.isArray(data.profiles) || !Object.entries(data.profiles).every(([id, p]) =>
        ['yun', 'park'].includes(id) && validPlayer(p))) throw Error('Invalid save');
  return data;
}

function replace(file, json) {
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, json, { flag: 'wx', mode: 0o600, flush: true });
    fs.renameSync(temp, file);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

function openProgress(dir) {
  if (!dir) return { flowers: [], farm: farm.fresh(), home: House.fresh(), restore: () => null, save: () => 'off' };
  if (!path.isAbsolute(dir)) throw Error('Use an absolute save directory outside the project');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const root = fs.realpathSync(path.resolve(__dirname, '../../..'));
  const relative = path.relative(root, fs.realpathSync(dir));
  if (!path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep))
    throw Error('Keep saves outside the project');
  const file = path.join(dir, 'island.json');
  let data;
  try { data = load(file); }
  catch { throw Error('Cannot load island progress. Check or restore the save before restarting.'); }
  return track(data, json => replace(file, json), true);
}

function track(data, commit, local = false) {
  let committed = JSON.stringify(data);
  // Old four-plot saves move into the first plots of the 4×4 field (FARM-02).
  const plot = farm.upgrade(data.farm);
  // BUILD-01: furniture in both houses, shared like the farm.
  const home = data.home ? House.upgrade(structuredClone(data.home)) : House.fresh();
  return {
    flowers: data.flowers, farm: plot, home,
    restore(profile, now) {
      const p = data.profiles[profile];
      if (!p) return null;
      const { snack, fish, harvest, look, suits, full } = p;
      return { ...(p.voyage ? {voyage:structuredClone(p.voyage)} : {}), snack, fish, harvest, look, suits, items:Items.upgrade(p), ...(p.closet?{closet:[...p.closet]}:{}), ...(p.dex?{dex:{...p.dex}}:{}), shells:p.shells||0, pet: { full, last: now } };
    },
    async save(profile, player) {
      const { snack, fish, harvest = 0, look = null, suits = null, pet } = player;
      data.profiles[profile] = { snack, fish, harvest, full: Math.round(pet.full), look, suits };
      if (player.voyage && JSON.stringify(player.voyage) !== JSON.stringify(voyage.fresh())) {
        if (!voyage.valid(player.voyage)) throw Error('Invalid voyage');
        data.profiles[profile].voyage = structuredClone(player.voyage);
      }
      if(player.shells){if(!shop.validShells(player.shells))throw Error('Invalid shells');data.profiles[profile].shells=player.shells}
      if(player.dex&&Object.keys(player.dex).length){if(!dex.valid(player.dex))throw Error('Invalid dex');data.profiles[profile].dex={...player.dex}}
      if(player.closet){if(!Closet.valid(player.closet))throw Error('Invalid closet');data.profiles[profile].closet=[...player.closet]}
      if(player.items&&Object.keys(player.items).length){if(!Items.valid(player.items))throw Error('Invalid bag');data.profiles[profile].items={...player.items}}
      if(data.farm||plot.some(p=>p[1]!==0))data.farm=plot;
      if(data.home||home[1].length||home[2].length||home.yard.length){if(!House.valid(home))throw Error('Invalid home');data.home=structuredClone(home)}
      const json = JSON.stringify(data);
      if (committed === json) return 'saved';
      try { await commit(json); }
      catch (error) {
        if (local) return 'failed';
        throw error;
      }
      committed = json;
      return 'saved';
    }
  };
}

// One hosted process owns one revision. After any failure (database down, conflicting or
// unacknowledged write, a bug in one request) the in-memory copy is dropped and the next request
// reloads the authoritative row first — never writing on top of stale state, and never staying
// locked until a restart (12/19: one failure kept the island closed all day).
function hostedProgress() {
  let checkpoint, current, revision, health = 'pending', retryAt = 0, memory = '';
  let tail = Promise.resolve();

  async function restore() {
    checkpoint = require('./supabase-checkpoint.cjs').openSupabaseCheckpoint();
    const row = await checkpoint.read();
    revision = row.revision;
    const data = row.state === null
      ? { version: 1, profiles: {}, flowers: [] }
      : { version: row.state.schemaVersion, profiles: row.state.profiles, flowers: row.state.flowers, ...(row.state.farm?{farm:row.state.farm}:{}), ...(row.state.home?{home:row.state.home}:{}) };
    return track(data, async () => {
      const state = { schemaVersion: data.version, profiles: data.profiles, flowers: data.flowers, ...(data.farm?{farm:data.farm}:{}), ...(data.home?{home:data.home}:{}) };
      const result = await checkpoint.write(revision, state);
      revision = result.revision;
    });
  }

  function enqueue(apply) {
    // Serialize the entire mutation, not just the final write. This keeps a
    // second request from observing uncommitted flowers or player inventory.
    const task = tail.then(async () => {
      if (!current && Date.now() < retryAt) throw Object.assign(Error('Checkpoint unavailable'), { code: 'CHECKPOINT_' + health });
      if (!current) {
        try { current = await restore(); }
        catch (error) {
          // A refused key (401/403) is a settings problem, not a data problem: let the couple play
          // in memory (nothing saved, the row untouched) until the key is fixed and Render restarts.
          if (error?.code !== 'CHECKPOINT_UNAVAILABLE' || ![401, 403].includes(error.status)) throw error;
          current = track({ version: 1, profiles: {}, flowers: [] }, () => {});
          memory = 'MEMORY_' + error.status;
        }
      }
      const result = await apply(current);
      health = memory || 'ok';
      return result;
    });
    tail = task.catch(error => {
      if (memory) return;
      current = undefined;
      // Only the category is kept (shown on /healthz), never data or secrets.
      health = /^CHECKPOINT_[A-Z_]+$/.test(error?.code) ? error.code.slice(11) + (error.status ? '_' + error.status : '') : 'ERROR';
      retryAt = Date.now() + 1000;
    });
    return task;
  };
  enqueue.health = () => health;
  return enqueue;
}

module.exports = { hostedProgress, openProgress, validLook, validSuits };
