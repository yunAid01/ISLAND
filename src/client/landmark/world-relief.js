// WORLD-01: 안개섬 초대형 달빛 신전 랜드마크 + 전 원정 섬 3D 지형 높낮이(언덕·절벽·바위·풀숲) + 6종 일반 몬스터 3D 구체화 및 배회 모션.
(function (root) {
  'use strict';

  const geoCache = new Map();
  function shared(key, build) {
    if (!geoCache.has(key)) geoCache.set(key, build());
    return geoCache.get(key);
  }
  const G = {
    sphere: (T, r, w = 8, h = 6) => shared(`wr-sp:${r}:${w}:${h}`, () => new T.SphereGeometry(r, w, h)),
    cyl: (T, rt, rb, h, seg = 7) => shared(`wr-cy:${rt}:${rb}:${h}:${seg}`, () => new T.CylinderGeometry(rt, rb, h, seg)),
    cone: (T, r, h, seg = 5) => shared(`wr-co:${r}:${h}:${seg}`, () => new T.ConeGeometry(r, h, seg)),
    box: (T, w, h, d) => shared(`wr-bx:${w}:${h}:${d}`, () => new T.BoxGeometry(w, h, d)),
    dodec: (T, r, d = 0) => shared(`wr-do:${r}:${d}`, () => new T.DodecahedronGeometry(r, d)),
    octa: (T, r, d = 0) => shared(`wr-oc:${r}:${d}`, () => new T.OctahedronGeometry(r, d)),
    torus: (T, r, tube, rs = 6, ts = 18) => shared(`wr-to:${r}:${tube}:${rs}:${ts}`, () => new T.TorusGeometry(r, tube, rs, ts)),
  };

  function makeStd(T, color, opts = {}) {
    return new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.78,
      metalness: opts.metalness ?? 0.06,
      flatShading: opts.flat ?? true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      depthWrite: opts.depthWrite ?? true,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
    });
  }

  function put(T, geo, mat, x, y, z, into) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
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

  // 1. 안개섬 초대형 달빛 신전 & 고대 이끼 아치 랜드마크 (높이 ~11.8)
  function createMistShrineLandmark(T, parent, at = { x: 6.8, z: -2.8 }) {
    const group = new T.Group();
    group.name = 'landmark:mist-shrine';
    group.position.set(at.x, 0, at.z);
    parent.add(group);

    const stone = makeStd(T, 0x6e6a82);
    const darkStone = makeStd(T, 0x524e68);
    const moss = makeStd(T, 0x6ea179);
    const lanternGlow = makeStd(T, 0xffe494, { emissive: 0xffc24d, emissiveIntensity: 1.25, roughness: 0.3 });
    const moonGlow = makeStd(T, 0xc7f5ff, { emissive: 0x72e4ff, emissiveIntensity: 1.35, roughness: 0.2 });
    const runeMat = makeStd(T, 0xd8a8ff, { emissive: 0xb06eff, emissiveIntensity: 0.95, roughness: 0.3 });
    const mistMat = makeStd(T, 0xdfe6ff, { transparent: true, opacity: 0.22, depthWrite: false, roughness: 1 });

    // 3단 이끼 낀 계단식 돌 언덕 (높이 2.2)
    put(T, G.cyl(T, 3.8, 4.4, 0.75, 10), stone, 0, 0.38, 0, group);
    put(T, G.cyl(T, 3.1, 3.55, 0.75, 10), darkStone, 0, 1.12, 0, group);
    put(T, G.cyl(T, 2.5, 2.85, 0.7, 10), moss, 0, 1.82, 0, group);

    // 초대형 신전 석주 2기 + 상단 이중 아치 보 (높이 11.8)
    const pillars = [{ x: -1.85, z: 0 }, { x: 1.85, z: 0 }];
    for (const p of pillars) {
      put(T, G.cyl(T, 0.42, 0.54, 7.6, 8), stone, p.x, 5.6, p.z, group);
      put(T, G.cyl(T, 0.58, 0.62, 0.65, 8), darkStone, p.x, 2.25, p.z, group);
      put(T, G.cyl(T, 0.58, 0.46, 0.55, 8), darkStone, p.x, 9.45, p.z, group);
      // 석주에 감긴 이끼 덩어리
      put(T, G.dodec(T, 0.42, 0), moss, p.x + (p.x > 0 ? -0.22 : 0.22), 4.2, 0.22, group).scale.set(1, 1.8, 0.9);
      // 양옆 석등
      put(T, G.cyl(T, 0.16, 0.24, 1.4, 6), stone, p.x * 1.48, 0.7, 1.45, group);
      put(T, G.octa(T, 0.24, 0), lanternGlow, p.x * 1.48, 1.56, 1.45, group);
    }

    // 상단 곡선 대들보 & 중앙 첨탑
    put(T, G.box(T, 5.8, 0.58, 0.92), darkStone, 0, 9.85, 0, group);
    put(T, G.box(T, 4.9, 0.42, 0.72), stone, 0, 8.75, 0, group);
    for (const side of [-1, 1]) {
      const tip = put(T, G.box(T, 0.95, 0.44, 0.84), darkStone, side * 3.15, 10.12, 0, group);
      tip.rotation.z = side * 0.28;
    }
    put(T, G.cone(T, 0.62, 1.85, 6), stone, 0, 10.95, 0, group);
    put(T, G.octa(T, 0.34, 0), moonGlow, 0, 12.05, 0, group);

    // 아치 중앙에 공중 부양하는 거대 달빛 수정 구슬 + 회전 룬 고리
    const orb = new T.Group();
    orb.name = 'mist-moon-orb';
    orb.position.set(0, 5.85, 0);
    group.add(orb);
    put(T, G.octa(T, 0.72, 1), moonGlow, 0, 0, 0, orb);
    const ring1 = put(T, G.torus(T, 1.28, 0.065, 6, 20), runeMat, 0, 0, 0, orb);
    const ring2 = put(T, G.torus(T, 1.58, 0.045, 6, 20), lanternGlow, 0, 0, 0, orb);
    ring2.rotation.x = Math.PI / 2;

    // 바닥을 낮게 흐르는 신비로운 안개 리본 4겹
    const ribbons = [];
    for (let i = 0; i < 4; i++) {
      const rb = put(T, G.sphere(T, 1.65 + i * 0.28, 10, 6), mistMat, (i - 1.5) * 1.9, 0.28 + (i % 2) * 0.16, 2.2 + (i % 2) * 1.4, group);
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

  // 2. 전 원정 섬 3D 지형 높낮이(무작위 시드 기반 언덕·암석 절벽·지표 굴곡·테마 식생)
  function createIslandRelief(T, parent, landId) {
    const group = new T.Group();
    group.name = `island-relief-${landId}`;
    parent.add(group);

    const palettes = {
      1: { hill: 0x6f8b7a, rock: 0x5d5a72, accent: 0x9bd6b5, shrub: 0x456e62 },
      2: { hill: 0x5eb862, rock: 0x697362, accent: 0x9ce34f, shrub: 0x2a7d43 },
      3: { hill: 0xdff5ff, rock: 0x8ccff5, accent: 0xf7fcff, shrub: 0x6ab4e3 },
      4: { hill: 0x4d3a54, rock: 0x2c2236, accent: 0xff6f26, shrub: 0x633b4a },
    };
    const pal = palettes[landId] || palettes[1];
    const hillMat = makeStd(T, pal.hill, { roughness: 0.9 });
    const rockMat = makeStd(T, pal.rock, { roughness: 0.85 });
    const accentMat = makeStd(T, pal.accent, {
      emissive: landId === 4 ? 0xff4c10 : landId === 1 ? 0x4db8a8 : 0x000000,
      emissiveIntensity: landId === 4 ? 0.55 : landId === 1 ? 0.18 : 0,
      roughness: 0.7,
    });
    const shrubMat = makeStd(T, pal.shrub, { roughness: 0.82 });

    const rand = mulberry32(landId * 7919 + 42);
    const keepClear = (x, z) => (
      Math.hypot(x - 17, z) < 3.6 ||          // 보스 아레나
      Math.hypot(x - 14, z + 11.35) < 4.4 ||  // 낚시 연못
      Math.hypot(x - 14, z + 8) < 2.6 ||      // 낚시 데크
      (x > 19.2 && Math.abs(z) < 2.4) ||      // 부두 진입로
      Math.hypot(x - 20.3, z + 5.6) < 2.2 ||  // 용암 전망대
      Math.hypot(x - 6.5, z + 2.0) < 3.4      // 서북쪽 랜드마크 존
    );

    // 3D 완만한 지형 언덕 마운드 8개 + 계단식 바위 노두 10개 + 덤불/결정 클러스터
    let placed = 0;
    for (let attempt = 0; attempt < 90 && placed < 22; attempt++) {
      const angle = rand() * Math.PI * 2;
      const dist = 4.2 + rand() * 6.4;
      const x = 14 + Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (keepClear(x, z)) continue;

      const roll = rand();
      if (roll < 0.36) {
        // 완만한 3D 언덕 둔덕 (높이 0.45~1.35)
        const r = 1.15 + rand() * 1.15;
        const h = 0.45 + rand() * 0.9;
        const mound = put(T, G.dodec(T, 1, 1), hillMat, x, h * 0.25, z, group);
        mound.scale.set(r, h, r * (0.8 + rand() * 0.4));
        mound.rotation.y = rand() * Math.PI;
      } else if (roll < 0.72) {
        // 3D 층상 바위 / 현무암 기둥 / 빙하 능선 (높이 0.6~1.8)
        const h = 0.65 + rand() * 1.15;
        const w = 0.42 + rand() * 0.48;
        const rock = landId === 4
          ? put(T, G.cyl(T, w * 0.75, w, h, 6), rockMat, x, h * 0.45, z, group)
          : put(T, G.dodec(T, w, 0), rockMat, x, h * 0.38, z, group);
        rock.scale.set(1, h / (w * 1.4), 0.85 + rand() * 0.4);
        rock.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI, (rand() - 0.5) * 0.25);
        if (rand() > 0.45) {
          put(T, G.octa(T, 0.22, 0), accentMat, x, h * 0.88, z, group);
        }
      } else {
        // 입체 풀숲/수정 군락
        const s = 0.32 + rand() * 0.28;
        const bush = put(T, G.dodec(T, s, 0), shrubMat, x, s * 0.65, z, group);
        bush.scale.set(1.2, 0.85, 1.1);
        put(T, G.octa(T, s * 0.42, 0), accentMat, x + 0.14, s * 1.25, z, group);
      }
      placed++;
    }

    return { group };
  }

  // 3. 6종 일반 몬스터 3D 구체화 + 자유롭게 돌아다니는 배회 모션
  function createDetailedMob(T, parent, kind, homeX = 10, homeZ = 0) {
    const group = new T.Group();
    group.name = `mob-${kind}`;
    group.position.set(homeX, 0, homeZ);
    parent.add(group);

    const body = new T.Group();
    group.add(body);

    const ink = makeStd(T, 0x241928);
    const white = makeStd(T, 0xffffff);
    const gold = makeStd(T, 0xffd954, { emissive: 0xffb324, emissiveIntensity: 0.9 });
    const blush = makeStd(T, 0xff98ad);
    let animateParts = () => {};

    if (kind === 'wisp') {
      // 안개 솜뭉치: 반투명 발광 영혼 불꽃 + 등불 후광 + 꼬리 연기
      const coreMat = makeStd(T, 0xd8b8ff, { emissive: 0xa474ff, emissiveIntensity: 0.75, transparent: true, opacity: 0.92 });
      const puffMat = makeStd(T, 0x9ef0eb, { emissive: 0x5be0d6, emissiveIntensity: 0.6, transparent: true, opacity: 0.75 });
      put(T, G.sphere(T, 0.42, 10, 8), coreMat, 0, 0.72, 0, body).scale.set(1, 1.12, 0.95);
      put(T, G.cone(T, 0.28, 0.48, 6), coreMat, 0, 1.25, -0.05, body);
      const halo = put(T, G.torus(T, 0.48, 0.04, 6, 16), gold, 0, 1.38, 0, body);
      halo.rotation.x = Math.PI / 2;
      const tail1 = put(T, G.sphere(T, 0.18, 7, 5), puffMat, 0, 0.48, -0.42, body);
      const tail2 = put(T, G.sphere(T, 0.12, 6, 5), puffMat, 0, 0.36, -0.66, body);
      for (const side of [-1, 1]) {
        put(T, G.sphere(T, 0.075, 6, 5), ink, side * 0.16, 0.78, 0.36, body);
        put(T, G.sphere(T, 0.03, 5, 4), white, side * 0.14, 0.81, 0.42, body);
        put(T, G.sphere(T, 0.06, 5, 4), blush, side * 0.26, 0.68, 0.32, body);
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0.15 : 0.32 + Math.sin(sec * 3.2) * 0.22;
        halo.rotation.z = still ? 0 : sec * 1.4;
        tail1.position.x = still ? 0 : Math.sin(sec * 4.5) * 0.1;
        tail2.position.x = still ? 0 : Math.sin(sec * 4.5 - 0.8) * 0.16;
      };
    } else if (kind === 'bat') {
      // 등불 박쥐: 뾰족 귀 + 관절 박쥐 날개 + 작은 송곳니 + 매달린 황금 등불
      const fur = makeStd(T, 0x5c3c82);
      const wingMat = makeStd(T, 0x8e4eb8, { emissive: 0x4c1d75, emissiveIntensity: 0.35, doubleSide: true });
      put(T, G.sphere(T, 0.34, 9, 7), fur, 0, 0.92, 0, body);
      const lantern = put(T, G.octa(T, 0.15, 0), gold, 0, 0.46, 0.08, body);
      const wings = [];
      for (const side of [-1, 1]) {
        put(T, G.cone(T, 0.11, 0.32, 4), fur, side * 0.19, 1.32, 0, body).rotation.z = -side * 0.24;
        put(T, G.sphere(T, 0.065, 6, 5), gold, side * 0.13, 0.96, 0.31, body);
        put(T, G.cone(T, 0.03, 0.09, 4), white, side * 0.08, 0.8, 0.33, body).rotation.x = Math.PI;
        const w = new T.Group();
        w.position.set(side * 0.28, 0.96, -0.02);
        body.add(w);
        put(T, G.box(T, 0.56, 0.34, 0.04), wingMat, side * 0.3, 0.04, 0, w).rotation.z = side * 0.15;
        put(T, G.cyl(T, 0.028, 0.035, 0.58, 5), fur, side * 0.28, 0.18, 0, w).rotation.z = -side * 1.25;
        wings.push({ w, side });
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0.15 : 0.35 + Math.sin(sec * 5.2) * 0.22;
        lantern.rotation.y = still ? 0 : sec * 2.2;
        for (const { w, side } of wings) {
          w.rotation.z = side * (still ? 0.15 : Math.sin(sec * 11.0) * 0.52);
        }
      };
    } else if (kind === 'sprout') {
      // 덩굴 새싹: 통통한 만드레이크 새싹 몸 + 쌍잎 왕관 + 꽃봉오리 + 뿌리 발
      const leaf = makeStd(T, 0x4fb848);
      const lightLeaf = makeStd(T, 0x9ce34f);
      const bloom = makeStd(T, 0xff7aa2);
      put(T, G.sphere(T, 0.42, 9, 7), leaf, 0, 0.48, 0, body).scale.set(1.02, 0.95, 0.98);
      put(T, G.cyl(T, 0.05, 0.07, 0.42, 6), leaf, 0, 1.02, 0, body);
      put(T, G.octa(T, 0.16, 0), bloom, 0, 1.26, 0, body);
      for (const side of [-1, 1]) {
        const lf = put(T, G.sphere(T, 0.24, 7, 5), lightLeaf, side * 0.28, 1.12, 0, body);
        lf.scale.set(1.3, 0.38, 0.75);
        lf.rotation.z = side * 0.45;
        put(T, G.sphere(T, 0.065, 6, 5), ink, side * 0.15, 0.54, 0.37, body);
        put(T, G.sphere(T, 0.06, 5, 4), blush, side * 0.24, 0.44, 0.34, body);
        put(T, G.cyl(T, 0.07, 0.1, 0.22, 5), makeStd(T, 0x7c5334), side * 0.18, 0.11, 0.08, body);
      }
      animateParts = (sec, still) => {
        const hop = still ? 0 : Math.abs(Math.sin(sec * 3.8));
        body.position.y = hop * 0.24;
        body.rotation.z = still ? 0 : Math.sin(sec * 3.8) * 0.12;
      };
    } else if (kind === 'beetle') {
      // 도토리 딱정벌레: 광택 갈색 갑옷 등껍질 + 휘어진 황금 장수풍뎅이 뿔 + 다리 6개
      const shell = makeStd(T, 0x8c5228, { roughness: 0.35, metalness: 0.18 });
      const dark = makeStd(T, 0x3b2416);
      put(T, G.sphere(T, 0.48, 10, 7), shell, 0, 0.46, -0.06, body).scale.set(1.05, 0.78, 1.25);
      put(T, G.sphere(T, 0.3, 8, 6), dark, 0, 0.44, 0.46, body);
      const horn = put(T, G.cone(T, 0.09, 0.54, 5), gold, 0, 0.72, 0.74, body);
      horn.rotation.x = 0.52;
      for (const side of [-1, 1]) {
        put(T, G.sphere(T, 0.06, 6, 5), gold, side * 0.16, 0.48, 0.68, body);
        for (let k = -1; k <= 1; k++) {
          put(T, G.cyl(T, 0.04, 0.05, 0.28, 5), dark, side * 0.48, 0.16, k * 0.28, body).rotation.z = side * 0.45;
        }
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0 : Math.abs(Math.sin(sec * 4.4)) * 0.07;
        body.rotation.z = still ? 0 : Math.sin(sec * 4.4) * 0.08;
      };
    } else if (kind === 'fox') {
      // 빙하 여우: 설백 몸 + 하늘빛 뾰족 귀 + 서리 목도리 + 큰 복슬 꼬리
      const snow = makeStd(T, 0xf2fbff);
      const iceTip = makeStd(T, 0x76ccf7, { emissive: 0x359ee3, emissiveIntensity: 0.3 });
      put(T, G.sphere(T, 0.4, 9, 7), snow, 0, 0.48, 0, body).scale.set(0.88, 0.86, 1.32);
      put(T, G.dodec(T, 0.34, 0), iceTip, 0, 0.68, 0.32, body).scale.set(1.1, 0.72, 0.9);
      put(T, G.sphere(T, 0.3, 9, 7), snow, 0, 0.86, 0.44, body);
      put(T, G.cone(T, 0.12, 0.28, 6), snow, 0, 0.8, 0.78, body).rotation.x = Math.PI / 2;
      put(T, G.sphere(T, 0.055, 6, 5), ink, 0, 0.81, 0.92, body);
      const tail = new T.Group();
      tail.position.set(0, 0.52, -0.48);
      body.add(tail);
      put(T, G.sphere(T, 0.26, 8, 6), snow, 0, 0.16, -0.28, tail).scale.set(0.85, 0.95, 1.5);
      put(T, G.cone(T, 0.18, 0.34, 6), iceTip, 0, 0.28, -0.62, tail).rotation.x = -1.25;
      for (const side of [-1, 1]) {
        put(T, G.cone(T, 0.11, 0.38, 5), iceTip, side * 0.2, 1.24, 0.38, body).rotation.z = -side * 0.22;
        put(T, G.sphere(T, 0.055, 6, 5), ink, side * 0.14, 0.9, 0.68, body);
        put(T, G.cyl(T, 0.08, 0.09, 0.32, 6), snow, side * 0.2, 0.16, 0.26, body);
        put(T, G.cyl(T, 0.08, 0.09, 0.32, 6), snow, side * 0.2, 0.16, -0.24, body);
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0 : Math.abs(Math.sin(sec * 3.6)) * 0.12;
        tail.rotation.y = still ? 0 : Math.sin(sec * 4.2) * 0.38;
      };
    } else {
      // 얼음 부엉이 (owl): 푸른 서리 깃털 + 황금 눈 + 부리 + 펄럭이는 얼음 날개
      const feather = makeStd(T, 0x8ccaf2);
      const belly = makeStd(T, 0xf2fbff);
      const beak = makeStd(T, 0xffa834);
      put(T, G.sphere(T, 0.4, 9, 7), feather, 0, 0.85, 0, body).scale.set(0.95, 1.15, 0.92);
      put(T, G.sphere(T, 0.28, 8, 6), belly, 0, 0.78, 0.2, body);
      put(T, G.cone(T, 0.08, 0.18, 5), beak, 0, 0.95, 0.42, body).rotation.x = Math.PI / 2;
      const wings = [];
      for (const side of [-1, 1]) {
        put(T, G.cone(T, 0.09, 0.26, 4), feather, side * 0.22, 1.32, 0.04, body).rotation.z = -side * 0.3;
        put(T, G.sphere(T, 0.095, 6, 5), gold, side * 0.16, 1.04, 0.32, body);
        put(T, G.sphere(T, 0.048, 5, 4), ink, side * 0.16, 1.04, 0.39, body);
        const w = new T.Group();
        w.position.set(side * 0.36, 0.94, 0);
        body.add(w);
        put(T, G.box(T, 0.54, 0.28, 0.08), feather, side * 0.28, -0.02, 0, w).rotation.z = side * 0.18;
        wings.push({ w, side });
      }
      animateParts = (sec, still) => {
        body.position.y = still ? 0.1 : 0.26 + Math.sin(sec * 3.8) * 0.2;
        for (const { w, side } of wings) {
          w.rotation.z = side * (still ? 0.15 : Math.sin(sec * 8.2) * 0.48);
        }
      };
    }

    // 홈 좌표 주변을 부드럽게 8자/타원으로 배회하는 패트롤 모션
    const seed = (homeX * 1.3 + homeZ * 0.7) * 0.5;
    const rx = 1.15;
    const rz = 0.95;
    const speed = ['wisp', 'bat', 'owl'].includes(kind) ? 0.85 : 0.58;

    function update(now, still = false, baseX = homeX, baseZ = homeZ) {
      const sec = still ? 0 : now / 1000;
      if (still) {
        group.position.set(baseX, 0, baseZ);
        group.rotation.y = 0;
      } else {
        const t = sec * speed + seed;
        const ox = Math.sin(t) * rx;
        const oz = Math.sin(t * 2) * rz * 0.55;
        const vx = Math.cos(t) * rx;
        const vz = Math.cos(t * 2) * rz * 1.1;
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
