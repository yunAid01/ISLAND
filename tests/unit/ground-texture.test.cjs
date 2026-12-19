'use strict';
// Reusable painted ground for every island: grass with soft tone patches and blades,
// sand with grains and shells, and layered soil for cliff sides. Seeded = same on both screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const Ground = require('../../src/client/scenery/ground-texture.js');

function recorder() {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (_, k) => k === 'calls' ? calls : k === 'createRadialGradient' ? () => ({ addColorStop: (...a) => calls.push(['stop', ...a]) }) : (...a) => calls.push([k, ...a]),
    set: (_, k, v) => { calls.push(['set:' + k, typeof v === 'object' ? 'gradient' : v]); return true; }
  });
  return ctx;
}
const count = (ctx, name) => ctx.calls.filter(c => c[0] === name).length;

for (const kind of ['grass', 'sand', 'soil']) {
  test(kind + ' 질감은 씨앗이 같으면 똑같이 그려진다', () => {
    const a = recorder(), b = recorder(), c = recorder();
    Ground.paint(kind, a, 256, { seed: 4 }); Ground.paint(kind, b, 256, { seed: 4 }); Ground.paint(kind, c, 256, { seed: 5 });
    assert.deepEqual(a.calls, b.calls);
    assert.notDeepEqual(a.calls, c.calls);
  });
}

test('풀 질감: 넓은 색 얼룩 + 수많은 풀잎 + 작은 클로버', () => {
  const ctx = recorder();
  Ground.paint('grass', ctx, 512, { seed: 1 });
  assert.ok(count(ctx, 'ellipse') >= 30, 'tone patches and clovers');
  assert.ok(count(ctx, 'quadraticCurveTo') >= 900, 'grass blades: ' + count(ctx, 'quadraticCurveTo'));
});

test('흙 절벽 질감: 가로로 쌓인 층이 여러 겹', () => {
  const ctx = recorder();
  Ground.paint('soil', ctx, 256, { seed: 1 });
  assert.ok(ctx.calls.filter(c => c[0] === 'fillRect').length >= 6, 'strata bands');
});

test('모르는 질감은 거절한다', () => {
  assert.throws(() => Ground.paint('lava?', recorder(), 64, {}), /Unknown ground/);
});

test('팔레트는 섬마다 바꿔 쓸 수 있다', () => {
  const a = recorder(), b = recorder();
  Ground.paint('grass', a, 128, { seed: 2 });
  Ground.paint('grass', b, 128, { seed: 2, palette: { base: '#a7b39e' } });
  assert.notDeepEqual(a.calls, b.calls);
});
