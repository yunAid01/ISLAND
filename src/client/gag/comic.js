'use strict'
// Timeline of the GAG-01 scenes, shared by my screen and my partner's.
// Durations match src/server/domain/gag.cjs.
const COMIC_GAG_MS = 3800
const COMIC_REST_MS = 3000

function gagPose(age) {
  if (!(age >= 0 && age < COMIC_GAG_MS)) return null
  return age < 1500 ? { squat: true, poop: false } : { squat: false, poop: true }
}

function restBubble(age) {
  if (!(age >= 0 && age < COMIC_REST_MS)) return null
  return age < 2500 ? '🚪 잠시만요…' : '쏴아~ 개운하다!'
}

// When each sound plays, in ms from the scene start.
const COMIC_CUES = {
  rest: [[0, 'door'], [2500, 'flush']],
  gag: [[0, 'strain'], [1500, 'plop'], [1700, 'proud']]
}
// A scene seen for the first time this late only plays cues from the last moment,
// so reconnecting mid-scene does not replay everything at once.
const COMIC_LATE_MS = 400

// Cues passed between the previous frame's age (exclusive) and this frame's (inclusive).
function comicCues(kind, previousAge, age) {
  const from = previousAge === undefined ? age - COMIC_LATE_MS : previousAge
  return COMIC_CUES[kind].filter(([at]) => at > from && at <= age).map(([, cue]) => cue)
}

if (typeof module !== 'undefined') module.exports = { gagPose, restBubble, comicCues, COMIC_GAG_MS, COMIC_REST_MS }
