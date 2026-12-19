'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createPetMotion } = require('../../src/client/pet-motion.js');

function replay(hz, peer) {
  const motion = createPetMotion();
  const latency = [150, 400, 250, 350, 180, 400];
  let next = 0, index = 0, last = 0, previous = 0, stalled = 0, peak = 0, frames = 0;
  const trace = [];
  for (let i = 0; i <= hz * 12; i++) {
    const now = i * 1000 / hz;
    if (next <= now) {
      if (!peer || index % 5 !== 3) last = next;
      motion.push({x:last * .003, z:0, room:0, sampledAt:last, warp:1}, next);
      next += 85 + latency[index++ % latency.length];
    }
    const {x} = motion.sample(now);
    if (now > 2000) {
      const speed = (x - previous) * hz;
      if (speed < .15) stalled++;
      peak = Math.max(peak, speed);
      frames++;
    }
    if (i % (hz / 10) === 0) trace.push(x);
    previous = x;
  }
  return {peak, stopped: stalled / frames, trace};
}
for (const peer of [false,true]) {
  test('PET-SMOOTH-01 jitter and frame independence: ' + (peer ? 'peer' : 'own'), () => {
    const runs = [30,60,120].map(hz=>replay(hz,peer));
    console.log(runs.map(({peak, stopped})=>[peak.toFixed(2), stopped.toFixed(3)]));
    for (const {peak, stopped, trace} of runs) {
      assert.ok(peak < 8, 'speed spike');
      assert.ok(stopped < .15, 'stop and jump');
      assert.ok(trace.at(-1) > 32, 'unbounded visual lag');
      trace.forEach((x,i)=>assert.ok(Math.abs(x-runs[0].trace[i])<.001));
    }
  });
}

test('room, summon, reconnect and long interruption bypass the movement buffer', () => {
  const motion = createPetMotion();
  const start = Object.freeze({x:1, z:3, room:0, sampledAt:100, warp:1});
  motion.push(start, 0);
  motion.push({...start,x:2,sampledAt:400}, 300);
  assert.deepEqual(motion.sample(450), {x:1.5,z:3});
  motion.push({...start,x:2,sampledAt:400}, 460);
  assert.deepEqual(motion.sample(480), {x:1.6,z:3});
  motion.push({...start,x:2.1,sampledAt:600,warp:2}, 500);
  assert.deepEqual(motion.sample(500), {x:2.1,z:3});
  motion.push({...start,x:-2,room:1,sampledAt:800,warp:2}, 700);
  assert.deepEqual(motion.sample(700), {x:-2,z:3});
  motion.push(null, 750);
  assert.equal(motion.sample(760), null);
  motion.push(start, 850);
  assert.deepEqual(motion.sample(850), {x:1,z:3});
  motion.push({...start,x:7,sampledAt:3300}, 3100);
  assert.deepEqual(motion.sample(3100), {x:7,z:3});
  motion.reset();
  assert.equal(motion.sample(3200), null);
});

test('settles on the actual last server point without drifting past it', () => {
  const motion = createPetMotion();
  motion.push({x:0,z:0,room:0,sampledAt:1}, 0);
  motion.push({x:.8,z:.6,room:0,sampledAt:2}, 300);
  assert.deepEqual(motion.sample(450), {x:.4,z:.3});
  assert.deepEqual(motion.sample(600), {x:.8,z:.6});
  assert.deepEqual(motion.sample(2000), {x:.8,z:.6});
});
