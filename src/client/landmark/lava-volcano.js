// LAVA-01: 용암섬 초대형 흑요석 화산 랜드마크(흐르는 용암 강·주기적 폭발·지진) + 드래곤 보스·드레이크 몬스터.
(function (root) {
  'use strict';

  const lavaFlowVertex = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const lavaFlowFragment = `
    uniform float uSeconds;
    uniform float uSurge;
    varying vec2 vUv;
    void main() {
      float flow = vUv.x * 7.5 - uSeconds * (1.35 + uSurge * 1.15);
      float vein1 = 0.5 + 0.5 * sin(flow + sin(vUv.y * 9.0 + uSeconds * 0.9) * 0.9);
      float vein2 = 0.5 + 0.5 * cos(flow * 1.85 - vUv.y * 6.5 + uSeconds * 0.6);
      float core = smoothstep(0.18, 0.88, vein1 * 0.62 + vein2 * 0.38 + uSurge * 0.25);
      float edge = 1.0 - smoothstep(0.32, 0.5, abs(vUv.y - 0.5));
      vec3 crust = vec3(0.24, 0.07, 0.05);
      vec3 magma = vec3(1.0, 0.34, 0.06);
      vec3 hot = vec3(1.0, 0.86, 0.28);
      vec3 col = mix(crust, magma, clamp(edge * 0.65 + core * 0.55, 0.0, 1.0));
      col = mix(col, hot, smoothstep(0.68, 0.98, core) * (0.72 + uSurge * 0.28));
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `;

  function eruptionCurve(now, still) {
    if (still) return 0;
    const cycle = 12;
    const phase = ((now / 1000) % cycle + cycle) % cycle;
    if (phase < 4.2 || phase > 7.8) return 0;
    const u = (phase - 4.2) / 3.6;
    const s = Math.sin(u * Math.PI);
    return s * s;
  }

  function createLavaVolcano(T, parent, at = { x: 6.2, z: -16.8 }) {
    const group = new T.Group();
    group.name = 'landmark:lava-volcano';
    group.position.set(at.x, 0, at.z);
    parent.add(group);

    const std = (color, opts = {}) => new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.88,
      metalness: opts.metalness ?? 0.06,
      flatShading: opts.flat ?? true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      depthWrite: opts.depthWrite ?? true,
    });

    const put = (geo, mat, x, y, z, into = group) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      into.add(m);
      return m;
    };

    // 1. 거대 흑요석 화산 본체 (4단 적층 원뿔 + 사방 용암 능선)
    const tiers = [
      { y: 0.4, top: 6.4, bottom: 8.6, h: 3.2, color: 0x241b2c, rot: 0.1 },
      { y: 3.1, top: 4.5, bottom: 6.6, h: 3.2, color: 0x2f2338, rot: 0.45 },
      { y: 5.9, top: 3.0, bottom: 4.7, h: 3.1, color: 0x392a42, rot: 0.9 },
      { y: 8.6, top: 2.15, bottom: 3.2, h: 2.8, color: 0x271e31, rot: 1.3 },
    ];
    for (const t of tiers) {
      const mesh = put(new T.CylinderGeometry(t.top, t.bottom, t.h, 11), std(t.color), 0, t.y, 0);
      mesh.rotation.y = t.rot;
    }

    // 측면 현무암 능선(바다로 이어지는 웅장한 산줄기)
    for (let k = 0; k < 5; k++) {
      const a = k * (Math.PI * 2 / 5) + 0.35;
      const ridge = put(
        new T.ConeGeometry(2.1 + (k % 2) * 0.5, 6.2 + (k % 3) * 0.9, 6),
        std(k % 2 ? 0x2b2034 : 0x362740),
        Math.cos(a) * 4.5,
        2.1,
        Math.sin(a) * 4.5
      );
      ridge.rotation.set(Math.sin(a) * 0.28, a, -Math.cos(a) * 0.28);
    }

    // 분화구 톱니 바위 왕관 (높이 11.4~12.4)
    for (let k = 0; k < 10; k++) {
      const a = k * (Math.PI * 2 / 10);
      const h = 1.6 + (k % 3) * 0.75;
      const spire = put(
        new T.ConeGeometry(0.68, h, 5),
        std(k % 2 ? 0x231a2b : 0x3c2c46),
        Math.cos(a) * 2.1,
        10.0 + h * 0.42,
        Math.sin(a) * 2.1
      );
      spire.rotation.set(Math.sin(a) * 0.22, a, -Math.cos(a) * 0.22);
    }

    // 2. 끓어오르는 칼데라 용암 호수
    const calderaMat = std(0xff5214, { emissive: 0xff6218, emissiveIntensity: 1.15, roughness: 0.4 });
    const caldera = put(new T.CylinderGeometry(1.92, 1.98, 0.3, 14), calderaMat, 0, 9.95, 0);
    caldera.name = 'caldera-core';
    const hotCenterMat = std(0xffd24a, { emissive: 0xffb629, emissiveIntensity: 1.3, roughness: 0.3 });
    const hotCenter = put(new T.CylinderGeometry(1.1, 1.25, 0.14, 12), hotCenterMat, 0, 10.12, 0);

    // 3. 흘러내리는 용암 강 3줄기 (GLSL 유동 셰이더)
    const lavaShader = new T.ShaderMaterial({
      uniforms: { uSeconds: { value: 0 }, uSurge: { value: 0 } },
      vertexShader: lavaFlowVertex,
      fragmentShader: lavaFlowFragment,
    });
    const riverSpecs = [
      [[0.6, 10.05, 1.85], [1.4, 7.6, 3.0], [2.4, 4.7, 4.7], [3.1, 1.9, 6.2], [3.6, -0.7, 7.7]],
      [[-0.8, 10.05, 1.75], [-1.7, 7.3, 3.2], [-2.5, 4.3, 4.9], [-3.4, 1.5, 6.5], [-4.1, -0.7, 7.9]],
      [[1.7, 10.02, 0.65], [3.2, 7.2, 1.5], [4.7, 4.2, 2.3], [6.1, 1.4, 3.1], [7.2, -0.7, 3.8]],
    ];
    for (const pts of riverSpecs) {
      const curve = new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z)));
      const river = put(new T.TubeGeometry(curve, 24, 0.34, 7, false), lavaShader, 0, 0, 0);
      river.name = 'lava-river';
    }

    // 4. 용암이 바다와 만나 피어오르는 수증기
    const steams = [];
    const steamMat = std(0xffdfd0, { transparent: true, opacity: 0.26, depthWrite: false, roughness: 1 });
    for (let i = 0; i < 6; i++) {
      const end = riverSpecs[i % riverSpecs.length][riverSpecs[0].length - 1];
      const puff = put(new T.SphereGeometry(0.55, 8, 6), steamMat.clone(), end[0], -0.4, end[2]);
      puff.name = 'lava-steam';
      steams.push({ mesh: puff, baseX: end[0], baseZ: end[2], offset: i * 0.37 });
    }

    // 5. 주기적 화산 분화 용암탄 (포물선 궤적)
    const bombs = [];
    const bombGeo = new T.DodecahedronGeometry(0.28, 0);
    for (let i = 0; i < 14; i++) {
      const mat = std(i % 2 ? 0xff7018 : 0xffd24c, {
        emissive: 0xff5210,
        emissiveIntensity: 1.35,
        roughness: 0.35,
      });
      const b = put(bombGeo, mat, 0, 10.1, 0);
      b.name = 'lava-bomb';
      b.visible = false;
      bombs.push({
        mesh: b,
        angle: i * 2.399,
        spread: 1.9 + (i % 4) * 0.95,
        peak: 4.2 + (i % 3) * 1.45,
        delay: (i * 0.19) % 1,
      });
    }

    // 6. 화산 정상 화산재·연기 기둥
    const smokes = [];
    const smokeGeo = new T.DodecahedronGeometry(0.95, 1);
    for (let i = 0; i < 7; i++) {
      const sm = put(
        smokeGeo,
        std(0x4b384c, { emissive: 0x6b220d, emissiveIntensity: 0.25, transparent: true, opacity: 0.28, depthWrite: false }),
        0,
        11.2 + i * 0.8,
        0
      );
      sm.name = 'lava-smoke';
      smokes.push({ mesh: sm, seed: i * 0.143 });
    }

    function tremor(now, still = false) {
      const e = eruptionCurve(now, still);
      if (e <= 0.001) return { x: 0, y: 0, z: 0 };
      const sec = now / 1000;
      const amp = e * 0.15;
      return {
        x: (Math.sin(sec * 27.3) * 0.65 + Math.cos(sec * 41.7) * 0.35) * amp,
        y: (Math.sin(sec * 33.1) * 0.55 + Math.cos(sec * 19.4) * 0.45) * amp * 0.7,
        z: (Math.cos(sec * 24.9) * 0.6 + Math.sin(sec * 38.2) * 0.4) * amp * 0.55,
      };
    }

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      const surge = eruptionCurve(now, still);
      lavaShader.uniforms.uSeconds.value = sec;
      lavaShader.uniforms.uSurge.value = surge;

      const pulse = still ? 0 : Math.sin(sec * 3.1) * 0.18;
      caldera.position.y = 9.95 + surge * 0.32 + pulse * 0.12;
      calderaMat.emissiveIntensity = 1.05 + surge * 1.15 + pulse;
      hotCenter.position.y = caldera.position.y + 0.16;
      hotCenter.scale.setScalar(1 + surge * 0.28);

      for (const s of steams) {
        const p = (sec * 0.42 + s.offset) % 1;
        s.mesh.position.set(s.baseX + Math.sin(sec + s.offset * 6) * 0.35, -0.45 + p * 2.1, s.baseZ + p * 0.4);
        s.mesh.scale.setScalar(0.55 + p * 1.25);
        s.mesh.material.opacity = still ? 0.16 : 0.28 * Math.sin(p * Math.PI);
      }

      for (const b of bombs) {
        if (still || surge <= 0.04) {
          b.mesh.visible = false;
          continue;
        }
        const p = (sec * 0.92 + b.delay) % 1;
        b.mesh.visible = true;
        const r = 0.55 + p * b.spread * (0.7 + surge * 0.6);
        const y = 10.1 + 4 * p * (1 - p) * b.peak * (0.65 + surge * 0.55) - p * p * 1.2;
        b.mesh.position.set(Math.cos(b.angle) * r, y, Math.sin(b.angle) * r);
        b.mesh.rotation.set(sec * 4 + b.delay, sec * 3, 0);
        b.mesh.scale.setScalar((0.55 + surge * 0.7) * Math.sin(p * Math.PI));
      }

      for (const sm of smokes) {
        const p = (sec * (0.22 + surge * 0.18) + sm.seed) % 1;
        sm.mesh.position.set(
          Math.sin(sec * 0.8 + sm.seed * 12) * (0.5 + p * 1.9),
          10.8 + p * (4.6 + surge * 2.4),
          Math.cos(sec * 0.7 + sm.seed * 9) * (0.4 + p * 1.4)
        );
        sm.mesh.scale.setScalar(0.65 + p * (1.45 + surge * 0.45));
        sm.mesh.material.opacity = (0.24 + surge * 0.14) * Math.sin(p * Math.PI);
        sm.mesh.material.emissiveIntensity = 0.2 + surge * 0.75 * (1 - p);
      }
    }

    return { group, update, eruption: eruptionCurve, tremor };
  }

  // 용암섬 보스: 무서운 흑요석 용암 드래곤 (날개 퍼덕임·불꽃 코어·송곳니·꼬리 휘두르기)
  function createLavaDragonBoss(T, root) {
    root.name = 'lava-dragon-boss';
    const body = new T.Group();
    body.name = 'dragon-boss-body';
    root.add(body);

    const mat = (color, opts = {}) => new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.68,
      metalness: opts.metalness ?? 0.15,
      flatShading: opts.flat ?? true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
    });
    const obsidian = mat(0x281e30, { roughness: 0.62, metalness: 0.22 });
    const armor = mat(0x3f2a42, { roughness: 0.58, metalness: 0.24 });
    const magma = mat(0xff5a18, { emissive: 0xff4c10, emissiveIntensity: 1.15, roughness: 0.3 });
    const emberMembrane = mat(0xd83214, { emissive: 0xff5212, emissiveIntensity: 0.55, transparent: true, opacity: 0.9, doubleSide: true });
    const hornMat = mat(0xe6be72, { emissive: 0x5c2b08, emissiveIntensity: 0.25, roughness: 0.45 });
    const eyeMat = mat(0xffe44d, { emissive: 0xffb814, emissiveIntensity: 1.4, roughness: 0.2 });
    const fangMat = mat(0xfff5e4, { roughness: 0.35 });

    const put = (geo, m, x, y, z, into = body) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      into.add(o);
      return o;
    };

    // 육중한 흑요석 몸통 & 용암 코어
    const torso = put(new T.DodecahedronGeometry(0.95, 1), obsidian, 0, 1.15, 0);
    torso.scale.set(0.98, 1.05, 1.18);
    const core = put(new T.OctahedronGeometry(0.46, 0), magma, 0, 1.15, 0.72);
    core.name = 'dragon-boss-core';
    core.scale.set(1.15, 1.35, 0.45);
    for (let k = -1; k <= 1; k++) {
      const rib = put(new T.BoxGeometry(1.12 - Math.abs(k) * 0.16, 0.1, 0.18), magma, 0, 0.92 + k * 0.26, 0.78);
      rib.rotation.z = k * 0.08;
    }

    // 등줄기 용암 가시 4개
    for (let k = 0; k < 4; k++) {
      const sp = put(new T.ConeGeometry(0.14, 0.46 - k * 0.04, 5), magma, 0, 1.98 - k * 0.22, -0.25 - k * 0.28);
      sp.rotation.x = -0.65 - k * 0.1;
    }

    // 다리와 발톱
    for (const side of [-1, 1]) {
      put(new T.CylinderGeometry(0.24, 0.32, 0.72, 7), armor, side * 0.56, 0.38, 0.15);
      for (let c = -1; c <= 1; c++) {
        const claw = put(new T.ConeGeometry(0.065, 0.26, 5), hornMat, side * 0.56 + c * 0.11, 0.09, 0.44);
        claw.rotation.x = 1.15;
      }
      // 앞발(날카로운 팔)
      const arm = put(new T.CylinderGeometry(0.14, 0.17, 0.62, 6), obsidian, side * 0.78, 1.02, 0.45);
      arm.rotation.set(0.65, 0, side * 0.38);
    }

    // 사나운 드래곤 머리 (목 + 주둥이 + 뿔 + 송곳니 + 불타는 눈)
    const head = new T.Group();
    head.name = 'dragon-boss-head';
    head.position.set(0, 1.98, 0.68);
    body.add(head);
    const neck = put(new T.CylinderGeometry(0.36, 0.52, 0.62, 7), obsidian, 0, -0.18, -0.18, head);
    neck.rotation.x = 0.42;
    const skull = put(new T.DodecahedronGeometry(0.56, 0), armor, 0, 0.18, 0.08, head);
    skull.scale.set(0.95, 0.85, 1.15);
    const snout = put(new T.BoxGeometry(0.66, 0.34, 0.68), obsidian, 0, 0.08, 0.56, head);
    snout.rotation.x = 0.08;
    const jaw = put(new T.BoxGeometry(0.56, 0.16, 0.54), obsidian, 0, -0.17, 0.48, head);
    jaw.rotation.x = 0.24;
    // 입 안 불꽃 목구멍
    put(new T.SphereGeometry(0.22, 8, 6), magma, 0, -0.05, 0.45, head);
    // 날카로운 송곳니 4개
    for (const side of [-1, 1]) {
      const f1 = put(new T.ConeGeometry(0.055, 0.2, 4), fangMat, side * 0.22, -0.08, 0.78, head);
      f1.rotation.x = Math.PI;
      const f2 = put(new T.ConeGeometry(0.045, 0.16, 4), fangMat, side * 0.14, -0.06, 0.62, head);
      f2.rotation.x = Math.PI;
      // 날카롭게 치켜올라간 눈썹과 빛나는 눈
      const brow = put(new T.BoxGeometry(0.28, 0.09, 0.24), obsidian, side * 0.3, 0.36, 0.46, head);
      brow.rotation.z = -side * 0.34;
      const eye = put(new T.SphereGeometry(0.11, 8, 6), eyeMat, side * 0.27, 0.25, 0.52, head);
      eye.scale.set(1.1, 0.75, 0.6);
      put(new T.BoxGeometry(0.035, 0.14, 0.06), obsidian, side * 0.27, 0.25, 0.58, head);
      // 뒤로 길게 뻗은 거대 뿔 2쌍
      const horn = put(new T.ConeGeometry(0.14, 0.92, 6), hornMat, side * 0.36, 0.66, -0.22, head);
      horn.name = 'dragon-boss-horn';
      horn.rotation.set(-0.68, 0, -side * 0.36);
      const subHorn = put(new T.ConeGeometry(0.08, 0.48, 5), hornMat, side * 0.46, 0.28, -0.18, head);
      subHorn.rotation.set(-0.45, 0, -side * 0.78);
    }

    // 거대한 박쥐형 드래곤 날개 (좌·우)
    const wings = [];
    for (const side of [-1, 1]) {
      const wing = new T.Group();
      wing.name = 'dragon-boss-wing';
      wing.position.set(side * 0.72, 1.56, -0.22);
      body.add(wing);
      // 날개 뼈대
      const spar = put(new T.CylinderGeometry(0.075, 0.11, 1.65, 6), obsidian, side * 0.75, 0.42, -0.12, wing);
      spar.rotation.z = -side * 1.05;
      const outer = put(new T.CylinderGeometry(0.055, 0.075, 1.35, 6), obsidian, side * 1.82, 0.32, -0.22, wing);
      outer.rotation.z = side * 1.42;
      // 불타는 날개막
      const innerWeb = put(new T.PlaneGeometry(1.45, 1.25), emberMembrane, side * 0.78, 0.02, -0.16, wing);
      innerWeb.rotation.y = side * 0.18;
      const outerWeb = put(new T.PlaneGeometry(1.25, 1.02), emberMembrane, side * 1.75, -0.05, -0.28, wing);
      outerWeb.rotation.y = side * 0.28;
      outerWeb.rotation.z = -side * 0.22;
      wings.push({ wing, side });
    }

    // 마디가 나뉜 꼬리 + 흑요석 철퇴 끝
    const tail = new T.Group();
    tail.name = 'dragon-boss-tail';
    tail.position.set(0, 0.72, -0.82);
    body.add(tail);
    put(new T.CylinderGeometry(0.24, 0.36, 0.85, 7), obsidian, 0, -0.05, -0.4, tail).rotation.x = 1.48;
    put(new T.CylinderGeometry(0.14, 0.24, 0.85, 7), armor, 0, 0.08, -1.12, tail).rotation.x = 1.32;
    const mace = put(new T.OctahedronGeometry(0.32, 0), magma, 0, 0.26, -1.66, tail);
    mace.scale.set(0.85, 0.7, 1.4);

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      body.position.y = still ? 0 : 0.18 + Math.sin(sec * 2.6) * 0.22;
      head.rotation.x = still ? 0 : Math.sin(sec * 2.1) * 0.12;
      head.rotation.y = still ? 0 : Math.sin(sec * 1.35) * 0.24;
      core.material.emissiveIntensity = 1.0 + (still ? 0 : 0.45 * Math.sin(sec * 4.2));
      for (const { wing, side } of wings) {
        const flap = still ? 0.18 : Math.sin(sec * 4.4) * 0.42;
        wing.rotation.z = side * (0.2 + flap);
        wing.rotation.y = -side * (0.28 + Math.cos(sec * 4.4) * 0.22);
      }
      tail.rotation.y = still ? 0 : Math.sin(sec * 3.1) * 0.44;
    }

    return { root, body, wings, tail, core, update };
  }

  // 용암섬 일반 몬스터(salamander -> 불꽃 비룡, golem -> 흑요석 용갑 드래곤)
  function createLavaDrake(T, parent, kind) {
    const group = new T.Group();
    group.name = kind === 'golem' ? 'lava-wyvern-guardian' : 'lava-fire-drake';
    parent.add(group);
    const body = new T.Group();
    group.add(body);

    const heavy = kind === 'golem';
    const std = (color, opts = {}) => new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.68,
      metalness: opts.metalness ?? 0.14,
      flatShading: true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
    });
    const skin = std(heavy ? 0x2c2238 : 0xb4301f);
    const belly = std(heavy ? 0x4a344c : 0xea7a36);
    const magma = std(0xff6418, { emissive: 0xff4f10, emissiveIntensity: 1.05, roughness: 0.35 });
    const hornMat = std(0xebd08c, { roughness: 0.45 });
    const eyeMat = std(0xffe14d, { emissive: 0xffb312, emissiveIntensity: 1.25 });
    const wingMat = std(heavy ? 0x5c2424 : 0xe84c1c, { emissive: 0xb82e0a, emissiveIntensity: 0.45, doubleSide: true });

    const put = (geo, m, x, y, z, into = body) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      into.add(o);
      return o;
    };

    const s = heavy ? 1.12 : 0.86;
    const torso = put(new T.DodecahedronGeometry(0.62 * s, 0), skin, 0, 0.68 * s, 0);
    torso.scale.set(1.0, 0.92, 1.22);
    put(new T.SphereGeometry(0.42 * s, 8, 6), belly, 0, 0.62 * s, 0.25 * s);
    if (heavy) {
      put(new T.OctahedronGeometry(0.28, 0), magma, 0, 0.78, 0.56);
    }

    // 머리 + 뿔 + 사나운 눈
    const headY = heavy ? 1.28 : 1.02;
    const head = put(new T.DodecahedronGeometry(0.38 * s, 0), skin, 0, headY, 0.44 * s);
    head.scale.set(0.95, 0.85, 1.18);
    put(new T.BoxGeometry(0.36 * s, 0.2 * s, 0.34 * s), skin, 0, headY - 0.05 * s, 0.76 * s);

    const wings = [];
    for (const side of [-1, 1]) {
      const horn = put(new T.ConeGeometry(0.08 * s, 0.46 * s, 5), hornMat, side * 0.24 * s, headY + 0.32 * s, 0.28 * s);
      horn.name = 'drake-horn';
      horn.rotation.set(-0.62, 0, -side * 0.34);
      put(new T.SphereGeometry(0.075 * s, 6, 5), eyeMat, side * 0.19 * s, headY + 0.05 * s, 0.72 * s);
      const wing = new T.Group();
      wing.name = 'drake-wing';
      wing.position.set(side * 0.46 * s, 0.84 * s, -0.05);
      body.add(wing);
      const mem = put(new T.PlaneGeometry(0.86 * s, 0.64 * s), wingMat, side * 0.46 * s, 0.14 * s, -0.06, wing);
      mem.rotation.y = side * 0.2;
      put(new T.CylinderGeometry(0.04, 0.06, 0.82 * s, 5), skin, side * 0.42 * s, 0.28 * s, -0.04, wing).rotation.z = -side * 1.1;
      wings.push({ wing, side });
    }

    // 불꽃 꼬리
    const tail = new T.Group();
    tail.name = 'drake-tail';
    tail.position.set(0, 0.52 * s, -0.58 * s);
    body.add(tail);
    put(new T.ConeGeometry(0.18 * s, 0.86 * s, 6), skin, 0, 0.02, -0.38 * s, tail).rotation.x = -1.45;
    put(new T.OctahedronGeometry(0.16 * s, 0), magma, 0, 0.12, -0.82 * s, tail);

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      const speed = heavy ? 2.4 : 4.2;
      body.position.y = still ? 0 : Math.sin(sec * speed) * (heavy ? 0.1 : 0.22) + (heavy ? 0.04 : 0.24);
      for (const { wing, side } of wings) {
        wing.rotation.z = side * (0.18 + (still ? 0 : Math.sin(sec * (heavy ? 3.2 : 6.4)) * 0.36));
      }
      tail.rotation.y = still ? 0 : Math.sin(sec * (heavy ? 2.6 : 4.8)) * 0.35;
    }

    return { group, body, wings, tail, update };
  }

  const api = { createLavaVolcano, createLavaDragonBoss, createLavaDrake };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LavaVolcano = api;
  root.createLavaVolcano = createLavaVolcano;
  root.createLavaDragonBoss = createLavaDragonBoss;
  root.createLavaDrake = createLavaDrake;
})(typeof globalThis !== 'undefined' ? globalThis : this);
