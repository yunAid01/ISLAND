'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { decideProfile } = require('../../src/server/domain/profile.cjs');

test('profiles are fixed regardless of join order', () => {
  assert.deepEqual(decideProfile('park', 'fixture-b', new Map()), { status: 200, slot: 1 });
  const users = new Map([['fixture-b', { slot: 1 }]]);
  assert.deepEqual(decideProfile('yun', 'fixture-a', users), { status: 200, slot: 0 });
});
test('only the original session can reclaim an occupied profile', () => {
  const users = new Map([['fixture-b', { slot: 1 }]]);
  assert.equal(decideProfile('park', 'fixture-a', users).status, 409);
  assert.equal(decideProfile('park', 'fixture-b', users).status, 200);
  assert.equal(decideProfile('yun', 'fixture-b', users).status, 409);
});
test('unknown profiles are rejected', () => {
  assert.equal(decideProfile('unknown', 'fixture-a', new Map()).status, 400);
});
