'use strict';
// TDD rule from AGENTS.md: a change to game code must come with a change under tests/.
// Escape hatch for purely visual tweaks: a commit message containing "[no-test]".
const { spawnSync } = require('node:child_process');

const git = (...args) => {
  const r = spawnSync('git', args, { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
};

const base = process.argv[2] || (process.env.GITHUB_BASE_REF ? 'origin/' + process.env.GITHUB_BASE_REF : 'origin/main');
const fork = git('merge-base', base, 'HEAD');
if (!fork) {
  console.log(`TDD check skipped: ${base} not available (run "git fetch origin main").`);
  process.exit(0);
}

const changed = (git('diff', '--name-only', fork, 'HEAD') || '').split('\n').filter(Boolean);
const work = (git('status', '--porcelain') || '').split('\n').filter(Boolean).map(l => l.slice(3));
const files = [...new Set([...changed, ...work])];

const code = files.filter(f => /^(src\/|island\.cjs$|public\/index\.html$)/.test(f));
const tests = files.filter(f => f.startsWith('tests/'));
const optOut = /\[no-test\]/i.test(git('log', '--format=%B', `${fork}..HEAD`) || '');

if (!code.length || tests.length) {
  console.log(`TDD check passed (${code.length} code file(s), ${tests.length} test file(s) changed).`);
} else if (optOut) {
  console.log('TDD check: [no-test] in commit message — attach a screenshot to the PR.');
} else {
  console.error('TDD check failed: game code changed without a test change.');
  console.error('  code: ' + code.join(', '));
  console.error('  Add or update a test under tests/ (see AGENTS.md §2),');
  console.error('  or for a purely visual change put "[no-test] <reason>" in the commit message.');
  process.exitCode = 1;
}
