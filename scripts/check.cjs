'use strict';
// One gate for local work and CI: secret scan → syntax → every test suite.
// Usage: node scripts/check.cjs [unit|integration|scene]   (no argument = everything)
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', stdio: opts.inherit ? 'inherit' : 'pipe' });
  if (r.error || r.status !== 0) throw Error(`${cmd} ${args.join(' ')} did not pass`);
  return r.stdout;
}

const layer = process.argv[2];
try {
  const paths = [...new Set(run('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard']).split('\0').filter(Boolean))];

  // 1. Private runtime files and secrets never enter the repository (this repo is public).
  const badPath = /(^|\/)(?:\.env(?!.*\.example$)|saves|save-data|runtime)(?:[./]|$)|\.(?:pem|key|pfx|sqlite3?|log)$/i;
  const suspectedSecret = /-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:ghp_|github_pat_|sk-proj-|sk_live_|rnd_)[A-Za-z0-9_-]{16,}|sb_secret_(?!fixture)[A-Za-z0-9_-]{20,}|http:\/\/(?:127\.0\.0\.1|(?:10|192\.168)\.\d+(?:\.\d+){1,2}|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+):\d+\/[a-f0-9]{20}\//;
  for (const file of paths) {
    if (badPath.test(file)) throw Error('Private runtime file is tracked: ' + file);
    if (!/\.(?:js|cjs|mjs|json|html|css|sql|md|ya?ml|toml|sh)$/i.test(file) || file.endsWith('.min.js') || !fs.existsSync(file) || fs.statSync(file).size > 250000) continue;
    if (suspectedSecret.test(fs.readFileSync(file, 'utf8'))) throw Error('Possible secret or private session URL in ' + file + '; value not printed');
  }

  // 2. Whitespace errors and server syntax.
  run('git', ['diff', '--check']);
  run('git', ['diff', '--cached', '--check']);
  run(process.execPath, ['--check', 'island.cjs']);

  // 3. Tests.
  const pattern = new RegExp(`^tests/${layer ? layer + '/' : '(?:unit|integration|scene)/'}.+\\.test\\.(?:cjs|mjs|js)$`);
  const suites = paths.filter(f => pattern.test(f) && fs.existsSync(f)).sort();
  if (!suites.length) throw Error('No test suites found for ' + (layer || 'tests/'));
  if (!layer) for (const required of ['tests/unit/profile.test.cjs', 'tests/unit/profile-access.test.cjs', 'tests/integration/auth-01.test.cjs', 'tests/unit/repo-structure.test.cjs']) {
    if (!suites.includes(required)) throw Error('Release suite is missing: ' + required);
  }
  run(process.execPath, ['--test', '--test-reporter=dot', ...suites], { inherit: true });
  console.log(`Check passed: ${suites.length} suite file(s). Browser / live verification is still a separate step.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
