'use strict';
// SHOP-01: the island stall by the harbour. `sell:<id>:<n>` and `buy:<id>` within reach of the stall.
// Selling pays items.js `price` in shells 🐚; buying costs twice that, from today's stock of three
// (same for both of us all day, Seoul date). Apples and fish still live in snack / fish.
const Items = require('../../shared/items.js');
const stall = Object.freeze([18, -5]);
const MAX_SHELLS = 999999;
const pool = Object.freeze(Items.list.filter(i => i.price > 0).map(i => i.id));
const seoulDay = now => new Date(now).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
function stock(now) {
  let seed = [...seoulDay(now)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const ids = [...pool];
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return ids.slice(0, 3).map(id => ({ id, name: Items.get(id).name, cost: Items.get(id).price * 2 }));
}
const have = (u, id) => id === 'apple' ? u.snack : id === 'fish' ? u.fish : u.items?.[id] || 0;
function change(u, id, n) {
  if (id === 'apple') { if (u.snack + n < 0 || u.snack + n > Items.get(id).stack) return false; u.snack += n; return true; }
  if (id === 'fish') { if (u.fish + n < 0 || u.fish + n > Items.get(id).stack) return false; u.fish += n; return true; }
  u.items ??= {};
  return n > 0 ? Items.add(u.items, id, n) : Items.take(u.items, id, -n);
}
const validShells = n => Number.isSafeInteger(n) && n >= 0 && n <= MAX_SHELLS;
function act(u, action, now) {
  const hit = /^(sell|buy):([a-z-]{1,24})(?::(\d{1,3}))?$/.exec(action || '');
  if (!hit) return null;
  const [, verb, id] = hit, item = Items.get(id);
  if (u.room || Math.hypot(u.x - stall[0], u.z - stall[1]) > 3) return { msg: '항구 옆 섬 가게에서 할 수 있어' };
  if (verb === 'sell') {
    const n = Math.max(1, +(hit[3] || 1));
    if (!item?.price) return { msg: '그건 팔 수 없어' };
    if (have(u, id) < n) return { msg: item.name + '이(가) 모자라' };
    change(u, id, -n);
    u.shells = Math.min(MAX_SHELLS, (u.shells || 0) + item.price * n);
    return { msg: item.name + ' ' + n + '개를 팔아서 🐚 ' + item.price * n + '개를 받았어' };
  }
  if (hit[3]) return { msg: '하나씩 살 수 있어' };
  const offer = stock(now).find(s => s.id === id);
  if (!offer) return { msg: '그건 오늘은 안 팔아' };
  if ((u.shells || 0) < offer.cost) return { msg: '조개가 모자라 (🐚 ' + offer.cost + ')' };
  if (!change(u, id, 1)) return { msg: '가방이 꽉 찼어' };
  u.shells -= offer.cost;
  return { msg: offer.name + '을(를) 샀어! 가방에 넣었어' };
}
module.exports = { stall, stock, act, validShells };
