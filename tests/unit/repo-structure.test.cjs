'use strict';
// The folder layout is a rule, not a habit: every file has a fixed home and every
// main folder explains itself in plain words (docs/START-HERE.md).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n').filter(f => f && fs.existsSync(f));

test('STRUCTURE: only the agreed items live at the top level', () => {
  const allowed = new Set(['.github', '.gitignore', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'island.cjs', 'package.json', 'render.yaml',
    'public', 'src', 'tests', 'scripts', 'tools', 'deploy', 'docs']);
  const strays = [...new Set(files.map(f => f.split('/')[0]))].filter(top => !allowed.has(top));
  assert.deepEqual(strays, [], 'new top-level items need a home in an existing folder (AGENTS.md §8)');
});

test('STRUCTURE: every main folder has a README that says what lives there', () => {
  for (const dir of ['public', 'src', 'src/client', 'src/shared', 'src/server', 'tests', 'scripts', 'tools', 'deploy', 'docs']) {
    assert.ok(files.includes(dir + '/README.md'), dir + '/README.md is missing');
  }
});

test('STRUCTURE: tests live in one of the three layers, helpers in fixtures', () => {
  const misplaced = files.filter(f => f.startsWith('tests/') && f !== 'tests/README.md' &&
    !/^tests\/(unit|integration|scene)\/[^/]+\.test\.(cjs|mjs|js)$/.test(f) && !/^tests\/fixtures\/[^/]+$/.test(f));
  assert.deepEqual(misplaced, []);
});

test('STRUCTURE: server code never sits in the browser folders and vice versa', () => {
  assert.deepEqual(files.filter(f => /^(public|src\/client)\/.*\.cjs$/.test(f)), [], 'CommonJS server modules belong in src/server');
  assert.deepEqual(files.filter(f => f.startsWith('src/') && !/^src\/(client|shared|server)\//.test(f) && f !== 'src/README.md'), []);
});

test('STRUCTURE: the beginner guide exists and is linked from the front page', () => {
  assert.ok(files.includes('docs/START-HERE.md'));
  assert.match(fs.readFileSync('README.md', 'utf8'), /docs\/START-HERE\.md/);
});

test('index.html이 부르는 모든 src/ 스크립트를 서버가 내준다 (12/19 Pets is not defined)', () => {
  const html = fs.readFileSync('public/index.html', 'utf8'), server = fs.readFileSync('island.cjs', 'utf8');
  const scripts = [...html.matchAll(/<script src="(src\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(scripts.length > 10);
  for (const src of scripts) assert.ok(server.includes(`['${src}', ['${src}'`), src + ' is not served by island.cjs');
});
