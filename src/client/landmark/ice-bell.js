// 얼음섬 랜드마크: 얼음 기둥 두 개가 아치를 받치고, 아치 가운데에 얼음 종이 매달려 흔들린다.
// 기둥은 막히고 아치 아래는 지나갈 수 있다. 위치는 연못·낚시터·괴물·몹·선착장과 겹치지 않고 선착장에서 잘 보이는 섬 북동쪽.
function createIceBell(T, parent, at = { x: 17.6, z: 6.6 }) {
  const group = new T.Group();
  group.name = 'landmark:ice-bell';
  group.position.set(at.x, 0, at.z);
  parent.add(group);
  const mats = new Map();
  const mat = (color, glow = 0, see = 1) => {
    const key = color + ':' + glow + ':' + see;
    if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({
      color, roughness: .25, metalness: .05, emissive: color, emissiveIntensity: glow,
      transparent: see < 1, opacity: see, flatShading: true,
    }));
    return mats.get(key);
  };
  const put = (geo, m, x, y, z, into = group) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    into.add(o);
    return o;
  };
  const SPAN = 1.15, TOP = 2.6;
  const pillars = [{ x: -SPAN, z: 0 }, { x: SPAN, z: 0 }];
  const prism = new T.CylinderGeometry(.3, .36, .9, 6);
  for (const p of pillars) {
    put(new T.SphereGeometry(.62, 10, 6), mat(0xf4fbff), p.x, 0, p.z).scale.set(1, .32, 1);
    for (let k = 0; k < 3; k++) {
      const block = put(prism, mat(k % 2 ? 0xbfeeff : 0xd5f5ff, .12, .88), p.x, .45 + k * .86, p.z);
      block.rotation.y = k * .5 + (p.x > 0 ? .3 : 0);
      block.scale.setScalar(1 - k * .07);
    }
  }
  const arch = put(new T.TorusGeometry(SPAN, .2, 6, 18, Math.PI), mat(0xe2f8ff, .15, .9), 0, TOP, 0);
  arch.scale.z = 1.3;
  const icicle = new T.ConeGeometry(.06, .34, 5);
  for (let k = 1; k < 8; k++) {
    const a = k / 8 * Math.PI, len = .7 + (k % 3) * .35;
    put(icicle, mat(0xf2fcff, .2), Math.cos(a) * (SPAN - .16), TOP + Math.sin(a) * (SPAN - .16) - .2 * len, 0)
      .scale.set(1, -len, 1);
  }
  const crown = put(new T.OctahedronGeometry(.34), mat(0x9fe3ff, .45, .92), 0, TOP + SPAN + .55, 0);
  crown.scale.set(.8, 1.7, .8);
  // 종은 꼭대기 바로 아래 축에 매달려, 축을 중심으로 좌우로 흔들린다.
  const bell = new T.Group();
  bell.position.set(0, TOP + SPAN - .2, 0);
  group.add(bell);
  put(new T.CylinderGeometry(.035, .035, .26, 5), mat(0x7aa9c4), 0, -.13, 0, bell);
  put(new T.CylinderGeometry(.17, .4, .52, 10, 1, true), mat(0xa8e6ff, .3, .9), 0, -.52, 0, bell)
    .material.side = T.DoubleSide;
  put(new T.SphereGeometry(.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xa8e6ff, .3, .9), 0, -.26, 0, bell);
  put(new T.SphereGeometry(.09, 8, 6), mat(0x5f8fb4), 0, -.78, 0, bell);
  // 바닥의 작은 결정들: 아치 통로(가운데)는 비워 둔다.
  for (const [x, z, s] of [[-2, .7, .5], [-1.8, -.9, .35], [2.1, -.6, .45], [1.9, 1, .3], [-2.5, -.2, .28]]) {
    const shard = put(new T.OctahedronGeometry(s), mat(0xc9f1ff, .2, .9), x, s * .8, z);
    shard.scale.y = 1.6;
    shard.rotation.set(x * .3, x, z * .4);
  }
  const blocks = (x, z) => pillars.some(p => Math.hypot(x - at.x - p.x, z - at.z - p.z) < .62);
  const update = (now, still = false) => {
    bell.rotation.z = still ? 0 : Math.sin(now / 900) * .16;
    crown.rotation.y = still ? 0 : now / 2400;
  };
  return { group, pillars, bell, blocks, update };
}

if (typeof module !== 'undefined') module.exports = { createIceBell };
