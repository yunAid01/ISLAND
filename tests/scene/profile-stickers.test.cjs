'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
function fixture() {
  const node = () => ({
    children: [], listeners: {}, dataset: {},
    classList: { add() {} },
    setAttribute(name, value) { this[name] = value },
    append(...children) { this.children.push(...children) },
    replaceChildren(...children) { this.children = children },
    querySelector(selector) {
      if (selector === 'span') return this.icon;
      return this.children.find(n => '.' + n.className === selector);
    },
    addEventListener(name, fn) { (this.listeners[name] ??= []).push(fn) }
  });
  const title = node(), status = node(), buttons = ['yun','park'].map(profile => {
    const button = node(); button.dataset.profile = profile; button.icon = node(); return button;
  });
  const dialog = node();
  dialog.querySelector = () => status;
  dialog.querySelectorAll = () => buttons;
  dialog.showModal = () => { dialog.open = true };
  dialog.close = () => { dialog.open = false };
  const document = {
    querySelector: () => title,
    createElement(tag) {
      const el = node();
      if (tag === 'canvas') {
        el.strokes = [];
        el.getContext = () => new Proxy({}, {
          get: (_, k) => (...args) => el.strokes.push([k,...args]),
          set: (_, k, v) => { el.strokes.push([k,v]); return true }
        });
      }
      return el;
    }
  };
  const window = {};
  class Path2D { constructor(path) { this.path = path } }
  vm.runInNewContext(fs.readFileSync('src/client/profile/profile.js','utf8'), {window,document,Path2D});
  return {window,dialog,title,buttons,status};
}
test('꾸익씨 얼굴은 커플 상태 카드와 프로필 버튼에 각각 다른 스티커로 나타난다', () => {
  const {window,dialog,title,buttons} = fixture();
  window.createProfilePicker(dialog, () => {});
  const group = title.querySelector('.kkuik-pair');
  assert.equal(group.children.length, 2);
  const [yun,park] = group.children;
  assert.equal(yun['aria-hidden'],'true');
  assert.equal(park['aria-hidden'],'true');
  assert.notDeepEqual(yun.strokes, park.strokes);
  assert.deepEqual(yun.strokes, buttons[0].icon.children[0].strokes);
  assert.deepEqual(park.strokes, buttons[1].icon.children[0].strokes);
  window.createProfilePicker(dialog, () => {});
  assert.equal(title.children.length,1);
  assert.equal(buttons[0].icon.children.length,1);
});
test('스티커가 있는 선택 버튼도 기존 이름 전달, 상태 표시, 닫기를 유지한다', () => {
  const {window,dialog,buttons,status} = fixture();
  const chosen = [];
  const picker = window.createProfilePicker(dialog, value => chosen.push(value));
  picker.show('다시 선택');
  assert.equal(status.textContent,'다시 선택');
  buttons[1].listeners.click[0]();
  assert.deepEqual(chosen,['park']);
  picker.close();
  assert.equal(dialog.open,false);
});
