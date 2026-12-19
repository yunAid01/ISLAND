'use strict';
// Render the real game in headless Chromium and save screenshots for review/docs.
// Usage: node tools/screenshot.cjs [outDir=docs/images] [profile=0|1] [spots] [outfit]
//   outfit: a ready-made outfit name (e.g. pajama) put on the player before the shots.
//   spots: comma list of name:x:z to teleport the player and capture, e.g. harbor:22:0,pond:14:-8
//          or 'tour' for a fixed walk around the home island.
// Starts the server in private mode on this machine only; nothing is saved (temp save dir).
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { chromium } = require('playwright');

const out = path.resolve(process.argv[2] || 'docs/images');
const profile = Number(process.argv[3] || 0);
const TOUR = 'plaza:0:1,south-beach:0:17,harbor:22:0,pond:13:-7,north:0:-12,east-coast:15:8,west-orchard:-14:2,west-highlands:-30:0,stairs:3:13,hills-northeast:33:-23,hills-south:-9:35';
const spots = (process.argv[4] === 'tour' ? TOUR : process.argv[4] || '').split(',').filter(Boolean).map(s => { const [name, x, z] = s.split(':'); return { name, x: +x, z: +z }; });
const outfit = process.argv[5] || '';
const port = 38476;

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const save = fs.mkdtempSync(path.join(os.tmpdir(), 'island-shot-'));
  // SHOT_SAVE=/path/to/island.json starts from that (made-up) save instead of an empty island.
  if (process.env.SHOT_SAVE) fs.copyFileSync(process.env.SHOT_SAVE, path.join(save, 'island.json'));
  const server = spawn(process.execPath, ['island.cjs'], {
    env: { ...process.env, ISLAND_PRIVATE: '1', ISLAND_NO_BROWSER: '1', ISLAND_SAVE_DIR: save }, stdio: ['ignore', 'pipe', 'inherit']
  });
  try {
    const line = await new Promise((ok, no) => { server.stdout.once('data', b => ok(String(b))); server.once('exit', () => no(Error('server exited'))); });
    const url = line.match(/http:\/\/\S+/)[0];
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.error('page error:', e.message));
    // SHOT_PETS='["bear","dragon"]' picks who walks along (PET-01).
    if (process.env.SHOT_PETS) await page.addInitScript(pets => { localStorage.pets = pets }, process.env.SHOT_PETS);
    await page.goto(url);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, 'start.png') });
    // Pick a profile if the chooser is shown.
    const buttons = page.locator('button:visible');
    const pick = buttons.filter({ hasText: profile ? '박꾸익' : '윤꾸익' });
    if (await pick.count()) await pick.first().click();
    await page.waitForTimeout(4000);
    // SHOT_OPEN=dress (or bag, menu…) opens that dialog before the spot shots.
    if (process.env.SHOT_OPEN) { await page.evaluate(id => { const el = document.getElementById(id); el.showModal ? el.showModal() : el.click() }, process.env.SHOT_OPEN); await page.waitForTimeout(1200); }
    // SHOT_SAIL=4 sails from the dock to that island (1 mist … 4 lava) before the shots.
    if (process.env.SHOT_SAIL) { await page.evaluate(n => { x = 24; z = 0; goal = null; actions.push('sail' + n); wakeSync() }, process.env.SHOT_SAIL); await page.waitForTimeout(9000); }
    // SHOT_EVAL='enter(1)' runs page code (e.g. walk into a house) before the shots.
    if (process.env.SHOT_EVAL) { await page.evaluate(process.env.SHOT_EVAL); await page.waitForTimeout(2500); }
    if (outfit) {
      await page.evaluate(name => { suits[0] = KkuikWardrobe.outfits[name]; saveStyles(); }, outfit);
      await page.waitForTimeout(800);
    }
    if (process.env.SHOT_ZOOM) await page.locator('button', { hasText: '확대' }).first().click();
    await page.screenshot({ path: path.join(out, 'home-island.png') });
    for (const spot of spots) {
      // x and z are the game's own player position; the camera follows them.
      await page.evaluate(([a, b]) => { x = a; z = b; goal = null; }, [spot.x, spot.z]);
      await page.waitForTimeout(1800);
      await page.screenshot({ path: path.join(out, 'spot-' + spot.name + '.png') });
    }
    await browser.close();
    console.log('saved to', out);
  } finally { server.kill(); fs.rmSync(save, { recursive: true, force: true }); }
})().catch(e => { console.error(e); process.exitCode = 1; });
