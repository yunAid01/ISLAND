'use strict';
const Items = require('../../shared/items.js');
// FARM-02: shared 4×4 field in the south meadow. Each plot is [crop, stamp]:
//   crop  -1 = empty, otherwise an index into `seeds`
//   stamp  0 = empty, 1 = planted (needs water), >1 = time (ms) it is ready to pick
// Nothing wilts: a ripe plot waits until someone picks it. The server is the only judge.
const crops = Object.freeze({
  carrot: Object.freeze({ name: '당근', grow: 30000, yield: 2 }),
  strawberry: Object.freeze({ name: '딸기', grow: 60000, yield: 3 }),
  tomato: Object.freeze({ name: '토마토', grow: 90000, yield: 2 }),
  sunflower: Object.freeze({ name: '해바라기', grow: 45000, yield: 1 }),
  pumpkin: Object.freeze({ name: '호박', grow: 120000, yield: 1 })
});
const seeds = Object.freeze(Object.keys(crops));
const origin = [5, 34], spacing = 1.6;
const field = Object.freeze(Array.from({ length: 16 }, (_, i) =>
  Object.freeze([origin[0] + (i % 4 - 1.5) * spacing, origin[1] + (Math.floor(i / 4) - 1.5) * spacing])));
const fresh = () => field.map(() => [-1, 0]);
const isPlot = p => Array.isArray(p) && p.length === 2 && Number.isSafeInteger(p[0]) && Number.isSafeInteger(p[1]) &&
  p[0] >= -1 && p[0] < seeds.length && p[1] >= 0 && (p[0] === -1) === (p[1] === 0);
const valid = value => Array.isArray(value) && value.length === field.length && value.every((p, i) => Object.hasOwn(value, i) && isPlot(p));
// The first version had four plots of plain stamps: carrot, carrot, carrot, sunflower.
const oldKinds = [0, 0, 0, 3];
const validOld = value => Array.isArray(value) && value.length === 4 && value.every((n, i) => Object.hasOwn(value, i) && Number.isSafeInteger(n) && n >= 0);
const loadable = value => valid(value) || validOld(value);
function upgrade(value) {
  if (valid(value)) return value.map(p => [...p]);
  const plots = fresh();
  if (validOld(value)) value.forEach((stamp, i) => { if (stamp) plots[i] = [oldKinds[i], stamp]; });
  return plots;
}
function stage([crop, stamp], now) {
  if (crop < 0 || !stamp) return 'empty';
  if (stamp === 1) return 'seed';
  if (now >= stamp) return 'ripe';
  return 1 - (stamp - now) / crops[seeds[crop]].grow < .4 ? 'sprout' : 'leaf';
}
function act(plots, player, action, now) {
  const hit = /^farm(Plant|Water|Pick)(\d{1,2})(?::([a-z]+))?$/.exec(action || '');
  if (!hit || +hit[2] >= field.length) return null;
  const i = +hit[2], [x, z] = field[i], plot = plots[i], kind = seeds[plot[0]];
  if (player.room || player.voyage?.land || player.voyage?.arrive > now || player.ring || player.sitting || player.bench ||
      Math.hypot(player.x - x, player.z - z) > 1.05) return null;
  if (hit[1] === 'Plant') {
    const seed = hit[3] || 'carrot';
    if (player.tool !== 2 || plot[1] !== 0 || !Object.hasOwn(crops, seed)) return null;
    plots[i] = [seeds.indexOf(seed), 1];
    return { act: 'plant', crop: seed };
  }
  if (hit[3]) return null;
  if (hit[1] === 'Water' && player.tool === 3 && plot[1] === 1) {
    plots[i] = [plot[0], now + crops[kind].grow];
    return { act: 'water', crop: kind };
  }
  if (hit[1] === 'Pick' && !player.tool && plot[1] > 1 && plot[1] <= now) {
    plots[i] = [-1, 0];
    player.items ??= {};
    if (!Items.add(player.items, kind, crops[kind].yield)) return null; // bag full: the crop stays ripe
    return { act: 'pick', crop: kind };
  }
  return null;
}
// What the screen needs to draw the field (sent with every sync reply).
const view = plots => ({ field, seeds, crops, plots });
module.exports = { crops, seeds, field, fresh, valid, loadable, upgrade, stage, act, view };
