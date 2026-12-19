'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

async function play(dir, scenario) {
  const child = spawn(process.execPath, [require.resolve('../../island.cjs')], {
    env: { SystemRoot: process.env.SystemRoot, TEST_ISLAND: '1', ISLAND_PRIVATE: '1', ISLAND_SAVE_DIR: dir },
    stdio: ['ignore', 'pipe', 'ignore']
  });
  const exit = once(child, 'exit');
  try {
    const line = await Promise.race([
      once(child.stdout, 'data').then(([data]) => String(data)),
      exit.then(() => { throw Error('Test server failed to start'); })
    ]);
    const base = line.match(/http:\/\/\S+/)?.[0];
    assert.ok(base);
    const ids = new Map();
    async function sync(profile, changes = {}) {
      if (!ids.has(profile)) ids.set(profile, randomBytes(16).toString('hex'));
      const body = { profile, id: ids.get(profile), room: 0, x: 0, z: 0, ...changes };
      const res = await fetch(new URL('sync', base), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: AbortSignal.timeout(5000)
      });
      assert.equal(res.status, 200);
      return res.json();
    }
    await scenario(sync);
  } finally {
    child.kill();
    await exit;
  }
}

test('SAVE-01: profiles and shared flowers survive reverse-order restart', { timeout: 20000 }, async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const yun = { look: '12230', suits: ['123456abcdef21', 'abcdef12345612'] };
  const park = { look: '20112', suits: ['abc123abc12340', '123abc123abc02'] };
  await play(dir, async sync => {
    const a = await sync('yun', { ...yun, action: 'feed', say: 'fixture-only', nonce: 1 });
    assert.equal(a.snack, 2);
    assert.equal(a.pet.full, 77);
    const b = await sync('park', { ...park, action: 'fruit', x: -16 });
    assert.equal(b.snack, 5);
    await sync('yun', { action: 'flower' });
    await sync('park', { action: 'water' });
    await sync('park', { action: 'flower', x: 4 });
  });
  await play(dir, async sync => {
    const b = await sync('park', { join: true, ...yun });
    const a = await sync('yun', { join: true, ...park });
    assert.deepEqual([a.snack, b.snack, a.pet.full, b.pet.full], [2, 5, 77, 52]);
    assert.deepEqual(a.appearance, yun);
    assert.deepEqual(b.appearance, park);
    assert.deepEqual(a.flowers, [{ x: 0, z: 0, slot: 0, grown: true }, { x: 4, z: 0, slot: 1 }]);
    assert.deepEqual(b.flowers, a.flowers);
    assert.deepEqual(b.chat, []);
  });
  const saved = JSON.parse(fs.readFileSync(path.join(dir, 'island.json'), 'utf8'));
  assert.deepEqual(Object.keys(saved).sort(), ['flowers', 'profiles', 'version']);
  for (const p of Object.values(saved.profiles)) {
    assert.deepEqual(Object.keys(p).sort(), ['fish', 'full', 'harvest', 'look', 'snack', 'suits']);
  }
  assert.ok(!JSON.stringify(saved).includes('fixture-only'));
});

test('SAVE-01: unreadable or unsupported progress is never reset', t => {
  const { openProgress } = require('../../src/server/storage/progress.cjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'island-bad-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'island.json');
  for (const invalid of ['{', '{"version":2,"profiles":{},"flowers":[]}', '{"version":1,"profiles":{"yun":{}},"flowers":[]}']) {
    fs.writeFileSync(file, invalid);
    assert.throws(() => openProgress(dir), /Cannot load/);
    assert.equal(fs.readFileSync(file, 'utf8'), invalid);
  }
});

test('SYNC-PAYLOAD: flowers are resent only after the shared garden changes', { timeout: 20000 }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kkuik-flowers-'));
  try {
    await play(dir, async sync => {
      const first = await sync('yun', { join: true });
      assert.deepEqual(first.flowers, []);
      assert.ok(Array.isArray(first.links));
      const idle = await sync('yun', { flowerTag: first.flowerTag });
      assert.equal(idle.flowers, undefined);
      assert.equal(idle.links, undefined);
      assert.equal(idle.flowerTag, first.flowerTag);
      const planted = await sync('park', { x: 3, flowerTag: first.flowerTag, action: 'flower' });
      assert.notEqual(planted.flowerTag, first.flowerTag);
      assert.deepEqual(planted.flowers, [{ x: 3, z: 0, slot: 1 }]);
      const seen = await sync('yun', { flowerTag: first.flowerTag });
      assert.deepEqual(seen.flowers, planted.flowers);
      const watered = await sync('yun', { x: 3, flowerTag: seen.flowerTag, action: 'water' });
      assert.deepEqual(watered.flowers, [{ x: 3, z: 0, slot: 1, grown: true }]);
      assert.equal((await sync('park', { flowerTag: watered.flowerTag })).flowers, undefined);
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
