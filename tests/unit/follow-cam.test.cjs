'use strict';
// VIEW-01: close follow camera — perspective, about 30° above, behind the player (fixed direction like a cozy life game),
// so every character stays in view but the world feels like you walk through it.
const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const FollowCam = require('../../src/client/camera/follow-cam.js');

test('카메라는 캐릭터 뒤쪽 약 30° 위에서 캐릭터를 본다', () => {
  const cam = new T.PerspectiveCamera(40, 1.6, .1, 200), target = new T.Vector3(5, 1, -3);
  FollowCam.place(T, cam, target, { pitch: 30, distance: 12 });
  const look = target.clone().add(new T.Vector3(0, FollowCam.defaults.lift, 0));
  const d = cam.position.clone().sub(look);
  assert.ok(Math.abs(d.length() - 12) < 1e-6, 'distance');
  assert.ok(Math.abs(Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180 / Math.PI - 30) < 1e-6, 'pitch 30°');
  assert.ok(d.z > 0 && Math.abs(d.x) < 1e-9, 'behind the player, fixed direction (south)');
  const ahead = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  assert.ok(ahead.angleTo(look.clone().sub(cam.position).normalize()) < 1e-6, 'looks at the player');
});

test('확대(낚시·항해 연출)는 거리를 줄이고 각도는 그대로', () => {
  const a = new T.PerspectiveCamera(), b = new T.PerspectiveCamera(), p = new T.Vector3();
  FollowCam.place(T, a, p, { zoom: 1 }); FollowCam.place(T, b, p, { zoom: 2 });
  const lift = new T.Vector3(0, FollowCam.defaults.lift, 0);
  assert.ok(Math.abs(a.position.clone().sub(lift).length() / b.position.clone().sub(lift).length() - 2) < 1e-6);
  assert.ok(FollowCam.defaults.pitch >= 25 && FollowCam.defaults.pitch <= 35);
});

test('시점 이름은 가까이/전체 두 가지, 모르는 값은 가까이', () => {
  assert.deepEqual([...FollowCam.views], ['close', 'map']);
  assert.equal(FollowCam.view('map'), 'map');
  assert.equal(FollowCam.view('weird'), 'close');
  assert.equal(FollowCam.view(undefined), 'close');
});
