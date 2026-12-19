// WORLD-01 + WORLD-02: 안개섬 초대형 달빛 신전 랜드마크 + 전 원정 섬(1~5) 꾸익섬 질감·다단 등고선(Contour) 3D 지형 +
// 블렌더급 부드러운 유기적 스컬핑(Lathe/Smooth) 6종 일반 몬스터 및 넓은 자유 배회 모션.
(function (root) {
  'use strict';

  const geoCache = new Map();
  function shared(key, build) {
    if (!geoCache.has(key)) geoCache.set(key, build());
    return geoCache.get(key);
  }
  const G = {
    sphere: (T, r, w = 14, h = 10) => shared(`wr-sp:${r}:${w}:${h}`, () => new T.SphereGeometry(r, w, h)),
    cyl: (T, rt, rb, h, seg = 12) => shared(`wr-cy:${rt}:${rb}:${h}:${seg}`, () => new T.CylinderGeometry(rt, rb, h, seg)),
    cone: (T, r, h, seg = 10) => shared(`wr-co:${r}:${h}:${seg}`, () => new T.ConeGeometry(r, h, seg)),
    box: (T, w, h, d) => shared(`wr-bx:${w}:${h}:${d}`, () => new T.BoxGeometry(w, h, d)),
    dodec: (T, r, d = 1) => shared(`wr-do:${r}:${d}`, () => new T.DodecahedronGeometry(r, d)),
    octa: (T, r, d = 0) => shared(`wr-oc:${r}:${d}`, () => new T.OctahedronGeometry(r, d)),
    torus: (T, r, tube, rs = 10, ts = 24) => shared(`wr-to:${r}:${tube}:${rs}:${ts}`, () => new T.TorusGeometry(r, tube, rs, ts)),
    lathe: (T, key, pts, seg = 18) => shared(`wr-la:${key}:${seg}`, () => {
      const vecs = pts.map(([x, y]) => new T.Vector2(x, y));
      const g = new T.LatheGeometry(vecs, seg);
      g.computeVertexNormals();
      return g;
    }),
  };

  // 부드러운 유기적 스컬핑(Blender-like smooth shading)을 기본값으로 사용
  function makeStd(T, color, opts = {}) {
    const cfg = {
      color,
      roughness: opts.roughness ?? 0.68,
      metalness: opts.metalness ?? 0.06,
      flatShading: opts.flat ?? false,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      depthWrite: opts.depthWrite ?? true,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
    };
    if (opts.map) cfg.map = opts.map;
    return new T.MeshStandardMaterial(cfg);
  }

  function put(T, geo, mat, x, y, z, into) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    into.add(m);
    return m;
  }

  // 결정론적 의사 난수 (섬마다 고유하고 재현 가능한 3D 지형 배치)
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 꾸익 섬(Ground.texture)과 동일한 회화적 잔디/지표 텍스처를 바이옴 팔레트로 생성
  const biomeTexCache = new Map();
  function biomeGroundMap(T, landId, palette) {
    if (biomeTexCache.has(landId)) return biomeTexCache.get(landId);
    if (typeof document === 'undefined' || !root.Ground || typeof root.Ground.texture !== 'function') return null;
    try {
      const map = root.Ground.texture(T, 'grass', { seed: 70 + landId, size: 256, repeat: [2, 2], palette });
      biomeTexCache.set(landId, map);
      return map;
    } catch {
      return null;
    }
  }

  // 1. 안개섬 초대형 달빛 신전 & 고대 이끼 아치 랜드마크 (높이 ~12.2)
  function createMistShrineLandmark(T, parent, at = { x: 6.8, z: -2.8 }) {
    const group = new T.Group();
    group.name = 'landmark:mist-shrine';
    group.position.set(at.x, 0, at.z);
    parent.add(group);

    const stone = makeStd(T, 0x6e6a82, { flat: true, roughness: 0.84 });
    const darkStone = makeStd(T, 0x524e68, { flat: true, roughness: 0.86 });
    const moss = makeStd(T, 0x6ea179, { roughness: 0.9 });
    const lanternGlow = makeStd(T, 0xffe494, { emissive: 0xffc24d, emissiveIntensity: 1.25, roughness: 0.3 });
    const moonGlow = makeStd(T, 0xc7f5ff, { emissive: 0x72e4ff, emissiveIntensity: 1.35, roughness: 0.2 });
    const runeMat = makeStd(T, 0xd8a8ff, { emissive: 0xb06eff, emissiveIntensity: 0.95, roughness: 0.3 });
    const mistMat = makeStd(T, 0xdfe6ff, { transparent: true, opacity: 0.22, depthWrite: false, roughness: 1 });

    // 3단 이끼 낀 계단식 돌 언덕 (높이 2.2)
    put(T, G.cyl(T, 3.8, 4.4, 0.75, 12), stone, 0, 0.38, 0, group);
    put(T, G.cyl(T, 3.1, 3.55, 0.75, 12), darkStone, 0, 1.12, 0, group);
    put(T, G.cyl(T, 2.5, 2.85, 0.7, 12), moss, 0, 1.82, 0, group);

    // 초대형 신전 석주 2기 + 상단 이중 아치 보
    const pillars = [{ x: -1.85, z: 0 }, { x: 1.85, z: 0 }];
    for (const p of pillars) {
      put(T, G.cyl(T, 0.42, 0.54, 7.6, 10), stone, p.x, 5.6, p.z, group);
      put(T, G.cyl(T, 0.58, 0.62, 0.65, 10), darkStone, p.x, 2.25, p.z, group);
      put(T, G.cyl(T, 0.58, 0.46, 0.55, 10), darkStone, p.x, 9.45, p.z, group);
      put(T, G.dodec(T, 0.42, 1), moss, p.x + (p.x > 0 ? -0.22 : 0.22), 4.2, 0.22, group).scale.set(1, 1.8, 0.9);
      put(T, G.cyl(T, 0.16, 0.24, 1.4, 8), stone, p.x * 1.48, 0.7, 1.45, group);
      put(T, G.octa(T, 0.24, 0), lanternGlow, p.x * 1.48, 1.56, 1.45, group);
    }

    // 상단 곡선 대들보 & 중앙 첨탑
    put(T, G.box(T, 5.8, 0.58, 0.92), darkStone, 0, 9.85, 0, group);
    put(T, G.box(T, 4.9, 0.42, 0.72), stone, 0, 8.75, 0, group);
    for (const side of [-1, 1]) {
      const tip = put(T, G.box(T, 0.95, 0.44, 0.84), darkStone, side * 3.15, 10.12, 0, group);
      tip.rotation.z = side * 0.28;
    }
    put(T, G.cone(T, 0.62, 1.85, 8), stone, 0, 10.95, 0, group);
    put(T, G.octa(T, 0.34, 0), moonGlow, 0, 12.05, 0, group);

    // 아치 중앙 공중 부양 달빛 수정 구슬 + 회전 룬 고리
    const orb = new T.Group();
    orb.name = 'mist-moon-orb';
    orb.position.set(0, 5.85, 0);
    group.add(orb);
    put(T, G.octa(T, 0.72, 1), moonGlow, 0, 0, 0, orb);
    const ring1 = put(T, G.torus(T, 1.28, 0.065, 8, 22), runeMat, 0, 0, 0, orb);
    const ring2 = put(T, G.torus(T, 1.58, 0.045, 8, 22), lanternGlow, 0, 0, 0, orb);
    ring2.rotation.x = Math.PI / 2;

    // 바닥을 낮게 흐르는 신비로운 안개 리본 4겹
    const ribbons = [];
    for (let i = 0; i < 4; i++) {
      const rb = put(T, G.sphere(T, 1.65 + i * 0.28, 12, 8), mistMat, (i - 1.5) * 1.9, 0.28 + (i % 2) * 0.16, 2.2 + (i % 2) * 1.4, group);
      rb.name = 'mist-ribbon';
      rb.scale.set(1.65, 0.22, 0.95);
      ribbons.push({ mesh: rb, bx: (i - 1.5) * 1.9, ph: i * 1.55 });
    }

    const blocks = (x, z) => pillars.some(p => Math.hypot(x - at.x - p.x, z - at.z - p.z) < 0.72);

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      orb.position.y = 5.85 + (still ? 0 : Math.sin(sec * 1.6) * 0.36);
      orb.rotation.y = still ? 0 : sec * 0.55;
      ring1.rotation.set(sec * 0.65, sec * 0.9, 0);
      ring2.rotation.set(Math.PI / 2 + sec * 0.45, 0, sec * 0.7);
      for (const r of ribbons) {
        r.mesh.position.x = r.bx + (still ? 0 : Math.sin(sec * 0.55 + r.ph) * 0.9);
      }
    }

    return { group, blocks, update };
  }

  // 2. 전 원정 섬(1~5) 꾸익섬 질감 + 다단 등고선(Contour) 3D 높낮이 지형
  function createIslandRelief(T, parent, landId) {
    const group = new T.Group();
    group.name = `island-relief-${landId}`;
    parent.add(group);

    const palettes = {
      1: {
        tiers: [0x67897e, 0x7fa395, 0x9bc0ae],
        rim: 0x566b6b,
        rock: 0x5d5a72,
        accent: 0x9bd6b5,
        shrub: 0x456e62,
        tex: { base: '#79998d', light: '#99baa8', deep: '#59756d', warm: '#8ea894', blade: '#4c6d63', bladeLight: '#b3d6c4', clover: '#769e8e' },
      },
      2: {
        tiers: [0x54aa56, 0x72c664, 0x9ae072],
        rim: 0x6f593f,
        rock: 0x697362,
        accent: 0x9ce34f,
        shrub: 0x2a7d43,
        tex: { base: '#6bc467', light: '#93dd7c', deep: '#49984c', warm: '#a7cf5e', blade: '#367c3c', bladeLight: '#b6ee8b', clover: '#5ca953' },
      },
      3: {
        tiers: [0xb4e3fb, 0xd8f3ff, 0xf5fcff],
        rim: 0x7bb9e0,
        rock: 0x8ccff5,
        accent: 0xffffff,
        shrub: 0x6ab4e3,
        tex: { base: '#c8ecfd', light: '#eefaff', deep: '#97d2f2', warm: '#daf4ff', blade: '#8bc8ec', bladeLight: '#ffffff', clover: '#a9dff8' },
      },
      4: {
        tiers: [0x4c3752, 0x62445c, 0x7c5460],
        rim: 0x2c2033,
        rock: 0x2c2236,
        accent: 0xff6f26,
        shrub: 0x633b4a,
        tex: { base: '#563e59', light: '#74536b', deep: '#3b2842', warm: '#855148', blade: '#312036', bladeLight: '#a6654f', clover: '#6b475d' },
      },
      5: {
        tiers: [0xb0b85c, 0xc9cd6a, 0xe3de7e],
        rim: 0x8a6948,
        rock: 0x7a6a58,
        accent: 0xf4b942,
        shrub: 0x7b9944,
        tex: { base: '#b9bf62', light: '#d7da7d', deep: '#8f9c49', warm: '#e0b85c', blade: '#6d7c38', bladeLight: '#ece592', clover: '#9fb053' },
      },
    };
    const pal = palettes[landId] || palettes[1];
    const gMap = biomeGroundMap(T, landId, pal.tex);
    const tierMats = pal.tiers.map(c => makeStd(T, gMap ? 0xffffff : c, { map: gMap, roughness: landId === 3 ? 0.55 : 0.88 }));
    if (gMap) {
      // 등고선 단차별 은은한 명도 차이로 위에서도 높낮이가 선명하게 읽히도록 조정
      tierMats[0].color.setHex(0xe4ece4);
      tierMats[1].color.setHex(0xf4f9f2);
      tierMats[2].color.setHex(0xffffff);
    }
    const rimMat = makeStd(T, pal.rim, { roughness: 0.92 });
    const rockMat = makeStd(T, pal.rock, { roughness: 0.82, flat: true });
    const accentMat = makeStd(T, pal.accent, {
      emissive: landId === 4 ? 0xff4c10 : landId === 1 ? 0x4db8a8 : 0x000000,
      emissiveIntensity: landId === 4 ? 0.55 : landId === 1 ? 0.18 : 0,
      roughness: 0.5,
    });
    const shrubMat = makeStd(T, pal.shrub, { roughness: 0.82 });

    // 부드럽게 둥근 등고선 단차(Contour Terrace)용 LatheGeometry
    const contourGeo = G.lathe(T, 'contour-terrace', [
      [0.0, 0.0],
      [1.06, 0.0],
      [1.02, 0.35],
      [0.92, 0.82],
      [0.78, 1.0],
      [0.0, 1.0],
    ], 20);

    const rand = mulberry32(landId * 7919 + 42);
    const keepClear = (x, z) => (
      Math.hypot(x - 17, z) < 3.6 ||          // 보스 아레나
      Math.hypot(x - 14, z + 11.35) < 4.4 ||  // 낚시 연못
      Math.hypot(x - 14, z + 8) < 2.6 ||      // 낚시 데크
      (x > 19.2 && Math.abs(z) < 2.4) ||      // 부두 진입로
      Math.hypot(x - 20.3, z + 5.6) < 2.2 ||  // 용암 전망대
      Math.hypot(x - 6.5, z + 2.0) < 3.4      // 서북쪽 랜드마크 존
    );

    // 1) 다단 등고선(Contour) 3D 언덕 4~5개 (각 언덕마다 3단 등고선 테라스 적층)
    const contourCenters = [
      { x: 9.2, z: 5.8, r: 2.35, h: 1.55 },
      { x: 18.8, z: 6.4, r: 2.1, h: 1.35 },
      { x: 8.6, z: -6.8, r: 2.2, h: 1.45 },
      { x: 19.2, z: -7.2, r: 1.95, h: 1.25 },
      { x: 13.4, z: 7.4, r: 2.0, h: 1.2 },
    ];
    for (let idx = 0; idx < contourCenters.length; idx++) {
      const c = contourCenters[idx];
      const cx = c.x + (rand() - 0.5) * 1.1;
      const cz = c.z + (rand() - 0.5) * 1.1;
      if (keepClear(cx, cz)) continue;
      const aspect = 0.8 + rand() * 0.35;
      const rot = rand() * Math.PI;
      for (let tier = 0; tier < 3; tier++) {
        const scaleR = c.r * (1 - tier * 0.25);
        const tierH = c.h * 0.34;
        const baseY = tier * (tierH * 0.86);
        const step = put(T, contourGeo, tierMats[tier], cx, baseY, cz, group);
        step.name = 'island-contour-terrace';
        step.scale.set(scaleR, tierH, scaleR * aspect);
        step.rotation.y = rot + tier * 0.22;
        // 등고선 경계 흙/바위 테두리
        const rim = put(T, G.torus(T, 0.98, 0.055, 6, 20), rimMat, cx, baseY + 0.04, cz, group);
        rim.rotation.x = Math.PI / 2;
        rim.scale.set(scaleR, scaleR * aspect, 1);
      }
    }

    // 2) 층상 바위 / 현무암 기둥 / 빙하 능선 + 입체 풀숲/수정 군락
    let placed = 0;
    for (let attempt = 0; attempt < 85 && placed < 18; attempt++) {
      const angle = rand() * Math.PI * 2;
      const dist = 4.4 + rand() * 6.2;
      const x = 14 + Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (keepClear(x, z)) continue;

      const roll = rand();
      if (roll < 0.55) {
        const h = 0.65 + rand() * 1.15;
        const w = 0.42 + rand() * 0.45;
        const rock = landId === 4
          ? put(T, G.cyl(T, w * 0.72, w, h, 6), rockMat, x, h * 0.45, z, group)
          : put(T, G.dodec(T, w, 1), rockMat, x, h * 0.36, z, group);
        rock.scale.set(1, h / (w * 1.45), 0.85 + rand() * 0.35);
        rock.rotation.set((rand() - 0.5) * 0.22, rand() * Math.PI, (rand() - 0.5) * 0.22);
        if (rand() > 0.42) {
          put(T, G.octa(T, 0.22, 0), accentMat, x, h * 0.86, z, group);
        }
      } else {
        const s = 0.32 + rand() * 0.26;
        const bush = put(T, G.sphere(T, s, 12, 9), shrubMat, x, s * 0.65, z, group);
        bush.scale.set(1.22, 0.84, 1.12);
        put(T, G.octa(T, s * 0.42, 0), accentMat, x + 0.14, s * 1.24, z, group);
      }
      placed++;
    }

    return { group };
  }

  // 3. 블렌더급 부드러운 유기적 스컬핑(Lathe/Smooth) 6종 일반 몬스터 + 넓은 자유 배회 모션
  function createDetailedMob(T, parent, kind, homeX = 10, homeZ = 0) {
    const group = new T.Group();
    group.name = `mob-${kind}`;
    group.position.set(homeX, 0, homeZ);
    parent.add(group);

    const body = new T.Group();
    group.add(body);

    const ink = makeStd(T, 0x1e1726, { roughness: 0.25 });
    const white = makeStd(T, 0xffffff, { roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.18 });
    const gold = makeStd(T, 0xffd954, { emissive: 0xffb324, emissiveIntensity: 0.85, roughness: 0.3, metalness: 0.25 });
    const blush = makeStd(T, 0xff98ad, { roughness: 0.75 });
    let animateParts = () => {};

    if (kind === 'wisp') {
      // 안개 솜뭉치 정령: LatheGeometry 물방울 정령 몸체 + 내부 발광 코어 + 룬 후광 + 유선형 꼬리 불꽃
      const shellMat = makeStd(T, 0xd9bcff, { emissive: 0x9b6eff, emissiveIntensity: 0.62, transparent: true, opacity: 0.9, roughness: 0.3 });
      const coreMat = makeStd(T, 0xb8fff9, { emissive: 0x62f2e8, emissiveIntensity: 0.95, roughness: 0.2 });
      const wispGeo = G.lathe(T, 'mob-wisp-drop', [
        [0.0, 0.0], [0.22, 0.06], [0.42, 0.24], [0.46, 0.48],
        [0.36, 0.74], [0.2, 0.98], [0.08, 1.18], [0.0, 1.3],
      ], 20);
      put(T, wispGeo, shellMat, 0, 0.24, 0, body);
      put(T, G.sphere(T, 0.24, 14, 10), coreMat, 0, 0.66, 0, body);
      const halo = put(T, G.torus(T, 0.52, 0.042, 10, 24), gold, 0, 1.46, 0, body);
      halo.rotation.x = Math.PI / 2;
      const tail1 = put(T, G.sphere(T, 0.17, 12, 9), coreMat, 0, 0.46, -0.44, body);
      const tail2 = put(T, G.sphere(T, 0.11, 10, 8), shellMat, 0, 0.36, -0.68, body);
      const tail3 = put(T, G.sphere(T, 0.07, 10, 8), coreMat, 0, 0.3, -0.86, body);
      for (const side of [-1, 1]) {
        put(T, G.sphere(T, 0.08, 12, 9), ink, side * 0.16, 0.74, 0.39, body);
        put(T, G.sphere(T, 0.032, 8, 6), white, side * 0.14, 0.77, 0.46, body);
        put(T, G.sphere(T, 0.062, 10, 8), blush, side * 0.27, 0.64, 0.34, body);
        const wispFin = put(T, G.sphere(T, 0.12, 10, 8), shellMat, side * 0.42, 0.62, -0.05, body);
        wispFin.scale.set(1.3, 0.5, 0.7);
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0.18 : 0.34 + Math.sin(sec * 3.1) * 0.22;
        halo.rotation.z = still ? 0 : sec * 1.45;
        tail1.position.x = still ? 0 : Math.sin(sec * 4.5) * 0.1;
        tail2.position.x = still ? 0 : Math.sin(sec * 4.5 - 0.8) * 0.16;
        tail3.position.x = still ? 0 : Math.sin(sec * 4.5 - 1.5) * 0.22;
      };
    } else if (kind === 'bat') {
      // 황금 등불 박쥐: 부드러운 타원 몸통 + 안쪽 귀 주름 + 2단 관절 박쥐 날개 + 작은 송곳니 + 흔들리는 황금 등불
      const fur = makeStd(T, 0x5c3c82, { roughness: 0.75 });
      const earInner = makeStd(T, 0xd882b8, { roughness: 0.7 });
      const wingMat = makeStd(T, 0x8e4eb8, { emissive: 0x4c1d75, emissiveIntensity: 0.3, roughness: 0.6, doubleSide: true });
      const batTorso = G.lathe(T, 'mob-bat-body', [
        [0.0, 0.0], [0.22, 0.08], [0.35, 0.28], [0.34, 0.52], [0.24, 0.7], [0.0, 0.78],
      ], 18);
      put(T, batTorso, fur, 0, 0.58, 0, body);
      const lantern = new T.Group();
      lantern.position.set(0, 0.48, 0.08);
      body.add(lantern);
      put(T, G.cyl(T, 0.02, 0.02, 0.18, 8), gold, 0, 0.04, 0, lantern);
      put(T, G.octa(T, 0.16, 1), gold, 0, -0.1, 0, lantern);
      const wings = [];
      for (const side of [-1, 1]) {
        const ear = put(T, G.cone(T, 0.13, 0.36, 10), fur, side * 0.2, 1.44, 0, body);
        ear.rotation.z = -side * 0.26;
        const inner = put(T, G.cone(T, 0.075, 0.24, 8), earInner, side * 0.19, 1.41, 0.05, body);
        inner.rotation.z = -side * 0.26;
        put(T, G.sphere(T, 0.072, 12, 9), gold, side * 0.13, 1.04, 0.3, body);
        put(T, G.sphere(T, 0.032, 8, 6), ink, side * 0.13, 1.04, 0.36, body);
        put(T, G.cone(T, 0.026, 0.09, 8), white, side * 0.08, 0.87, 0.33, body).rotation.x = Math.PI;
        const w = new T.Group();
        w.position.set(side * 0.28, 1.0, -0.02);
        body.add(w);
        put(T, G.cyl(T, 0.026, 0.036, 0.62, 8), fur, side * 0.3, 0.16, 0, w).rotation.z = -side * 1.22;
        const web1 = put(T, G.sphere(T, 0.26, 12, 8), wingMat, side * 0.28, 0.04, -0.02, w);
        web1.scale.set(1.25, 0.72, 0.14);
        const web2 = put(T, G.sphere(T, 0.22, 12, 8), wingMat, side * 0.56, 0.08, -0.04, w);
        web2.scale.set(1.1, 0.62, 0.12);
        wings.push({ w, side });
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0.16 : 0.36 + Math.sin(sec * 5.0) * 0.22;
        lantern.rotation.z = still ? 0 : Math.sin(sec * 3.8) * 0.18;
        for (const { w, side } of wings) {
          w.rotation.z = side * (still ? 0.15 : Math.sin(sec * 10.5) * 0.5);
        }
      };
    } else if (kind === 'sprout') {
      // 만드레이크 덩굴 새싹: LatheGeometry 통통한 순무/새싹 몸 + 쌍잎 왕관 + 다층 연꽃 봉오리 + 걷는 뿌리 발
      const leaf = makeStd(T, 0x4fb848, { roughness: 0.62 });
      const lightLeaf = makeStd(T, 0x9ce34f, { roughness: 0.58 });
      const bloom = makeStd(T, 0xff7aa2, { roughness: 0.5 });
      const rootMat = makeStd(T, 0x7c5334, { roughness: 0.85 });
      const bulbGeo = G.lathe(T, 'mob-sprout-bulb', [
        [0.0, 0.0], [0.24, 0.05], [0.42, 0.24], [0.44, 0.48], [0.32, 0.72], [0.1, 0.84], [0.0, 0.88],
      ], 18);
      put(T, bulbGeo, leaf, 0, 0.12, 0, body);
      put(T, G.cyl(T, 0.05, 0.075, 0.38, 10), leaf, 0, 1.05, 0, body);
      put(T, G.sphere(T, 0.15, 12, 9), bloom, 0, 1.28, 0, body).scale.set(1, 1.25, 1);
      const feet = [];
      for (const side of [-1, 1]) {
        const lf = put(T, G.sphere(T, 0.26, 12, 8), lightLeaf, side * 0.3, 1.14, 0, body);
        lf.scale.set(1.38, 0.32, 0.72);
        lf.rotation.z = side * 0.42;
        put(T, G.sphere(T, 0.068, 12, 9), ink, side * 0.16, 0.58, 0.38, body);
        put(T, G.sphere(T, 0.026, 8, 6), white, side * 0.14, 0.61, 0.44, body);
        put(T, G.sphere(T, 0.065, 10, 8), blush, side * 0.26, 0.47, 0.34, body);
        const ft = put(T, G.cyl(T, 0.075, 0.105, 0.24, 10), rootMat, side * 0.18, 0.12, 0.06, body);
        feet.push({ ft, side });
      }
      animateParts = (sec, still) => {
        const hop = still ? 0 : Math.abs(Math.sin(sec * 3.8));
        body.position.y = hop * 0.22;
        body.rotation.z = still ? 0 : Math.sin(sec * 3.8) * 0.1;
        for (const { ft, side } of feet) {
          ft.rotation.x = still ? 0 : Math.sin(sec * 7.6 + (side > 0 ? 0 : Math.PI)) * 0.4;
        }
      };
    } else if (kind === 'beetle') {
      // 황금 장수풍뎅이: 광택 LatheGeometry 등껍질 + 흉부 갑옷 + Y자 장수풍뎅이 뿔 + 움직이는 다리 6개
      const shell = makeStd(T, 0x8f4e22, { roughness: 0.24, metalness: 0.28 });
      const dark = makeStd(T, 0x3b2416, { roughness: 0.42, metalness: 0.15 });
      const domeGeo = G.lathe(T, 'mob-beetle-dome', [
        [0.0, 0.0], [0.46, 0.04], [0.5, 0.2], [0.42, 0.38], [0.22, 0.48], [0.0, 0.5],
      ], 20);
      const carapace = put(T, domeGeo, shell, 0, 0.24, -0.08, body);
      carapace.scale.set(1.04, 1.0, 1.28);
      put(T, G.sphere(T, 0.32, 14, 10), dark, 0, 0.42, 0.46, body).scale.set(1.05, 0.88, 0.95);
      // Y자 장수풍뎅이 뿔
      const horn = put(T, G.cyl(T, 0.055, 0.085, 0.56, 10), gold, 0, 0.72, 0.76, body);
      horn.rotation.x = 0.52;
      for (const side of [-1, 1]) {
        const fork = put(T, G.cone(T, 0.045, 0.2, 8), gold, side * 0.08, 0.98, 0.94, body);
        fork.rotation.set(0.45, 0, -side * 0.45);
      }
      const legs = [];
      for (const side of [-1, 1]) {
        put(T, G.sphere(T, 0.068, 10, 8), gold, side * 0.17, 0.48, 0.68, body);
        put(T, G.sphere(T, 0.03, 8, 6), ink, side * 0.18, 0.49, 0.74, body);
        for (let k = -1; k <= 1; k++) {
          const lg = put(T, G.cyl(T, 0.042, 0.052, 0.32, 8), dark, side * 0.48, 0.18, k * 0.28, body);
          lg.rotation.z = side * 0.48;
          legs.push({ lg, phase: (side > 0 ? 0 : Math.PI) + k * 1.1 });
        }
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0 : Math.abs(Math.sin(sec * 4.8)) * 0.06;
        body.rotation.z = still ? 0 : Math.sin(sec * 4.8) * 0.06;
        for (const { lg, phase } of legs) {
          lg.rotation.x = still ? 0 : Math.sin(sec * 10 + phase) * 0.35;
        }
      };
    } else if (kind === 'fox') {
      // 설원 빙하 여우: 유선형 몸통 + 뾰족 주둥이 + 서리 목도리 + 4발 트로팅 + LatheGeometry 복슬 꼬리
      const snow = makeStd(T, 0xf2fbff, { roughness: 0.65 });
      const iceTip = makeStd(T, 0x76ccf7, { emissive: 0x359ee3, emissiveIntensity: 0.28, roughness: 0.45 });
      put(T, G.sphere(T, 0.4, 14, 10), snow, 0, 0.48, 0, body).scale.set(0.88, 0.86, 1.34);
      put(T, G.sphere(T, 0.34, 14, 10), iceTip, 0, 0.66, 0.32, body).scale.set(1.08, 0.72, 0.9);
      put(T, G.sphere(T, 0.31, 14, 10), snow, 0, 0.86, 0.45, body);
      put(T, G.cone(T, 0.125, 0.3, 12), snow, 0, 0.8, 0.79, body).rotation.x = Math.PI / 2;
      put(T, G.sphere(T, 0.055, 10, 8), ink, 0, 0.81, 0.94, body);
      const tail = new T.Group();
      tail.position.set(0, 0.52, -0.48);
      body.add(tail);
      const tailGeo = G.lathe(T, 'mob-fox-tail', [
        [0.0, 0.0], [0.14, 0.1], [0.28, 0.34], [0.26, 0.62], [0.12, 0.86], [0.0, 0.98],
      ], 16);
      const tMesh = put(T, tailGeo, snow, 0, 0.06, -0.04, tail);
      tMesh.rotation.x = -1.18;
      put(T, G.cone(T, 0.16, 0.34, 10), iceTip, 0, 0.34, -0.78, tail).rotation.x = -1.18;
      const legs = [];
      for (const side of [-1, 1]) {
        put(T, G.cone(T, 0.12, 0.4, 10), iceTip, side * 0.2, 1.25, 0.38, body).rotation.z = -side * 0.22;
        put(T, G.sphere(T, 0.058, 10, 8), ink, side * 0.14, 0.9, 0.69, body);
        put(T, G.sphere(T, 0.022, 8, 6), white, side * 0.13, 0.92, 0.74, body);
        const fLeg = put(T, G.cyl(T, 0.075, 0.085, 0.34, 10), snow, side * 0.2, 0.17, 0.26, body);
        const bLeg = put(T, G.cyl(T, 0.075, 0.085, 0.34, 10), snow, side * 0.2, 0.17, -0.24, body);
        legs.push({ fLeg, bLeg, side });
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0 : Math.abs(Math.sin(sec * 3.8)) * 0.1;
        tail.rotation.y = still ? 0 : Math.sin(sec * 4.4) * 0.42;
        for (const { fLeg, bLeg, side } of legs) {
          const swing = still ? 0 : Math.sin(sec * 7.6 + (side > 0 ? 0 : Math.PI)) * 0.42;
          fLeg.rotation.x = swing;
          bLeg.rotation.x = -swing;
        }
      };
    } else {
      // 서리 부엉이 (owl): LatheGeometry 통통한 부엉이 몸 + 얼굴 원반 + 황금 눈 + 곡선 부리 + 부드러운 깃털 날개
      const feather = makeStd(T, 0x8ccaf2, { roughness: 0.62 });
      const belly = makeStd(T, 0xf2fbff, { roughness: 0.68 });
      const beak = makeStd(T, 0xffa834, { roughness: 0.4 });
      const owlGeo = G.lathe(T, 'mob-owl-body', [
        [0.0, 0.0], [0.26, 0.06], [0.42, 0.28], [0.44, 0.56], [0.38, 0.84], [0.24, 1.02], [0.0, 1.08],
      ], 20);
      put(T, owlGeo, feather, 0, 0.32, 0, body);
      put(T, G.sphere(T, 0.29, 14, 10), belly, 0, 0.78, 0.22, body);
      put(T, G.cone(T, 0.085, 0.2, 10), beak, 0, 0.96, 0.44, body).rotation.x = Math.PI / 2;
      const wings = [];
      for (const side of [-1, 1]) {
        put(T, G.cone(T, 0.095, 0.28, 8), feather, side * 0.22, 1.38, 0.04, body).rotation.z = -side * 0.32;
        put(T, G.sphere(T, 0.11, 12, 9), belly, side * 0.16, 1.04, 0.3, body).scale.set(1.1, 1.1, 0.5);
        put(T, G.sphere(T, 0.09, 12, 9), gold, side * 0.16, 1.04, 0.34, body);
        put(T, G.sphere(T, 0.046, 10, 8), ink, side * 0.16, 1.04, 0.41, body);
        put(T, G.sphere(T, 0.02, 8, 6), white, side * 0.14, 1.07, 0.44, body);
        const w = new T.Group();
        w.position.set(side * 0.36, 0.94, 0);
        body.add(w);
        const wMesh = put(T, G.sphere(T, 0.28, 12, 8), feather, side * 0.28, -0.02, -0.02, w);
        wMesh.scale.set(1.35, 0.55, 0.25);
        wMesh.rotation.z = side * 0.18;
        wings.push({ w, side });
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0.1 : 0.28 + Math.sin(sec * 3.8) * 0.2;
        for (const { w, side } of wings) {
          w.rotation.z = side * (still ? 0.15 : Math.sin(sec * 8.2) * 0.48);
        }
      };
    }

    // 다중 조화(multi-harmonic) 유기적 자유 배회 경로: 넓은 반경(2.5~3.5m)을 자연스럽게 돌아다니며 방향 전환
    const seed = (homeX * 1.37 + homeZ * 0.83) * 0.5;
    const isFlyer = ['wisp', 'bat', 'owl'].includes(kind);
    const rx = isFlyer ? 3.1 : 2.65;
    const rz = isFlyer ? 2.55 : 2.2;
    const speed = isFlyer ? 0.62 : 0.46;

    function update(now, still = false, baseX = homeX, baseZ = homeZ) {
      const sec = still ? 0 : now / 1000;
      if (still) {
        group.position.set(baseX, 0, baseZ);
        group.rotation.y = 0;
      } else {
        const t = sec * speed + seed;
        const ox = (Math.sin(t) * 0.72 + Math.cos(t * 0.47 + 1.1) * 0.28) * rx;
        const oz = (Math.sin(t * 1.41 + 0.6) * 0.68 + Math.cos(t * 0.63) * 0.32) * rz;
        const vx = (Math.cos(t) * 0.72 - Math.sin(t * 0.47 + 1.1) * 0.28 * 0.47) * rx;
        const vz = (Math.cos(t * 1.41 + 0.6) * 0.68 * 1.41 - Math.sin(t * 0.63) * 0.32 * 0.63) * rz;
        group.position.set(baseX + ox, 0, baseZ + oz);
        group.rotation.y = Math.atan2(vx, vz);
      }
      animateParts(sec, still);
    }

    return { group, body, update };
  }

  const api = { createMistShrineLandmark, createIslandRelief, createDetailedMob };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WorldRelief = api;
  root.createMistShrineLandmark = createMistShrineLandmark;
  root.createIslandRelief = createIslandRelief;
  root.createDetailedMob = createDetailedMob;
})(typeof globalThis !== 'undefined' ? globalThis : this);
