// SQUIRREL-01: 다람쥐 섬(land 5) 초대형 속 빈 참나무 집·가을 단풍 마을·초록 후드 찹쌀떡 다람쥐 주민·도토리 대왕 보스·몬스터 2종.
(function (root) {
  'use strict';

  const geoCache = new Map();
  function sharedGeo(key, build) {
    if (!geoCache.has(key)) geoCache.set(key, build());
    return geoCache.get(key);
  }
  const G = {
    sphere: (T, r, w = 8, h = 6, ...rest) => sharedGeo(`sq-sp:${r}:${w}:${h}:${rest.join(',')}`, () => new T.SphereGeometry(r, w, h, ...rest)),
    cyl: (T, rt, rb, h, seg = 7) => sharedGeo(`sq-cy:${rt}:${rb}:${h}:${seg}`, () => new T.CylinderGeometry(rt, rb, h, seg)),
    cone: (T, r, h, seg = 5) => sharedGeo(`sq-co:${r}:${h}:${seg}`, () => new T.ConeGeometry(r, h, seg)),
    box: (T, w, h, d) => sharedGeo(`sq-bx:${w}:${h}:${d}`, () => new T.BoxGeometry(w, h, d)),
    dodec: (T, r, d = 0) => sharedGeo(`sq-do:${r}:${d}`, () => new T.DodecahedronGeometry(r, d)),
    octa: (T, r, d = 0) => sharedGeo(`sq-oc:${r}:${d}`, () => new T.OctahedronGeometry(r, d)),
  };

  function makeStd(T, color, opts = {}) {
    return new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.8,
      metalness: opts.metalness ?? 0.04,
      flatShading: opts.flat ?? true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
    });
  }

  function put(T, geo, mat, x, y, z, into) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    into.add(m);
    return m;
  }

  function buildMochiSquirrel(T, into, { coatHex = 0x5c5b63, hoodHex = 0x3b8c4e, scale = 1, acorn = false } = {}) {
    const sq = new T.Group();
    sq.scale.setScalar(scale);
    into.add(sq);

    const coat = makeStd(T, coatHex);
    const cheek = makeStd(T, 0xfff8f0);
    const blush = makeStd(T, 0xff9eb2);
    const ink = makeStd(T, 0x2a1d26);
    const bean = makeStd(T, 0xf2a2b0);

    // 말랑한 찹쌀떡 한 덩어리 몸
    put(T, G.sphere(T, 0.34, 10, 8), coat, 0, 0.34, 0, sq).scale.set(1.04, 1.06, 0.96);
    put(T, G.sphere(T, 0.23, 8, 6), cheek, 0, 0.26, 0.17, sq);
    // 초록 후드 망토 (주민 포인트)
    if (hoodHex) {
      const hood = makeStd(T, hoodHex);
      put(T, G.sphere(T, 0.36, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.56), hood, 0, 0.38, -0.04, sq);
      put(T, G.cyl(T, 0.3, 0.36, 0.18, 8), hood, 0, 0.26, -0.02, sq);
    }
    for (const side of [-1, 1]) {
      put(T, G.sphere(T, 0.135, 8, 6), cheek, side * 0.17, 0.37, 0.25, sq);
      put(T, G.sphere(T, 0.058, 6, 5), blush, side * 0.23, 0.35, 0.3, sq);
      put(T, G.sphere(T, 0.038, 6, 5), ink, side * 0.11, 0.48, 0.31, sq);
      put(T, G.sphere(T, 0.085, 6, 5), coat, side * 0.18, 0.65, 0.02, sq);
      put(T, G.sphere(T, 0.06, 6, 5), bean, side * 0.13, 0.05, 0.14, sq);
    }
    if (acorn) {
      put(T, G.sphere(T, 0.11, 7, 5), makeStd(T, 0xa86432), 0, 0.27, 0.34, sq);
      put(T, G.sphere(T, 0.12, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), makeStd(T, 0x6b3d1e), 0, 0.31, 0.34, sq);
    }
    const tail = new T.Group();
    tail.position.set(0, 0.26, -0.28);
    sq.add(tail);
    put(T, G.sphere(T, 0.23, 8, 6), coat, 0, 0.18, -0.15, tail).scale.set(0.86, 1.3, 0.96);
    put(T, G.sphere(T, 0.16, 7, 5), cheek, 0, 0.38, -0.1, tail);

    return { sq, tail };
  }

  // 1. 다람쥐 섬 초대형 속 빈 참나무 집 랜드마크 + 가을 단풍 마을 + 초록 후드 다람쥐 4마리
  function createSquirrelOakVillage(T, parent, at = { x: 6.4, z: -2.2 }) {
    const group = new T.Group();
    group.name = 'landmark:squirrel-oak-house';
    group.position.set(at.x, 0, at.z);
    parent.add(group);

    const stone = makeStd(T, 0x8a7e70);
    const grass = makeStd(T, 0xb7b35a);
    const bark = makeStd(T, 0x6b4528);
    const darkBark = makeStd(T, 0x4f311b);
    const doorWood = makeStd(T, 0xa66534);
    const winGlow = makeStd(T, 0xffe285, { emissive: 0xffb830, emissiveIntensity: 1.25, roughness: 0.3 });
    const orangeLeaf = makeStd(T, 0xe08a3a);
    const redLeaf = makeStd(T, 0xc8553a);
    const goldLeaf = makeStd(T, 0xf2c14e);

    // 돌벽 원형 언덕 (높이 1.2)
    put(T, G.cyl(T, 3.25, 3.65, 1.15, 12), stone, 0, 0.57, 0, group);
    put(T, G.cyl(T, 3.15, 3.25, 0.16, 12), grass, 0, 1.18, 0, group);

    // 초대형 속 빈 참나무 줄기 (y=1.2 ~ 8.6)
    put(T, G.cyl(T, 1.35, 1.95, 4.4, 10), bark, 0, 3.35, 0, group);
    put(T, G.cyl(T, 1.0, 1.4, 3.6, 9), darkBark, 0.05, 7.1, -0.05, group);

    // 둥근 호빗 스타일 나무 문 + 황동 손잡이 + 빛나는 창문 2개 + 줄사다리
    const door = put(T, G.cyl(T, 0.62, 0.62, 0.18, 12), doorWood, 0, 2.05, 1.72, group);
    door.rotation.x = Math.PI / 2;
    put(T, G.sphere(T, 0.08, 6, 5), winGlow, 0.34, 2.05, 1.84, group);
    for (const [wx, wy, wz] of [[-0.95, 3.65, 1.35], [0.95, 4.35, 1.25]]) {
      put(T, G.cyl(T, 0.36, 0.36, 0.16, 10), winGlow, wx, wy, wz, group).rotation.x = Math.PI / 2;
    }
    // 줄사다리
    for (const side of [-1, 1]) {
      put(T, G.cyl(T, 0.035, 0.035, 2.2, 5), makeStd(T, 0xc9a36a), 1.32 + side * 0.22, 2.1, 1.35, group);
    }
    for (let r = 0; r < 5; r++) {
      put(T, G.box(T, 0.52, 0.06, 0.08), doorWood, 1.32, 1.2 + r * 0.42, 1.36, group);
    }

    // 다층 가을 단풍 참나무 수관 (높이 ~12.6)
    const canopy = new T.Group();
    canopy.position.set(0, 8.6, 0);
    group.add(canopy);
    const domes = [
      [0, 1.7, 0, 3.9, 2.1, 3.7, orangeLeaf],
      [2.5, 0.85, 1.5, 2.7, 1.6, 2.6, redLeaf],
      [-2.4, 0.95, 1.4, 2.6, 1.55, 2.5, goldLeaf],
      [2.1, 0.9, -2.0, 2.7, 1.5, 2.5, goldLeaf],
      [-2.3, 1.0, -1.8, 2.8, 1.55, 2.6, redLeaf],
      [0.2, 3.0, -0.2, 2.5, 1.45, 2.4, goldLeaf],
      [-0.4, 3.65, 0.3, 1.55, 0.95, 1.5, orangeLeaf],
    ];
    for (const [cx, cy, cz, sx, sy, sz, mat] of domes) {
      put(T, G.dodec(T, 1, 1), mat, cx, cy, cz, canopy).scale.set(sx, sy, sz);
    }

    // 마을 소품 & 초록 후드 다람쥐 주민 4마리 (섬 기준 좌표 오프셋)
    const village = new T.Group();
    village.position.set(-at.x, 0, -at.z);
    group.add(village);

    const movers = [];

    // 그루터기 작은 다람쥐 집 2채 + 도토리 더미 + 낙엽 무더기 + 벤치
    for (const [sx, sz] of [[10.8, -1.8], [11.6, 3.4]]) {
      put(T, G.cyl(T, 0.72, 0.88, 0.85, 8), bark, sx, 0.42, sz, village);
      put(T, G.cone(T, 0.92, 0.65, 7), redLeaf, sx, 1.12, sz, village);
      put(T, G.cyl(T, 0.24, 0.24, 0.14, 8), winGlow, sx, 0.36, sz + 0.76, village).rotation.x = Math.PI / 2;
    }

    // 도토리 더미 소품 6개
    const nutMat = makeStd(T, 0xb26d35);
    const capMat = makeStd(T, 0x6b3e1e);
    for (const [ax, az, s] of [[10.2, 0.4, 1], [10.6, 0.7, 0.8], [12.4, -3.4, 1.1], [13.2, 2.6, 0.9], [14.2, -4.2, 0.85], [12.8, 4.4, 1.0]]) {
      const ac = new T.Group();
      ac.name = 'acorn-prop';
      ac.position.set(ax, 0, az);
      ac.scale.setScalar(s);
      village.add(ac);
      put(T, G.sphere(T, 0.22, 8, 6), nutMat, 0, 0.2, 0, ac).scale.set(0.95, 1.15, 0.95);
      put(T, G.sphere(T, 0.24, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat, 0, 0.28, 0, ac);
      put(T, G.cyl(T, 0.03, 0.04, 0.14, 5), capMat, 0, 0.54, 0, ac);
    }

    // 낙엽 무더기 4곳
    for (const [lx, lz, col] of [[11.9, -0.5, orangeLeaf], [13.5, 1.6, goldLeaf], [9.6, 2.5, redLeaf], [15.1, -3.5, orangeLeaf]]) {
      put(T, G.dodec(T, 0.55, 0), col, lx, 0.14, lz, village).scale.set(1.4, 0.32, 1.25);
    }

    // 초록 후드 진회색 찹쌀떡 다람쥐 주민 4마리
    const villagerSpots = [[11.4, -0.9, 0], [12.3, -1.6, 1.5], [12.4, 3.9, 2.8], [10.8, 3.9, 4.2]];
    for (const [vx, vz, ph] of villagerSpots) {
      const { sq, tail } = buildMochiSquirrel(T, village, { coatHex: 0x5c5b63, hoodHex: 0x3b8c4e, scale: 0.95, acorn: ph < 2 });
      sq.name = 'squirrel-villager';
      sq.position.set(vx, 0, vz);
      sq.rotation.y = ph * 0.55;
      movers.push((sec, still) => {
        const hop = still ? 0 : Math.abs(Math.sin(sec * 2.9 + ph));
        sq.position.y = hop * 0.18;
        sq.scale.set(0.95 * (1 + (1 - hop) * 0.08), 0.95 * (1 - (1 - hop) * 0.08 + hop * 0.06), 0.95 * (1 + (1 - hop) * 0.08));
        tail.rotation.x = still ? 0 : -0.12 + Math.sin(sec * 4.2 + ph) * 0.2;
      });
    }

    // 천천히 떨어지는 가을 단풍 낙엽 24개
    const leaves = [];
    const leafMats = [orangeLeaf, redLeaf, goldLeaf];
    for (let i = 0; i < 24; i++) {
      const lf = put(T, G.box(T, 0.18, 0.025, 0.14), leafMats[i % 3], 0, 5, 0, village);
      lf.name = 'autumn-leaf';
      leaves.push({
        mesh: lf,
        cx: 6.5 + (i * 2.9) % 13.5,
        cz: -6.5 + (i * 3.7) % 13,
        seed: i * 0.137,
      });
    }

    const blocks = (x, z) => Math.hypot(x - at.x, z - at.z) < 1.85;

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      canopy.rotation.z = still ? 0 : Math.sin(sec * 0.6) * 0.018;
      for (const step of movers) step(sec, still);
      for (const l of leaves) {
        const p = (sec * 0.16 + l.seed) % 1;
        l.mesh.position.set(
          l.cx + Math.sin(sec * 1.3 + l.seed * 10) * 0.85,
          8.4 * (1 - p) + 0.1,
          l.cz + Math.cos(sec * 1.1 + l.seed * 8) * 0.65
        );
        l.mesh.rotation.set(sec * 1.8 + l.seed, sec * 2.2, Math.sin(sec * 2 + l.seed));
      }
    }

    return { group, blocks, update };
  }

  // 2. 다람쥐 섬 보스: 도토리 대왕 (Acorn King)
  function createAcornKingBoss(T, root) {
    root.name = 'squirrel-acorn-king';
    const body = new T.Group();
    root.add(body);

    const { sq, tail } = buildMochiSquirrel(T, body, { coatHex: 0xc97f43, hoodHex: 0x2e7d47, scale: 2.35, acorn: false });
    sq.position.set(0, 0, 0);
    // 거대 황금 도토리 왕관
    const crownCap = makeStd(T, 0x6b3d1e);
    const goldMat = makeStd(T, 0xffcf4a, { emissive: 0xd99416, emissiveIntensity: 0.45, roughness: 0.35 });
    put(T, G.sphere(T, 0.66, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), crownCap, 0, 1.56, 0, body);
    put(T, G.cyl(T, 0.09, 0.12, 0.38, 6), goldMat, 0, 2.24, 0, body);
    put(T, G.octa(T, 0.18, 0), goldMat, 0, 1.82, 0.62, body);

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      const bounce = still ? 0 : Math.abs(Math.sin(sec * 2.3));
      body.position.y = bounce * 0.24;
      body.scale.set(1 + (1 - bounce) * 0.06, 1 - (1 - bounce) * 0.06 + bounce * 0.04, 1 + (1 - bounce) * 0.06);
      tail.rotation.x = still ? 0 : -0.15 + Math.sin(sec * 3.4) * 0.24;
    }

    return { root, body, update };
  }

  // 3. 다람쥐 섬 일반 몬스터 2종 (장난꾸러기 다람쥐 / 솔방울 고슴도치)
  function createSquirrelIslandMob(T, parent, kind) {
    const group = new T.Group();
    group.name = kind === 'hedgehog' ? 'squirrel-mob-hedgehog' : 'squirrel-mob-squirrel';
    parent.add(group);
    const body = new T.Group();
    group.add(body);

    if (kind === 'hedgehog') {
      const quill = makeStd(T, 0x6e472c);
      const face = makeStd(T, 0xf2dcc0);
      const ink = makeStd(T, 0x261a20);
      put(T, G.dodec(T, 0.56, 0), quill, 0, 0.46, -0.06, body).scale.set(1.05, 0.85, 1.15);
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05;
        const sp = put(T, G.cone(T, 0.12, 0.36, 4), quill, Math.cos(a) * 0.36, 0.72, -0.1 + Math.sin(a) * 0.32, body);
        sp.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
      }
      put(T, G.sphere(T, 0.3, 8, 6), face, 0, 0.38, 0.42, body);
      put(T, G.sphere(T, 0.065, 6, 5), ink, 0, 0.38, 0.72, body);
      for (const side of [-1, 1]) put(T, G.sphere(T, 0.045, 6, 5), ink, side * 0.14, 0.46, 0.64, body);
    } else {
      buildMochiSquirrel(T, body, { coatHex: 0xd98f4e, hoodHex: 0, scale: 1.45, acorn: true });
    }

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      body.position.y = still ? 0 : Math.abs(Math.sin(sec * (kind === 'hedgehog' ? 2.2 : 3.4))) * (kind === 'hedgehog' ? 0.1 : 0.24);
    }

    return { group, body, update };
  }

  const api = { createSquirrelOakVillage, createAcornKingBoss, createSquirrelIslandMob };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SquirrelIsland = api;
  root.createSquirrelOakVillage = createSquirrelOakVillage;
  root.createAcornKingBoss = createAcornKingBoss;
  root.createSquirrelIslandMob = createSquirrelIslandMob;
})(typeof globalThis !== 'undefined' ? globalThis : this);
