'use strict'
// GAG-01 (#3): comic toilet scenes. Purely cosmetic: no inventory, pet or save changes.
// The server stamps when a scene starts so both screens play it once, at the same moment.
const GAG_MS = 3800
const REST_MS = 3000
const atToiletDoor = u => !!u.room && Math.hypot(u.x, u.z + 3) < 1.25

function cue(u, action, now) {
  if (action === 'petGag') {
    if (u.voyage?.arrive > now || now < u.gag + GAG_MS) return null
    u.gag = now
    return 'petGag'
  }
  if (action === 'rest') {
    if (!atToiletDoor(u) || now < u.rest + REST_MS) return null
    u.rest = now
    return 'rest'
  }
  return null
}

module.exports = { cue, GAG_MS, REST_MS }
