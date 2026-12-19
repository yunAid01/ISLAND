'use strict';
// MAP-RENEWAL-01: Three.js home island landmarks (windmill, lookout gazebo, orchard arch,
// harbor lighthouse, living wildlife) and renewed illustrated island map.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../public/vendor/three.min.js');
const H = require('../../src/shared/home-terrain.js');
const IslandMap = require('../../src/client/map/island-map.js');

test('HomeLandmarks builds 4 major 3D landmarks + living wildlife on walkable home terrain', () => {
  const HomeLandmarks = require('../../src/client/landmark/home-landmarks.js');
  const root = new T.Group();
  const built = HomeLandmarks.build(T, root, H);
  assert.ok(built && built.group && typeof built.animate === 'function');

  const expected = [
    'landmark:home-windmill',
    'landmark:home-gazebo',
    'landmark:home-orchard-arch',
    'landmark:home-harbor-lighthouse',
    'home-wildlife'
  ];
  for (const name of expected) {
    const obj = root.getObjectByName(name);
    assert.ok(obj, `missing ${name}`);
  }

  for (const spot of HomeLandmarks.spots) {
    assert.ok(H.walkable(spot.x, spot.z), `${spot.id} must stand on walkable home ground`);
    const obj = root.getObjectByName(spot.id);
    assert.ok(obj, `spot ${spot.id} built`);
    const expectedY = H.heightAt(spot.x, spot.z);
    assert.ok(Math.abs(obj.position.y - expectedY) < 0.05, `${spot.id} sits at terrain height`);
  }
});

test('HomeLandmarks shares geometries efficiently to respect the scene geometry budget', () => {
  const HomeLandmarks = require('../../src/client/landmark/home-landmarks.js');
  const root = new T.Group();
  HomeLandmarks.build(T, root, H);
  const geos = new Set();
  let meshes = 0;
  root.traverse(o => {
    if (o.isMesh) {
      meshes++;
      geos.add(o.geometry);
    }
  });
  assert.ok(meshes >= 80, `expected rich landmark detail (>=80 meshes), got ${meshes}`);
  assert.ok(geos.size <= meshes / 5, `too many unique geometries: ${geos.size} for ${meshes} meshes`);
});

test('HomeLandmarks.animate spins windmill sails, sweeps lighthouse beam, and moves wildlife (respects reduced motion)', () => {
  const HomeLandmarks = require('../../src/client/landmark/home-landmarks.js');
  const root = new T.Group();
  const built = HomeLandmarks.build(T, root, H);

  const sails = root.getObjectByName('home-windmill-sails');
  const beacon = root.getObjectByName('home-lighthouse-beam');
  const gull = root.getObjectByName('home-seagull-0');
  assert.ok(sails && beacon && gull);

  built.animate(0, false);
  const r0 = sails.rotation.z;
  const b0 = beacon.rotation.y;
  const gx0 = gull.position.x;

  built.animate(2400, false);
  assert.notEqual(sails.rotation.z, r0, 'windmill sails rotate over time');
  assert.notEqual(beacon.rotation.y, b0, 'lighthouse beacon sweeps over time');
  assert.notEqual(gull.position.x, gx0, 'seagulls glide over time');

  // Reduced motion freezes dynamic rotation to deterministic calm pose.
  built.animate(1000, true);
  const rm0 = sails.rotation.z;
  built.animate(5000, true);
  assert.equal(sails.rotation.z, rm0, 'reduced motion keeps sails still');
});

test('IslandMap includes renewed home island landmarks on walkable ground and renders cleanly', () => {
  const names = IslandMap.landmarks.map(l => l.name);
  assert.ok(names.includes('바람개비 풍차'), 'windmill on map');
  assert.ok(names.includes('별빛 전망대'), 'gazebo on map');
  assert.ok(names.includes('절벽 등대'), 'lighthouse on map');
  for (const l of IslandMap.landmarks) {
    assert.ok(H.walkable(l.x, l.z), `${l.name} must be walkable`);
  }

  // Smoke-test canvas drawing with a mock 2D context (both home map & sea chart).
  const calls = [];
  const makeCtx = () => new Proxy({
    fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', globalAlpha: 1,
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    measureText: s => ({ width: String(s).length * 7 })
  }, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return (...args) => { calls.push(prop); };
    }
  });
  const makeCanvas = (w = 520, h = 340) => ({
    width: w, height: h,
    ownerDocument: { createElement: () => makeCanvas(w, h) },
    getContext: () => makeCtx()
  });

  const c = makeCanvas();
  IslandMap.draw(c, H, IslandMap.views.near, { me: { x: 0, z: 0 }, partner: { x: 4, z: 2 } });
  assert.ok(calls.includes('fillRect') && calls.includes('arc'), 'home map draws terrain and markers');
  calls.length = 0;
  IslandMap.chart(c.getContext('2d'), 520, 340, 2);
  assert.ok(calls.includes('quadraticCurveTo') && calls.includes('arc'), 'sea chart draws routes and islands');
});

test('Hill landmarks anchor deep into the slope with zero floating bases and terrain-conforming delicate flowers', () => {
  const HomeLandmarks = require('../../src/client/landmark/home-landmarks.js');
  const root = new T.Group();
  HomeLandmarks.build(T, root, H);
  root.updateMatrixWorld(true);

  for (const id of ['landmark:home-windmill', 'landmark:home-gazebo', 'landmark:home-harbor-lighthouse']) {
    const obj = root.getObjectByName(id);
    const box = new T.Box3().setFromObject(obj);
    assert.ok(box.min.y <= obj.position.y - 1.2, `${id} foundation must embed into hill slope (minY=${box.min.y.toFixed(2)}, baseY=${obj.position.y.toFixed(2)})`);
  }

  const flowers = [];
  root.traverse(o => { if (o.name === 'home-windmill-flower') flowers.push(o); });
  assert.ok(flowers.length >= 10, `expected delicate wildflower clusters around windmill, got ${flowers.length}`);
  const wp = new T.Vector3();
  for (const fl of flowers) {
    fl.getWorldPosition(wp);
    assert.ok(H.walkable(wp.x, wp.z), `flower at (${wp.x.toFixed(1)}, ${wp.z.toFixed(1)}) must be on walkable ground, not over water`);
    const groundY = H.heightAt(wp.x, wp.z);
    assert.ok(Math.abs(wp.y - groundY) < 0.08, `flower must sit on terrain slope (y=${wp.y.toFixed(2)} vs ground=${groundY.toFixed(2)})`);
  }
});
