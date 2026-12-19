'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {dockWalk}=require('../../src/server/domain/voyage.cjs')

for(let land=1;land<=4;land++){
  test('원정 섬 '+land+'에서 마른 둑과 부두는 걷고 물과 바다는 막힌다',()=>{
    assert.ok(dockWalk(land,14,-13.35),'북쪽 둑')
    assert.ok(dockWalk(land,17.5,-11.35),'동쪽 둑')
    assert.ok(!dockWalk(land,14,-10),'섬 원과 겹치는 물')
    if(land===1){
      assert.ok(dockWalk(land,14,-13.8),'확장 안개섬은 연못 뒤도 마른 땅')
      assert.ok(!dockWalk(land,23,-11.35),'확장 해안 밖은 여전히 바다')
    }else{
      assert.ok(!dockWalk(land,14,-13.8),'둑 바깥')
      assert.ok(!dockWalk(land,18.2,-11.35),'동쪽 바다')
    }
    assert.ok(dockWalk(land,24,0),'상륙지')
    assert.ok(dockWalk(land,25.4,1),'부두 끝')
    assert.ok(!dockWalk(land,26.1,0),'부두 바깥')
    assert.ok(dockWalk(land,14,-8),'낚시 자리')
    for(const x of [13.57,14.43])assert.ok(!dockWalk(land,x,-11.04),'찌가 떨어지는 물')
  })
}
