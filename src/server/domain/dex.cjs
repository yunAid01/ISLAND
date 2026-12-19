'use strict';
// UI-02d: 도감. One saved map per player — `dex: { id: 'YYYY-MM-DD' }` — the Seoul date each thing
// was first found. Fish come from the voyage book bits, crops from picking, dishes from cooking,
// pets from walking together. The screen only draws dex.view().
const voyage = require('./voyage.cjs');
const farm = require('./farm.cjs');
const Items = require('../../shared/items.js');
const Pets = require('../../shared/pets.js');
const { recipes } = require('./pantry.cjs');

const tabs = Object.freeze([
  { id: 'fish', name: '물고기', entries: voyage.species.map((name, i) => ({ id: 'fish-' + i, name, hint: voyage.fishHints[i] })) },
  { id: 'crop', name: '작물', entries: farm.seeds.map(id => ({ id, name: farm.crops[id].name, hint: Math.round(farm.crops[id].grow / 1000) + '초 만에 자라요 · 밭에 심어 봐' })) },
  { id: 'dish', name: '요리', entries: Object.entries(recipes).map(([id, r]) => ({ id, name: Items.get(r.makes).name, hint: '집 안에서 ' + Object.entries(r.needs).map(([n, k]) => Items.get(n).name + ' ' + k).join(' + ') })) },
  { id: 'pet', name: '펫', entries: Pets.list.map(p => ({ id: 'pet-' + p.id, name: p.name, hint: '🧸 펫 친구들에서 데려가 봐' })) }
].map(t => Object.freeze({ ...t, entries: Object.freeze(t.entries.map(Object.freeze)) })));
const known = new Set(tabs.flatMap(t => t.entries.map(e => e.id)));
const seoul = now => new Date(now).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

const valid = d => !!d && typeof d === 'object' && !Array.isArray(d) &&
  Object.entries(d).every(([id, date]) => known.has(id) && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date));
// Write the first-found day once. Returns true when this is new.
function note(u, id, now) {
  if (!known.has(id) || u.dex?.[id]) return false;
  (u.dex ??= {})[id] = seoul(now);
  return true;
}
// Copy anything the voyage book knows (fish caught on trips).
function sync(u, now) {
  const book = u.voyage?.book || 0;
  voyage.species.forEach((_, i) => { if (book & (1 << i)) note(u, 'fish-' + i, now); });
}
function view(u, party = []) {
  const seen = { ...(u.dex || {}) };
  for (const id of party) seen['pet-' + id] ??= '함께';
  return tabs.map(t => ({
    id: t.id, name: t.name,
    found: t.entries.filter(e => seen[e.id]).length,
    entries: t.entries.map(e => seen[e.id] ? { id: e.id, name: e.name, seen: seen[e.id] } : { id: e.id, name: '???', hint: e.hint })
  }));
}
module.exports = { tabs, valid, note, sync, view };
