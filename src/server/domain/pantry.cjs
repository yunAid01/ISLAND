'use strict';
// FARM-02 ③: using what we grew. `eat:<id>`, `give:<id>` (to my 복슬이) and `cook:<recipe>`.
// Returns null for any other action so the caller's own handling runs. The server is the judge:
// the item must be in my bag, 복슬이 must be near and hungry, cooking happens inside a house.
const Items = require('../../shared/items.js');
const recipes = Object.freeze({
  soup: Object.freeze({ needs: Object.freeze({ carrot: 1, tomato: 1 }), makes: 'soup' }),
  jam: Object.freeze({ needs: Object.freeze({ strawberry: 2 }), makes: 'jam' }),
  pie: Object.freeze({ needs: Object.freeze({ pumpkin: 1 }), makes: 'pie' })
});
const FAVOURITE = 'strawberry';
const edible = id => ['crop', 'food'].includes(Items.get(id)?.kind) && Items.get(id).full > 0;

function act(u, pet, action, now, partner) {
  const hit = /^(eat|give|gift|cook):([a-z-]{1,24})$/.exec(action || '');
  if (!hit) return null;
  const [, verb, id] = hit, items = u.items ??= {};
  if (verb === 'cook') {
    const recipe = recipes[id];
    if (!recipe) return { msg: '그런 요리는 몰라' };
    const dish = Items.get(recipe.makes).name;
    if (!u.room) return { msg: '집 안에서 ' + dish + '를 만들 수 있어' };
    const missing = Object.entries(recipe.needs).filter(([need, n]) => (items[need] || 0) < n);
    if (missing.length) return { msg: dish + ' 재료가 모자라: ' + missing.map(([need, n]) => Items.get(need).name + ' ' + n + '개').join(', ') };
    if (!Items.add({ ...items }, recipe.makes, 1)) return { msg: '가방이 꽉 찼어' };
    for (const [need, n] of Object.entries(recipe.needs)) Items.take(items, need, n);
    Items.add(items, recipe.makes, 1);
    return { msg: dish + ' 완성! 가방에 넣었어', motion: 'cook' };
  }
  if (verb === 'gift') {
    // Idea from Gemini's patch 2: hand one to the other 꾸익씨 standing close by.
    const item = Items.get(id);
    if (!item || !Items.get(id).stack) return { msg: '그건 선물할 수 없어' };
    if (!items[id]) return { msg: item.name + '이(가) 가방에 없어' };
    if (!partner || partner.room !== u.room || Math.hypot(u.x - partner.x, u.z - partner.z) > 2.8) return { msg: '친구 가까이에서 선물해 줘' };
    if (!Items.add(partner.items ??= {}, id, 1)) return { msg: '친구 가방이 꽉 찼어' };
    Items.take(items, id, 1);
    u.heart = partner.heart = now;
    return { msg: item.name + '을(를) 선물했어! ♥' };
  }
  if (!edible(id)) return { msg: '그건 먹을 수 없어' };
  const item = Items.get(id);
  if (!items[id]) return { msg: item.name + '이(가) 가방에 없어' };
  if (verb === 'eat') {
    Items.take(items, id, 1);
    return { msg: item.name + ' 냠냠! 맛있다', motion: 'eat' };
  }
  if (u.room !== pet.room || Math.hypot(u.x - pet.x, u.z - pet.z) > 2.6) return { msg: '먼저 복슬이를 불러 줘' };
  if (pet.full > 95) return { msg: '복슬이는 배가 불러' };
  Items.take(items, id, 1);
  pet.full = Math.min(100, pet.full + item.full * 2.5);
  const favourite = id === FAVOURITE;
  pet.happy = now + (favourite ? 4200 : 2200);
  return { msg: favourite ? '딸기는 복슬이 최애! 꼬리가 멈추질 않아 ♥' : '냠냠! 복슬이가 ' + item.name + '을(를) 잘 먹었어', care: 'fruit' };
}
module.exports = { recipes, act };
