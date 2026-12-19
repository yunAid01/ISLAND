'use strict';
// PET-02: the pets I bring along reach my partner's screen (peer.pets), cleaned by Pets.normalize.
const test = require('node:test'), assert = require('node:assert/strict');
const { settings, withServer, login, sync } = require('../fixtures/staging.cjs');

test('내가 데려가는 펫 친구들이 여친 화면에도 간다 (이상한 이름은 빠진다)', async () => {
  let seen, own;
  await withServer(settings, async request => {
    const cookie = async name => (await login(request, name)).headers.get('set-cookie').split(';')[0];
    const yun = await cookie('yun'), park = await cookie('park');
    own = await (await sync(request, 'yun', yun, { x: 0, z: 2, room: 0, pets: ['dragon', 'evil', 'bear', 'bear'] })).json();
    seen = await (await sync(request, 'park', park, { x: 1, z: 2, room: 0, pets: 'not a list' })).json();
  });
  assert.deepEqual(seen.peer.pets, ['boksl', 'bear', 'dragon']);
  assert.equal(own.peer?.pets, undefined);
});
