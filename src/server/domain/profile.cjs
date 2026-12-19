'use strict';
const slots = new Map([['yun', 0], ['park', 1]]);
function decideProfile(profile, sessionId, users) {
  const slot = slots.get(profile);
  if (slot === undefined) return { status: 400 };
  const current = users.get(sessionId);
  if (current && current.slot !== slot) return { status: 409 };
  for (const [id, player] of users) {
    if (id !== sessionId && player.slot === slot) return { status: 409 };
  }
  return { status: 200, slot };
}
module.exports = { decideProfile };
