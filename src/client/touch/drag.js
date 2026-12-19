'use strict'

// Hold-and-drag walking for touch screens. Only the first finger steers;
// the caller turns a tracked pointer into a ground point.
function createDragWalk(blocked = () => false) {
  let steer = null
  const end = e => { if (e.pointerId === steer) steer = null }
  return {
    down(e) {
      if (steer !== null && steer !== e.pointerId) return false
      steer = e.pointerId
      return true
    },
    move(e) { return e.pointerId === steer && !blocked() },
    up: end,
    cancel: end
  }
}

// Tablets and phones report a coarse pointer.
const touchUI = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches

// Keyboard hints mean nothing on a tablet, so drop them there.
function keyHint(label, hint, touch) {
  return touch ? label : label + hint
}

if (typeof module !== 'undefined') module.exports = { createDragWalk, keyHint }
