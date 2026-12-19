'use strict';
// BUILD-01: furniture inside the two houses (room 1 = west house, room 2 = east house).
// Both of us share both houses. Cells are 0.5 apart; actions come from the bag and the use button:
//   place:<id>:<gx>:<gz>  put one from the bag at x = gx/2, z = gz/2 (near me, free, inside, not the door)
//   turn:<i>              rotate piece i of this room by a quarter turn
//   lift:<i>              put piece i back in the bag
const Items = require('../../shared/items.js');
const MAX = 40, REACH = 2.2;
const fresh = () => ({ 1: [], 2: [] });
const furniture = id => Items.get(id)?.kind === 'furniture';
// The same floor the client lets you walk on (index.html ok()), kept clear of the door and toilet.
function free(x, z) {
  return Math.abs(x) <= 4.5 && Math.abs(z) <= 3.25 && !(x < -1.5 && z < 1.2) && !(x > .6 && z < -.7)
    && Math.hypot(x - 3, z - .2) > 1.7 && Math.hypot(x, z - 3.35) > 1.4 && Math.hypot(x, z + 3) > 1.3;
}
const half = n => Number.isFinite(n) && Number.isInteger(n * 2) && Math.abs(n) <= 5;
const validPiece = p => p && typeof p === 'object' && Object.keys(p).join() === 'id,x,z,r' && furniture(p.id)
  && half(p.x) && half(p.z) && [0, 1, 2, 3].includes(p.r);
function valid(h) {
  return !!h && typeof h === 'object' && !Array.isArray(h) && Object.keys(h).sort().join() === '1,2'
    && [1, 2].every(n => Array.isArray(h[n]) && h[n].length <= MAX && h[n].every(validPiece));
}
function act(h, u, action) {
  const hit = /^(?:place:([a-z]{1,16}):(-?\d{1,2}):(-?\d{1,2})|(turn|lift):(\d{1,2}))$/.exec(action || '');
  if (!hit) return null;
  if (u.room !== 1 && u.room !== 2) return { msg: '가구는 집 안에서 놓을 수 있어' };
  const list = h[u.room];
  if (hit[4]) {
    const piece = list[Number(hit[5])];
    if (!piece || Math.hypot(u.x - piece.x, u.z - piece.z) > REACH) return { msg: '가구 가까이 가 줘' };
    const name = Items.get(piece.id).name;
    if (hit[4] === 'turn') { piece.r = (piece.r + 1) % 4; return { msg: name + '을(를) 돌렸어' } }
    u.items ??= {};
    if (!Items.add(u.items, piece.id, 1)) return { msg: '가방이 가득 찼어' };
    list.splice(Number(hit[5]), 1);
    return { msg: name + '을(를) 가방에 넣었어' };
  }
  const [, id, gx, gz] = hit, x = Number(gx) / 2, z = Number(gz) / 2;
  if (!furniture(id) || !(u.items?.[id] > 0)) return { msg: '가방에 그 가구가 없어' };
  if (list.length >= MAX) return { msg: '이 집은 가구로 가득 찼어 (최대 ' + MAX + '개)' };
  if (Math.hypot(u.x - x, u.z - z) > REACH) return { msg: '조금 더 가까이에 놓아 줘' };
  if (!free(x, z)) return { msg: '거기엔 놓을 수 없어 · 벽, 문 앞, 화장실 앞은 비워 둬' };
  if (list.some(p => Math.hypot(p.x - x, p.z - z) < .9)) return { msg: '다른 가구랑 겹쳐' };
  Items.take(u.items, id, 1);
  list.push({ id, x, z, r: 0 });
  return { msg: Items.get(id).name + '을(를) 놓았어 · 가까이서 사용하면 돌리기' };
}
module.exports = { MAX, fresh, valid, free, act };
