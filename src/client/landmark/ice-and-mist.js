// ICE-03 & MIST-01: 얼음섬 초대형 빙하 궁전·오로라·극지 야생동물·서리 보스 + 안개섬 다채로운 꽃·야광버섯·찹쌀떡 다람쥐 + 4개 원정 섬 보스 아레나 리뉴얼.
(function (root) {
  'use strict';

  const auroraVertex = `
    uniform float uSeconds;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 p = position;
      p.z += sin(p.x * 0.45 + uSeconds * 0.9) * 0.75 + cos(p.x * 0.85 - uSeconds * 0.65) * 0.35;
      p.y += sin(p.x * 0.32 + uSeconds * 0.7) * 0.35;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const auroraFragment = `
    uniform float uSeconds;
    varying vec2 vUv;
    void main() {
      float curtain = 0.5 + 0.5 * sin(vUv.x * 14.0 + uSeconds * 1.15 + sin(vUv.y * 5.0) * 1.2);
      float streak = 0.5 + 0.5 * cos(vUv.x * 23.0 - uSeconds * 0.8);
      float vFade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
      float hFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
      vec3 emerald = vec3(0.24, 0.96, 0.76);
      vec3 cyan = vec3(0.32, 0.82, 1.0);
      vec3 violet = vec3(0.66, 0.44, 1.0);
      vec3 col = mix(emerald, cyan, smoothstep(0.2, 0.75, vUv.y));
      col = mix(col, violet, smoothstep(0.6, 0.95, vUv.y) * 0.78);
      float alpha = vFade * hFade * (0.28 + 0.48 * curtain * (0.55 + 0.45 * streak));
      gl_FragColor = vec4(col, alpha);
      #include <colorspace_fragment>
    }
  `;

  function makeStd(T, color, opts = {}) {
    return new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.52,
      metalness: opts.metalness ?? 0.08,
      flatShading: opts.flat ?? true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      depthWrite: opts.depthWrite ?? true,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
    });
  }

  const geoCache = new Map();
  function sharedGeo(key, build) {
    if (!geoCache.has(key)) geoCache.set(key, build());
    return geoCache.get(key);
  }
  const G = {
    sphere: (T, r, w = 8, h = 6, ...rest) => sharedGeo(`sp:${r}:${w}:${h}:${rest.join(',')}`, () => new T.SphereGeometry(r, w, h, ...rest)),
    cyl: (T, rt, rb, h, seg = 6) => sharedGeo(`cy:${rt}:${rb}:${h}:${seg}`, () => new T.CylinderGeometry(rt, rb, h, seg)),
    cone: (T, r, h, seg = 5) => sharedGeo(`co:${r}:${h}:${seg}`, () => new T.ConeGeometry(r, h, seg)),
    box: (T, w, h, d) => sharedGeo(`bx:${w}:${h}:${d}`, () => new T.BoxGeometry(w, h, d)),
    octa: (T, r, d = 0) => sharedGeo(`oc:${r}:${d}`, () => new T.OctahedronGeometry(r, d)),
    dodec: (T, r, d = 0) => sharedGeo(`do:${r}:${d}`, () => new T.DodecahedronGeometry(r, d)),
    ring: (T, ri, ro, seg = 24) => sharedGeo(`rg:${ri}:${ro}:${seg}`, () => new T.RingGeometry(ri, ro, seg)),
  };

  function put(T, geo, mat, x, y, z, into) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    into.add(m);
    return m;
  }

  // 1. 얼음섬 초대형 빙하 궁전 + GLSL 오로라 + 펭귄·북극곰·눈토끼·눈송이
  function createIcePalace(T, parent, at = { x: 6.4, z: -13.6 }) {
    const group = new T.Group();
    group.name = 'landmark:ice-palace';
    group.position.set(at.x, 0, at.z);
    parent.add(group);

    const glacier = makeStd(T, 0xa8e0ff, { roughness: 0.35 });
    const crystal = makeStd(T, 0xcff2ff, { emissive: 0x4db8f0, emissiveIntensity: 0.28, transparent: true, opacity: 0.9, roughness: 0.22 });
    const deepIce = makeStd(T, 0x62b4e8, { emissive: 0x267ec4, emissiveIntensity: 0.24, roughness: 0.3 });
    const glowWin = makeStd(T, 0x9ef6ff, { emissive: 0x5be8ff, emissiveIntensity: 1.25, roughness: 0.2 });
    const snowMat = makeStd(T, 0xf6fcff, { roughness: 0.82 });

    // 거대 빙하 기반 암반
    put(T, G.cyl(T, 4.6, 6.2, 2.2, 8), glacier, 0, 0.3, 0, group);
    put(T, G.cyl(T, 3.6, 4.7, 1.4, 8), snowMat, 0, 1.7, 0, group);

    // 중앙 초대형 얼음 대성당 첨탑 (높이 ~12.8)
    put(T, G.cyl(T, 1.55, 2.15, 6.4, 6), crystal, 0, 5.2, 0, group);
    put(T, G.cone(T, 1.68, 4.4, 6), deepIce, 0, 10.6, 0, group);
    const crownGem = put(T, G.octa(T, 0.62, 0), glowWin, 0, 12.85, 0, group);
    crownGem.scale.set(0.8, 1.5, 0.8);
    // 궁전 중앙 빛나는 창문 아치
    put(T, G.cyl(T, 0.55, 0.55, 2.2, 8), glowWin, 0, 4.3, 1.72, group);

    // 사방 4개의 보조 빙정 탑
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2) + Math.PI / 4;
      const r = 2.95;
      const h = 4.6 + (k % 2) * 1.1;
      const tx = Math.cos(a) * r;
      const tz = Math.sin(a) * r;
      put(T, G.cyl(T, 0.68, 0.92, h, 6), k % 2 ? crystal : deepIce, tx, 1.8 + h / 2, tz, group);
      put(T, G.cone(T, 0.76, 2.4, 6), crystal, tx, 1.8 + h + 1.2, tz, group);
      put(T, G.octa(T, 0.26, 0), glowWin, tx, 1.8 + h + 2.55, tz, group);
    }

    // 궁전 하늘 위 일렁이는 GLSL 오로라 커튼
    const auroraMat = new T.ShaderMaterial({
      uniforms: { uSeconds: { value: 0 } },
      vertexShader: auroraVertex,
      fragmentShader: auroraFragment,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    });
    const aurora = put(T, new T.PlaneGeometry(16.5, 4.4, 28, 6), auroraMat, 1.6, 12.6, -1.2, group);
    aurora.name = 'ice-aurora';
    aurora.rotation.y = 0.18;

    // 얼음섬 전역의 극지 야생동물 (그룹 로컬 좌표는 island 기준 오프셋으로 배치)
    const wildlife = new T.Group();
    wildlife.name = 'ice-wildlife';
    wildlife.position.set(-at.x, 0, -at.z);
    group.add(wildlife);

    const movers = [];
    const ink = makeStd(T, 0x202736);
    const white = makeStd(T, 0xf8fcff);
    const beak = makeStd(T, 0xff9829);
    const gold = makeStd(T, 0xffcf54);

    // 황제 펭귄 무리 4마리
    for (const [px, pz, scale, ph] of [
      [10.8, 2.4, 1.0, 0], [11.8, 3.0, 0.88, 1.3], [12.3, 1.8, 0.94, 2.6], [10.0, 3.2, 0.72, 3.9],
    ]) {
      const p = new T.Group();
      p.name = 'ice-penguin';
      p.position.set(px, 0, pz);
      p.scale.setScalar(scale);
      wildlife.add(p);
      put(T, G.sphere(T, 0.28, 8, 6), ink, 0, 0.36, 0, p).scale.set(0.95, 1.32, 0.88);
      put(T, G.sphere(T, 0.22, 8, 6), white, 0, 0.34, 0.11, p).scale.set(0.9, 1.2, 0.7);
      put(T, G.sphere(T, 0.19, 8, 6), ink, 0, 0.72, 0.02, p);
      put(T, G.cone(T, 0.06, 0.18, 5), beak, 0, 0.7, 0.24, p).rotation.x = Math.PI / 2;
      for (const side of [-1, 1]) {
        put(T, G.sphere(T, 0.065, 6, 5), gold, side * 0.15, 0.67, 0.08, p);
        put(T, G.box(T, 0.08, 0.3, 0.14), ink, side * 0.28, 0.42, 0, p).rotation.z = side * 0.22;
        put(T, G.box(T, 0.11, 0.05, 0.18), beak, side * 0.12, 0.03, 0.08, p);
      }
      movers.push((sec, still) => {
        p.rotation.z = still ? 0 : Math.sin(sec * 3.4 + ph) * 0.14;
        p.rotation.y = ph * 0.4 + (still ? 0 : Math.sin(sec * 0.9 + ph) * 0.32);
        p.position.y = still ? 0 : Math.abs(Math.sin(sec * 3.4 + ph)) * 0.06;
      });
    }

    // 북극곰 가족 2마리 (엄마 + 아기)
    for (const [bx, bz, scale, ph] of [[11.2, -3.5, 1.0, 0], [12.3, -2.9, 0.56, 1.5]]) {
      const bear = new T.Group();
      bear.name = 'ice-polar-bear';
      bear.position.set(bx, 0, bz);
      bear.rotation.y = 0.55;
      bear.scale.setScalar(scale);
      wildlife.add(bear);
      const bBody = put(T, G.sphere(T, 0.56, 10, 8), white, 0, 0.52, 0, bear);
      bBody.scale.set(0.92, 0.88, 1.38);
      const bHead = put(T, G.sphere(T, 0.36, 9, 7), white, 0, 0.86, 0.68, bear);
      put(T, G.box(T, 0.24, 0.18, 0.26), white, 0, 0.79, 0.98, bear);
      put(T, G.sphere(T, 0.065, 6, 5), ink, 0, 0.82, 1.11, bear);
      for (const side of [-1, 1]) {
        put(T, G.sphere(T, 0.1, 6, 5), white, side * 0.24, 1.14, 0.58, bear);
        put(T, G.sphere(T, 0.045, 6, 5), ink, side * 0.16, 0.92, 0.96, bear);
        put(T, G.cyl(T, 0.13, 0.15, 0.36, 6), white, side * 0.3, 0.18, 0.4, bear);
        put(T, G.cyl(T, 0.13, 0.15, 0.36, 6), white, side * 0.3, 0.18, -0.4, bear);
      }
      movers.push((sec, still) => {
        bBody.scale.y = 0.88 + (still ? 0 : Math.sin(sec * 1.9 + ph) * 0.045);
        bHead.rotation.y = still ? 0 : Math.sin(sec * 1.1 + ph) * 0.2;
      });
    }

    // 눈토끼 2마리
    for (const [hx, hz, ph] of [[15.2, 4.6, 0.4], [13.9, -5.6, 2.5]]) {
      const hare = new T.Group();
      hare.name = 'ice-hare';
      hare.position.set(hx, 0, hz);
      wildlife.add(hare);
      put(T, G.sphere(T, 0.2, 8, 6), white, 0, 0.18, 0, hare).scale.set(0.95, 0.9, 1.15);
      put(T, G.sphere(T, 0.14, 8, 6), white, 0, 0.36, 0.12, hare);
      for (const side of [-1, 1]) {
        put(T, G.cone(T, 0.04, 0.24, 5), white, side * 0.06, 0.55, 0.08, hare);
        put(T, G.sphere(T, 0.025, 5, 4), ink, side * 0.07, 0.38, 0.24, hare);
      }
      movers.push((sec, still) => {
        const cyc = (sec * 0.65 + ph) % 1;
        hare.position.y = !still && cyc < 0.28 ? Math.sin((cyc / 0.28) * Math.PI) * 0.32 : 0;
        hare.rotation.y = ph + (still ? 0 : Math.sin(sec * 0.8 + ph) * 0.4);
      });
    }

    // 반짝이는 눈송이(다이아몬드 더스트) 16개
    const flakes = [];
    const flakeMat = makeStd(T, 0xffffff, { emissive: 0xaef2ff, emissiveIntensity: 0.95 });
    for (let i = 0; i < 16; i++) {
      const fl = put(T, G.octa(T, 0.065, 0), flakeMat, 0, 4, 0, wildlife);
      fl.name = 'ice-snow';
      flakes.push({ mesh: fl, x: 8 + (i * 3.7) % 13, z: -7 + (i * 4.3) % 14, seed: i * 0.19 });
    }

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      auroraMat.uniforms.uSeconds.value = sec;
      crownGem.rotation.y = still ? 0 : sec * 0.7;
      for (const step of movers) step(sec, still);
      for (const f of flakes) {
        const p = (sec * 0.18 + f.seed) % 1;
        f.mesh.position.set(f.x + Math.sin(sec * 1.2 + f.seed * 8) * 0.45, 6.2 * (1 - p) + 0.2, f.z);
        f.mesh.rotation.y = sec * 2.2;
      }
    }

    return { group, update };
  }

  // 2. 얼음섬 보스: 빙하 결정 서리 수호수 (Frost Yeti / Crystal Guardian)
  function createIceBoss(T, root) {
    root.name = 'ice-crystal-boss';
    const body = new T.Group();
    root.add(body);

    const snow = makeStd(T, 0xedf9ff, { roughness: 0.55 });
    const frost = makeStd(T, 0x7bcbf5, { emissive: 0x268ad6, emissiveIntensity: 0.3, roughness: 0.28 });
    const coreMat = makeStd(T, 0x7ef2ff, { emissive: 0x3edbff, emissiveIntensity: 1.35, roughness: 0.2 });
    const eyeMat = makeStd(T, 0x29e3ff, { emissive: 0x1ac8ff, emissiveIntensity: 1.4 });

    const torso = put(T, G.dodec(T, 0.92, 1), snow, 0, 1.15, 0, body);
    torso.scale.set(1.12, 1.05, 0.92);
    const core = put(T, G.octa(T, 0.42, 0), coreMat, 0, 1.18, 0.78, body);
    core.name = 'ice-boss-core';
    core.scale.set(0.95, 1.35, 0.5);

    // 머리 + 3개의 빙정 뿔 왕관
    put(T, G.dodec(T, 0.56, 1), snow, 0, 2.08, 0.14, body);
    for (const [hx, hy, hz, h, rz] of [[-0.36, 2.66, 0.06, 0.74, 0.34], [0, 2.82, 0.08, 0.92, 0], [0.36, 2.66, 0.06, 0.74, -0.34]]) {
      const horn = put(T, G.cone(T, 0.14, h, 5), frost, hx, hy, hz, body);
      horn.name = 'ice-boss-horn';
      horn.rotation.z = rz;
    }
    for (const side of [-1, 1]) {
      put(T, G.sphere(T, 0.1, 7, 5), eyeMat, side * 0.22, 2.12, 0.62, body);
      put(T, G.cyl(T, 0.24, 0.28, 0.65, 6), frost, side * 0.52, 0.32, 0.08, body);
    }

    // 좌우 빙정 팔
    const arms = [];
    for (const side of [-1, 1]) {
      const arm = new T.Group();
      arm.name = 'ice-boss-arm';
      arm.position.set(side * 1.08, 1.48, 0.05);
      body.add(arm);
      put(T, G.cyl(T, 0.22, 0.26, 0.95, 6), snow, 0, -0.42, 0, arm);
      put(T, G.octa(T, 0.32, 0), frost, 0, -0.94, 0.08, arm);
      arms.push({ arm, side });
    }

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      body.position.y = still ? 0 : Math.sin(sec * 2.2) * 0.14;
      core.rotation.y = still ? 0 : sec * 1.4;
      for (const { arm, side } of arms) {
        arm.rotation.x = still ? 0 : Math.sin(sec * 2.6 + side) * 0.32;
        arm.rotation.z = side * (0.14 + (still ? 0 : Math.cos(sec * 2.2) * 0.08));
      }
    }

    return { root, body, core, arms, update };
  }

  // 3. 안개섬 다채로운 꽃·야광버섯·등불 + 말랑 통통 찹쌀떡 다람쥐 4마리
  function createMistSquirrelGrove(T, parent) {
    const group = new T.Group();
    group.name = 'mist-squirrel-grove';
    parent.add(group);

    const movers = [];

    // 찹쌀떡 다람쥐 4마리 (통통한 한 덩어리 몸, 하얀 볼, 분홍 볼터치, 크게 말린 꼬리)
    const sqCoats = [0xd9985c, 0xc78149, 0xe8b47c, 0xb8764a];
    const cheekMat = makeStd(T, 0xfff8f0, { roughness: 0.78 });
    const blushMat = makeStd(T, 0xff9eb2, { roughness: 0.75 });
    const inkMat = makeStd(T, 0x2b1e28);
    const acornMat = makeStd(T, 0x8b522b);

    const sqSpots = [[11.8, -3.2, 0], [12.9, -2.5, 1.4], [11.2, 3.6, 2.7], [13.5, 4.1, 4.1]];
    sqSpots.forEach(([sx, sz, ph], idx) => {
      const sq = new T.Group();
      sq.name = 'mist-squirrel';
      sq.position.set(sx, 0, sz);
      sq.rotation.y = ph * 0.5;
      group.add(sq);

      const coat = makeStd(T, sqCoats[idx % sqCoats.length], { roughness: 0.76 });
      const mochi = put(T, G.sphere(T, 0.32, 10, 8), coat, 0, 0.32, 0, sq);
      mochi.scale.set(1.02, 1.05, 0.96);
      // 하얀 배
      put(T, G.sphere(T, 0.22, 8, 6), cheekMat, 0, 0.25, 0.16, sq);
      // 양쪽 볼록한 하얀 볼 + 분홍 볼터치 + 점눈 + 둥근 귀 + 콩 발
      for (const side of [-1, 1]) {
        put(T, G.sphere(T, 0.125, 8, 6), cheekMat, side * 0.16, 0.36, 0.24, sq);
        put(T, G.sphere(T, 0.055, 6, 5), blushMat, side * 0.22, 0.34, 0.29, sq);
        put(T, G.sphere(T, 0.036, 6, 5), inkMat, side * 0.11, 0.46, 0.29, sq);
        put(T, G.sphere(T, 0.08, 6, 5), coat, side * 0.18, 0.62, 0.02, sq);
        put(T, G.sphere(T, 0.055, 6, 5), blushMat, side * 0.12, 0.05, 0.14, sq);
      }
      // 도토리 하나 안고 있는 포인트
      if (idx % 2 === 0) put(T, G.sphere(T, 0.095, 7, 5), acornMat, 0, 0.26, 0.31, sq);
      // 크게 말린 복슬 꼬리
      const tail = new T.Group();
      tail.name = 'squirrel-tail';
      tail.position.set(0, 0.24, -0.26);
      sq.add(tail);
      put(T, G.sphere(T, 0.21, 8, 6), coat, 0, 0.16, -0.14, tail).scale.set(0.85, 1.25, 0.95);
      put(T, G.sphere(T, 0.15, 7, 5), cheekMat, 0, 0.34, -0.1, tail);

      movers.push((sec, still) => {
        const hop = still ? 0 : Math.abs(Math.sin(sec * 3.1 + ph));
        sq.position.y = hop * 0.22;
        sq.scale.set(1 + (1 - hop) * 0.08, 1 - (1 - hop) * 0.08 + hop * 0.06, 1 + (1 - hop) * 0.08);
        tail.rotation.x = still ? 0 : -0.15 + Math.sin(sec * 4.5 + ph) * 0.2;
      });
    });

    // 다채로운 야광 버섯 무리 6곳 (보라·청록·분홍·황금)
    const capColors = [0xc97eff, 0x5be8d4, 0xff82b2, 0xffcf54, 0x7eb8ff, 0xff9466];
    const stemMat = makeStd(T, 0xf7efe4, { roughness: 0.8 });
    const mushSpots = [[10.4, -5.2], [15.2, -4.6], [10.8, 5.4], [15.6, 5.0], [18.8, -4.4], [18.6, 4.3]];
    mushSpots.forEach(([mx, mz], i) => {
      const m = new T.Group();
      m.name = 'mist-mushroom';
      m.position.set(mx, 0, mz);
      group.add(m);
      const capMat = makeStd(T, capColors[i % capColors.length], {
        emissive: capColors[i % capColors.length],
        emissiveIntensity: 0.45,
        roughness: 0.45,
      });
      for (const [ox, oz, s] of [[0, 0, 1], [0.34, 0.22, 0.64], [-0.28, 0.18, 0.55]]) {
        put(T, G.cyl(T, 0.08 * s, 0.12 * s, 0.45 * s, 6), stemMat, ox, 0.22 * s, oz, m);
        const cap = put(T, G.sphere(T, 0.28 * s, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), capMat, ox, 0.42 * s, oz, m);
        cap.scale.set(1.1, 0.78, 1.1);
      }
    });

    // 다채로운 파스텔 꽃밭 14송이
    const flowerPalette = [0xff8ab5, 0xffe066, 0xb896ff, 0x7ee8fa, 0xffa86b];
    const leafMat = makeStd(T, 0x5ca864);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.399;
      const r = 3.2 + (i % 4) * 1.45;
      const fx = 14 + Math.cos(a) * r;
      const fz = Math.sin(a) * r;
      if (Math.hypot(fx - 17, fz) < 2.6 || (fx > 19.5 && Math.abs(fz) < 1.8)) continue;
      const fl = new T.Group();
      fl.name = 'mist-flower';
      fl.position.set(fx, 0, fz);
      group.add(fl);
      put(T, G.sphere(T, 0.18, 6, 5), leafMat, 0, 0.06, 0, fl).scale.set(1.2, 0.45, 1.2);
      const col = flowerPalette[i % flowerPalette.length];
      put(T, G.octa(T, 0.12, 0), makeStd(T, col, { emissive: col, emissiveIntensity: 0.25 }), 0, 0.22, 0, fl);
    }

    // 공중에 부드럽게 떠다니는 숲속 등불 6개
    const lanternMat = makeStd(T, 0xffe38f, { emissive: 0xffb845, emissiveIntensity: 1.15, roughness: 0.3 });
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI * 2 / 6) + 0.3;
      const lx = 14 + Math.cos(a) * 5.6;
      const lz = Math.sin(a) * 5.2;
      const baseY = 1.65 + (i % 3) * 0.45;
      const lan = put(T, G.octa(T, 0.19, 0), lanternMat, lx, baseY, lz, group);
      lan.name = 'mist-float-lantern';
      movers.push((sec, still) => {
        lan.position.y = baseY + (still ? 0 : Math.sin(sec * 1.6 + i * 1.1) * 0.32);
        lan.rotation.y = still ? 0 : sec * 0.8 + i;
      });
    }

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      for (const step of movers) step(sec, still);
    }

    return { group, update };
  }

  // 4. 4개 원정 섬 전체 몬스터/보스 위치 (17, 0) 전투 아레나 리뉴얼 (평면 장식 + 외곽 토템)
  function createBossArena(T, parent, landId) {
    const group = new T.Group();
    group.name = `boss-arena-${landId}`;
    group.position.set(17, 0, 0);
    parent.add(group);

    const themes = {
      1: { base: 0x5c5875, ring: 0xd9a8ff, glow: 0xb67aff, pylon: 0x766e94 },
      2: { base: 0x5c6e4b, ring: 0xffd252, glow: 0xffae26, pylon: 0x457d47 },
      3: { base: 0x9ed8f7, ring: 0x7ef2ff, glow: 0x3edbff, pylon: 0xbef2ff },
      4: { base: 0x302438, ring: 0xff6218, glow: 0xff4c10, pylon: 0x261d2e },
      5: { base: 0x7a5c32, ring: 0xf2c14e, glow: 0xe08a3a, pylon: 0x6b4528 },
    };
    const th = themes[landId] || themes[1];

    // 얇은 원형 전투 단상 (walkable 영향 없음)
    const dais = put(T, G.cyl(T, 2.15, 2.32, 0.04, 16), makeStd(T, th.base, { roughness: 0.78 }), 0, 0.02, 0, group);
    dais.name = 'arena-dais';

    // 빛나는 룬 고리
    const ringMat = makeStd(T, th.ring, { emissive: th.glow, emissiveIntensity: 0.9, roughness: 0.3, doubleSide: true });
    const ring = put(T, G.ring(T, 1.72, 1.98, 24), ringMat, 0, 0.046, 0, group);
    ring.rotation.x = -Math.PI / 2;
    const inner = put(T, G.ring(T, 0.88, 1.02, 16), ringMat, 0, 0.048, 0, group);
    inner.rotation.x = -Math.PI / 2;

    // 외곽 6방위 장식 수정/화톳불 (전투 진입 통로 동쪽(0 rad)은 비워둠)
    const pylons = [];
    for (let k = 1; k <= 5; k++) {
      const a = k * (Math.PI * 2 / 6);
      const px = Math.cos(a) * 2.38;
      const pz = Math.sin(a) * 2.38;
      put(T, G.cyl(T, 0.14, 0.22, 0.56, 6), makeStd(T, th.pylon), px, 0.28, pz, group);
      const orb = put(T, G.octa(T, 0.17, 0), ringMat, px, 0.72, pz, group);
      pylons.push({ orb, k });
    }

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      ringMat.emissiveIntensity = 0.75 + (still ? 0 : 0.35 * Math.sin(sec * 2.6));
      for (const { orb, k } of pylons) {
        orb.position.y = 0.72 + (still ? 0 : Math.sin(sec * 2.4 + k) * 0.08);
        orb.rotation.y = still ? 0 : sec * 1.1 + k;
      }
    }

    return { group, update };
  }

  const api = { createIcePalace, createIceBoss, createMistSquirrelGrove, createBossArena };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.IceAndMist = api;
  root.createIcePalace = createIcePalace;
  root.createIceBoss = createIceBoss;
  root.createMistSquirrelGrove = createMistSquirrelGrove;
  root.createBossArena = createBossArena;
})(typeof globalThis !== 'undefined' ? globalThis : this);
