'use strict';
// Render the real game in headless Chromium and save screenshots for review/docs.
// Usage: node tools/screenshot.cjs [outDir=docs/images] [profile=0|1]
// Starts the server in private mode on this machine only; nothing is saved (temp save dir).
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { chromium } = require('playwright');

const out = path.resolve(process.argv[2] || 'docs/images');
const profile = Number(process.argv[3] || 0);
const port = 38476;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const save = fs.mkdtempSync(path.join(os.tmpdir(), 'island-shot-'));
  const server = spawn(process.execPath, ['island.cjs'], {
    env: { ...process.env, ISLAND_PRIVATE: '1', ISLAND_NO_BROWSER: '1', ISLAND_SAVE_DIR: save }, stdio: ['ignore', 'pipe', 'inherit']
  });
  try {
    const line = await new Promise((ok, no) => { server.stdout.once('data', b => ok(String(b))); server.once('exit', () => no(Error('server exited'))); });
    const url = line.match(/http:\/\/\S+/)[0];
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.error('page error:', e.message));
    await page.goto(url);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, 'start.png') });
    // Pick a profile if the chooser is shown.
    const buttons = page.locator('button:visible');
    const pick = buttons.filter({ hasText: profile ? '박꾸익' : '윤꾸익' });
    if (await pick.count()) await pick.first().click();
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(out, 'home-island.png') });
    await browser.close();
    console.log('saved to', out);
  } finally { server.kill(); fs.rmSync(save, { recursive: true, force: true }); }
})().catch(e => { console.error(e); process.exitCode = 1; });
