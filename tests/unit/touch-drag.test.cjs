'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createDragWalk, keyHint } = require('../../src/client/touch/drag.js');

test('누른 손가락을 끄는 동안 계속 목표 지점을 따라간다', () => {
  const drag = createDragWalk();
  assert.equal(drag.down({ pointerId: 1 }), true);
  assert.equal(drag.move({ pointerId: 1 }), true);
  assert.equal(drag.move({ pointerId: 1 }), true);
});

test('손가락을 떼거나 취소되면 더 이상 따라가지 않는다', () => {
  for (const end of ['up', 'cancel']) {
    const drag = createDragWalk();
    drag.down({ pointerId: 7 });
    drag[end]({ pointerId: 7 });
    assert.equal(drag.move({ pointerId: 7 }), false);
  }
});

test('누르지 않고 움직이는 마우스는 캐릭터를 움직이지 않는다', () => {
  assert.equal(createDragWalk().move({ pointerId: 1 }), false);
});

test('첫 손가락이 끄는 동안 두 번째 손가락은 방향을 빼앗지 못한다', () => {
  const drag = createDragWalk();
  drag.down({ pointerId: 1 });
  assert.equal(drag.down({ pointerId: 2 }), false);
  assert.equal(drag.move({ pointerId: 2 }), false);
  drag.up({ pointerId: 2 });
  assert.equal(drag.move({ pointerId: 1 }), true);
});

test('막혀 있을 때(복슬이 돌보기 장면 등)는 끌어도 걷지 않는다', () => {
  let busy = true;
  const drag = createDragWalk(() => busy);
  drag.down({ pointerId: 1 });
  assert.equal(drag.move({ pointerId: 1 }), false);
  busy = false;
  assert.equal(drag.move({ pointerId: 1 }), true);
});

test('터치 화면에서는 키보드 안내를 버튼 글자에서 뺀다', () => {
  assert.equal(keyHint('낚시하기', ' · Space', true), '낚시하기');
  assert.equal(keyHint('낚시하기', ' · Space', false), '낚시하기 · Space');
});
