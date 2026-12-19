'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createProfilePolicy } = require('../../src/server/domain/profile-access.cjs');

const authorize = createProfilePolicy({ yun: 'fake-user-a', park: 'fake-user-b' });
test('anonymous and incomplete verified user responses cannot enter', () => {
  assert.equal(authorize(null, 'yun').status, 401);
  assert.equal(authorize({ email: 'player@example.test' }, 'yun').status, 401);
});
test('a third verified account cannot choose either profile', () => {
  for (const profile of ['yun','park']) {
    assert.equal(authorize({ id: 'fake-user-c' }, profile).status, 403);
  }
});
test('the allowed accounts map to different profiles, regardless of claimed hints', () => {
  assert.deepEqual(authorize({ id: 'fake-user-b' }, 'park'), { status: 200, profile: 'park' });
  assert.deepEqual(authorize({ id: 'fake-user-a', user_metadata: { profile: 'park' } }, 'yun'), { status: 200, profile: 'yun' });
  assert.equal(authorize({ id: 'fake-user-a' }, 'park').status, 403);
});
test('missing or duplicate account configuration blocks startup', () => {
  assert.throws(() => createProfilePolicy({ yun: 'a' }));
  assert.throws(() => createProfilePolicy({ yun: 'a', park: 'a' }));
});
