// AMAZON-01: 아마존 강섬 초대형 거대 나무 랜드마크(흐르는 강·폭포·덩굴) + 살아 숨쉬는 야생동물(앵무새·큰부리새·모르포 나비·카피바라·개구리·분홍 돌고래) + 정글 수호수 보스.
(function (root) {
  'use strict';

  const riverVertex = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const riverFragment = `
    uniform float uSeconds;
    varying vec2 vUv;
    void main() {
      float flow = vUv.x * 11.0 - uSeconds * 1.65;
      float wave1 = 0.5 + 0.5 * sin(flow + sin(vUv.y * 8.0 + uSeconds * 0.8) * 0.85);
      float wave2 = 0.5 + 0.5 * cos(flow * 1.7 - vUv.y * 7.5 + uSeconds * 0.55);
      float edge = 1.0 - smoothstep(0.32, 0.5, abs(vUv.y - 0.5));
      float foam = smoothstep(0.30, 0.46, abs(vUv.y - 0.5)) * (0.45 + 0.55 * wave1);
      float glint = smoothstep(0.84, 0.99, wave1 * wave2);
      vec3 deep = vec3(0.11, 0.53, 0.56);
      vec3 shallow = vec3(0.24, 0.78, 0.72);
      vec3 col = mix(deep, shallow, clamp(0.25 + wave1 * 0.4 + wave2 * 0.25, 0.0, 1.0));
      col = mix(col, vec3(0.86, 0.99, 0.96), clamp(foam * 0.55 + glint * 0.65, 0.0, 0.92));
      gl_FragColor = vec4(col, edge * 0.92);
      #include <colorspace_fragment>
    }
  `;

  function createAmazonGreatTree(T, parent, at = { x: 6.4, z: -1.5 }) {
    const group = new T.Group();
    group.name = 'landmark:amazon-great-tree';
    group.position.set(at.x, 0, at.z);
    parent.add(group);

    const std = (color, opts = {}) => new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.84,
      metalness: opts.metalness ?? 0.04,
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

    const bark = std(0x5a3b26);
    const darkBark = std(0x462d1d);
    const moss = std(0x479642);
    const lanternMat = std(0xffe178, { emissive: 0xffb830, emissiveIntensity: 1.05, roughness: 0.3 });

    // 1. 거대 카폭 나무 몸통 (높이 8.2까지 굵게 뻗은 줄기 + 6개 판근 뿌리)
    put(new T.CylinderGeometry(1.05, 1.85, 4.4, 10), bark, 0, 2.2, 0);
    put(new T.CylinderGeometry(0.82, 1.15, 4.2, 9), darkBark, 0.08, 6.1, -0.05);

    for (let k = 0; k < 6; k++) {
      const a = k * (Math.PI * 2 / 6) + 0.25;
      const rootFin = put(
        new T.BoxGeometry(0.46, 2.35, 2.2),
        k % 2 ? bark : darkBark,
        Math.cos(a) * 1.55,
        0.95,
        Math.sin(a) * 1.55
      );
      rootFin.rotation.set(0, -a + Math.PI / 2, 0);
      rootFin.rotation.x = 0.24;
      // 뿌리 위 이끼 덩어리
      const mPatch = put(
        new T.DodecahedronGeometry(0.55, 0),
        moss,
        Math.cos(a) * 1.85,
        0.22,
        Math.sin(a) * 1.85
      );
      mPatch.scale.set(1.2, 0.45, 1.2);
    }

    // 굵은 4방향 상단 가지
    const branchAngles = [0.3, 1.85, 3.45, 5.0];
    for (let i = 0; i < branchAngles.length; i++) {
      const a = branchAngles[i];
      const br = put(
        new T.CylinderGeometry(0.24, 0.45, 4.2, 7),
        bark,
        Math.cos(a) * 1.75,
        7.55 + (i % 2) * 0.5,
        Math.sin(a) * 1.75
      );
      br.rotation.set(Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85);
    }

    // 2. 초대형 다층 열대우림 수관 (높이 11.8~12.4)
    const canopy = new T.Group();
    canopy.name = 'amazon-canopy';
    canopy.position.set(0, 8.4, 0);
    group.add(canopy);

    const crowns = [
      [0, 1.65, 0, 3.85, 2.15, 3.65, 0x227643],
      [2.6, 0.75, 1.4, 2.75, 1.65, 2.65, 0x2e8f48],
      [-2.5, 0.9, 1.6, 2.65, 1.55, 2.55, 0x399c46],
      [2.2, 0.85, -2.1, 2.7, 1.55, 2.55, 0x1d683b],
      [-2.4, 0.95, -1.9, 2.8, 1.6, 2.65, 0x2a8446],
      [0.3, 2.85, -0.2, 2.65, 1.45, 2.55, 0x56b446],
      [-0.6, 3.35, 0.4, 1.75, 1.05, 1.7, 0x87cf48],
    ];
    for (const [cx, cy, cz, sx, sy, sz, col] of crowns) {
      const dome = put(new T.DodecahedronGeometry(1, 1), std(col), cx, cy, cz, canopy);
      dome.scale.set(sx, sy, sz);
    }

    // 열대 난초·브로멜리아드 꽃 장식 & 숲속 반딧불 등불
    const flowerColors = [0xff6b96, 0xffcc42, 0xc378ff, 0xff8254];
    for (let k = 0; k < 10; k++) {
      const a = k * 0.628;
      const r = 2.6 + (k % 3) * 0.75;
      put(
        new T.OctahedronGeometry(0.24, 0),
        std(flowerColors[k % flowerColors.length], { emissive: flowerColors[k % flowerColors.length], emissiveIntensity: 0.25 }),
        Math.cos(a) * r,
        0.55 + (k % 3) * 0.65,
        Math.sin(a) * r,
        canopy
      );
    }
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + 0.5;
      put(new T.SphereGeometry(0.22, 8, 6), lanternMat, Math.cos(a) * 1.42, 2.6 + k * 1.1, Math.sin(a) * 1.42);
    }

    // 3. 바람에 흔들리는 늘어진 덩굴 8줄기
    const vines = [];
    const vineMat = std(0x3a8c40);
    for (let k = 0; k < 8; k++) {
      const a = k * (Math.PI * 2 / 8) + 0.2;
      const r = 2.9 + (k % 3) * 0.65;
      const len = 3.2 + (k % 3) * 1.15;
      const pivot = new T.Group();
      pivot.name = 'amazon-vine';
      pivot.position.set(Math.cos(a) * r, 8.2 + (k % 2) * 0.5, Math.sin(a) * r);
      group.add(pivot);
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(0, 0, 0),
        new T.Vector3(0.14, -len * 0.35, 0.08),
        new T.Vector3(-0.12, -len * 0.72, -0.06),
        new T.Vector3(0.06, -len, 0.04),
      ]);
      put(new T.TubeGeometry(curve, 12, 0.055, 5, false), vineMat, 0, 0, 0, pivot);
      // 덩굴 잎사귀
      for (let j = 1; j <= 3; j++) {
        const lf = put(new T.SphereGeometry(0.16, 6, 5), std(0x6ac449), (j % 2 ? 0.14 : -0.14), -len * (j * 0.28), 0, pivot);
        lf.scale.set(1.2, 0.45, 0.8);
      }
      vines.push({ pivot, phase: k * 0.85 });
    }

    // 4. 거대 나무 뿌리 샘물 폭포 & 섬을 가로질러 흐르는 아마존 강 (GLSL)
    const riverMat = new T.ShaderMaterial({
      uniforms: { uSeconds: { value: 0 } },
      vertexShader: riverVertex,
      fragmentShader: riverFragment,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    });

    // 폭포 (나무 동쪽 뿌리 옹달샘에서 흘러내림)
    const fallCurve = new T.CatmullRomCurve3([
      new T.Vector3(1.25, 2.35, 0.55),
      new T.Vector3(1.85, 1.55, 0.85),
      new T.Vector3(2.25, 0.45, 1.15),
      new T.Vector3(2.55, 0.06, 1.35),
    ]);
    const waterfall = put(new T.TubeGeometry(fallCurve, 14, 0.42, 7, false), riverMat, 0, 0, 0);
    waterfall.name = 'amazon-waterfall';

    // 섬 바닥을 굽이쳐 흐르는 아마존 강 리본 (보스(17,0)와 연못(14,-11.35)을 비켜서 흐르는 평평한 리본)
    const riverPoints = [
      [2.4, 1.3], [4.6, 2.6], [7.2, 3.1], [10.4, 2.9], [13.2, 1.9], [15.4, -0.4],
    ];
    const riverCurve = new T.CatmullRomCurve3(riverPoints.map(([rx, rz]) => new T.Vector3(rx, 0.032, rz)));
    const riverSamples = 32;
    const halfW = 1.05;
    const pos = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= riverSamples; i++) {
      const u = i / riverSamples;
      const pt = riverCurve.getPoint(u);
      const tan = riverCurve.getTangent(u).normalize();
      const nx = -tan.z;
      const nz = tan.x;
      const w = halfW * (0.85 + 0.25 * Math.sin(u * Math.PI));
      pos.push(pt.x + nx * w, pt.y, pt.z + nz * w);
      pos.push(pt.x - nx * w, pt.y, pt.z - nz * w);
      uvs.push(u, 0, u, 1);
      if (i < riverSamples) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const riverGeo = new T.BufferGeometry();
    riverGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    riverGeo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    riverGeo.setIndex(indices);
    riverGeo.computeVertexNormals();
    const riverMesh = put(riverGeo, riverMat, 0, 0, 0);
    riverMesh.name = 'amazon-river';

    // 강가 이끼 바위 & 열대 고사리 장식
    const rockMat = std(0x5c6862);
    const fernMat = std(0x2f9446);
    for (let i = 0; i < 9; i++) {
      const u = 0.08 + i * 0.1;
      const pt = riverCurve.getPoint(u);
      const side = i % 2 ? 1 : -1;
      const stone = put(new T.DodecahedronGeometry(0.28 + (i % 3) * 0.08, 0), rockMat, pt.x + side * 1.15, 0.12, pt.z + side * 0.35);
      stone.scale.set(1.25, 0.55, 1.05);
      for (let f = 0; f < 3; f++) {
        const frond = put(new T.ConeGeometry(0.16, 0.65, 4), fernMat, pt.x - side * 1.18, 0.28, pt.z - side * 0.25);
        frond.name = 'amazon-fern';
        frond.rotation.set(0.55, f * 2.1 + i, 0.35);
      }
    }

    // 수관 아래 떠다니는 숲속 빛가루/반딧불 10개
    const motes = [];
    const moteMat = std(0xfff28a, { emissive: 0xffe44d, emissiveIntensity: 1.35, roughness: 0.2 });
    for (let i = 0; i < 10; i++) {
      const m = put(new T.SphereGeometry(0.065, 6, 5), moteMat, 0, 2.2, 0);
      m.name = 'amazon-firefly';
      motes.push({ mesh: m, angle: i * 0.628, r: 2.3 + (i % 4) * 0.85, baseY: 1.5 + (i % 3) * 1.3, speed: 0.45 + (i % 3) * 0.16 });
    }

    const blocks = (x, z) => Math.hypot(x - at.x, z - at.z) < 1.55;

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      riverMat.uniforms.uSeconds.value = sec;
      canopy.rotation.z = still ? 0 : Math.sin(sec * 0.65) * 0.018;
      for (const v of vines) {
        v.pivot.rotation.z = still ? 0 : Math.sin(sec * 1.35 + v.phase) * 0.095;
        v.pivot.rotation.x = still ? 0 : Math.cos(sec * 1.05 + v.phase) * 0.055;
      }
      for (const m of motes) {
        const a = m.angle + sec * m.speed;
        m.mesh.position.set(
          Math.cos(a) * m.r,
          m.baseY + (still ? 0 : Math.sin(sec * 2.1 + m.angle) * 0.45),
          Math.sin(a) * m.r
        );
      }
    }

    return { group, blocks, update };
  }

  // 아마존 살아 숨쉬는 야생동물 6종 (앵무새·큰부리새·모르포 나비·카피바라 가족·개구리·분홍 돌고래)
  function createAmazonWildlife(T, parent) {
    const group = new T.Group();
    group.name = 'amazon-wildlife';
    parent.add(group);

    const std = (color, opts = {}) => new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.72,
      metalness: opts.metalness ?? 0.06,
      flatShading: true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
    });
    const put = (geo, mat, x, y, z, into = group) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      into.add(m);
      return m;
    };

    const movers = [];

    // 1. 스칼렛 마코 앵무새 3마리 (2마리는 거대 나무 주위 상공 선회, 1마리는 가지 위 휴식)
    const redMat = std(0xe6352e);
    const blueMat = std(0x1f6feb);
    const goldMat = std(0xffcb38);
    const beakMat = std(0xfff1c9);
    const inkMat = std(0x231d28);

    for (let i = 0; i < 3; i++) {
      const bird = new T.Group();
      bird.name = 'amazon-parrot';
      group.add(bird);
      const bBody = put(new T.SphereGeometry(0.24, 8, 6), i === 1 ? blueMat : redMat, 0, 0, 0, bird);
      bBody.scale.set(0.85, 0.9, 1.35);
      put(new T.SphereGeometry(0.17, 8, 6), i === 1 ? goldMat : redMat, 0, 0.14, 0.26, bird);
      const beak = put(new T.ConeGeometry(0.065, 0.18, 5), beakMat, 0, 0.11, 0.44, bird);
      beak.rotation.x = 1.65;
      const tail = put(new T.ConeGeometry(0.08, 0.65, 5), i === 1 ? redMat : blueMat, 0, -0.05, -0.52, bird);
      tail.rotation.x = -1.45;
      const wings = [];
      for (const side of [-1, 1]) {
        const w = new T.Group();
        w.position.set(side * 0.18, 0.04, 0.02);
        bird.add(w);
        put(new T.BoxGeometry(0.46, 0.04, 0.24), i === 1 ? goldMat : blueMat, side * 0.23, 0, 0, w);
        wings.push({ w, side });
      }
      if (i < 2) {
        const radius = 4.6 + i * 1.9;
        const height = 6.2 + i * 1.4;
        const speed = 0.52 - i * 0.08;
        const offset = i * 3.1;
        movers.push((sec, still) => {
          const a = offset + sec * speed;
          const x = 6.4 + Math.cos(a) * radius;
          const z = -1.5 + Math.sin(a) * radius;
          bird.position.set(x, height + (still ? 0 : Math.sin(sec * 2.4 + offset) * 0.35), z);
          bird.rotation.y = -a;
          for (const { w, side } of wings) {
            w.rotation.z = side * (still ? 0.15 : Math.sin(sec * 9.5 + offset) * 0.58);
          }
        });
      } else {
        bird.position.set(8.6, 2.75, 0.1);
        movers.push((sec, still) => {
          bird.rotation.y = 0.65 + (still ? 0 : Math.sin(sec * 1.4) * 0.35);
          for (const { w, side } of wings) {
            w.rotation.z = side * (0.28 + (still ? 0 : Math.max(0, Math.sin(sec * 3.2)) * 0.28));
          }
        });
      }
    }

    // 2. 토코 큰부리새(투칸) 2마리
    const orangeBeak = std(0xff8c1a);
    for (const [tx, ty, tz, phase] of [[11.6, 0.35, 2.3, 0], [8.8, 0.35, -3.4, 2.2]]) {
      const toucan = new T.Group();
      toucan.name = 'amazon-toucan';
      toucan.position.set(tx, ty, tz);
      group.add(toucan);
      put(new T.SphereGeometry(0.24, 8, 6), inkMat, 0, 0.22, 0, toucan).scale.set(0.9, 1.15, 1.05);
      put(new T.SphereGeometry(0.17, 8, 6), goldMat, 0, 0.32, 0.16, toucan);
      put(new T.SphereGeometry(0.18, 8, 6), inkMat, 0, 0.48, 0.08, toucan);
      const bill = put(new T.BoxGeometry(0.11, 0.14, 0.42), orangeBeak, 0, 0.47, 0.36, toucan);
      bill.rotation.x = 0.12;
      movers.push((sec, still) => {
        toucan.position.y = ty + (still ? 0 : Math.abs(Math.sin(sec * 2.2 + phase)) * 0.12);
        toucan.rotation.y = phase + (still ? 0 : Math.sin(sec * 1.1 + phase) * 0.42);
      });
    }

    // 3. 푸른 모르포 나비 8마리 (8자 비행)
    const morphoMat = std(0x32b8ff, { emissive: 0x1e88ff, emissiveIntensity: 0.65, doubleSide: true });
    for (let i = 0; i < 8; i++) {
      const bf = new T.Group();
      bf.name = 'amazon-butterfly';
      group.add(bf);
      const lWing = put(new T.PlaneGeometry(0.22, 0.18), morphoMat, -0.11, 0, 0, bf);
      const rWing = put(new T.PlaneGeometry(0.22, 0.18), morphoMat, 0.11, 0, 0, bf);
      const cx = 9.8 + (i % 4) * 2.4;
      const cz = -4.2 + Math.floor(i / 4) * 6.8;
      const ph = i * 0.92;
      movers.push((sec, still) => {
        const t = sec * (0.9 + (i % 3) * 0.18) + ph;
        bf.position.set(
          cx + Math.sin(t) * 1.65,
          0.95 + (i % 3) * 0.45 + (still ? 0 : Math.sin(t * 2.3) * 0.32),
          cz + Math.sin(t * 2) * 0.95
        );
        bf.rotation.y = Math.cos(t) * 0.8;
        const flap = still ? 0.35 : Math.sin(sec * 16 + ph) * 0.85;
        lWing.rotation.y = flap;
        rWing.rotation.y = -flap;
      });
    }

    // 4. 카피바라 가족 2마리 (엄마 + 아기, 강가에서 유자 얹고 여유롭게 숨쉬기)
    const capyMat = std(0x9a6540);
    const capyDark = std(0x6e4429);
    const yuzuMat = std(0xffb824);
    for (const [cx, cz, scale, hasYuzu, ph] of [[12.8, 3.3, 1.0, true, 0], [13.7, 3.7, 0.62, false, 1.4]]) {
      const capy = new T.Group();
      capy.name = 'amazon-capybara';
      capy.position.set(cx, 0, cz);
      capy.rotation.y = -0.65;
      capy.scale.setScalar(scale);
      group.add(capy);
      const body = put(new T.SphereGeometry(0.45, 10, 8), capyMat, 0, 0.38, 0, capy);
      body.scale.set(0.88, 0.82, 1.38);
      const head = put(new T.BoxGeometry(0.42, 0.36, 0.56), capyMat, 0, 0.56, 0.56, capy);
      put(new T.BoxGeometry(0.32, 0.16, 0.12), capyDark, 0, 0.48, 0.84, capy);
      for (const side of [-1, 1]) {
        put(new T.SphereGeometry(0.075, 6, 5), capyDark, side * 0.2, 0.74, 0.42, capy);
        put(new T.SphereGeometry(0.045, 6, 5), inkMat, side * 0.19, 0.61, 0.68, capy);
        put(new T.CylinderGeometry(0.09, 0.1, 0.24, 6), capyDark, side * 0.24, 0.12, 0.32, capy);
        put(new T.CylinderGeometry(0.09, 0.1, 0.24, 6), capyDark, side * 0.24, 0.12, -0.32, capy);
      }
      if (hasYuzu) {
        put(new T.SphereGeometry(0.11, 8, 6), yuzuMat, 0, 0.82, 0.54, capy);
        put(new T.BoxGeometry(0.08, 0.03, 0.04), std(0x3a9442), 0.05, 0.93, 0.54, capy);
      }
      movers.push((sec, still) => {
        body.scale.y = 0.82 + (still ? 0 : Math.sin(sec * 2.1 + ph) * 0.04);
        head.rotation.x = still ? 0 : Math.sin(sec * 1.4 + ph) * 0.08;
      });
    }

    // 5. 청개구리 3마리 (강가 바위 위에서 가끔 폴짝)
    const frogMat = std(0x4ed954);
    for (const [fx, fz, ph] of [[10.4, 2.2, 0.3], [14.8, 1.5, 2.1], [16.5, -2.5, 4.4]]) {
      const frog = new T.Group();
      frog.name = 'amazon-frog';
      frog.position.set(fx, 0.12, fz);
      group.add(frog);
      put(new T.SphereGeometry(0.14, 8, 6), frogMat, 0, 0.08, 0, frog).scale.set(1.1, 0.8, 1.15);
      for (const side of [-1, 1]) {
        put(new T.SphereGeometry(0.055, 6, 5), goldMat, side * 0.08, 0.17, 0.08, frog);
        put(new T.SphereGeometry(0.025, 5, 4), inkMat, side * 0.08, 0.18, 0.12, frog);
      }
      movers.push((sec, still) => {
        const cycle = (sec * 0.55 + ph) % 1;
        const hop = !still && cycle < 0.25 ? Math.sin((cycle / 0.25) * Math.PI) * 0.34 : 0;
        frog.position.y = 0.12 + hop;
      });
    }

    // 6. 아마존 분홍 강돌고래(보토) — 연꽃 옆 수면 위로 우아하게 점프
    const dolphin = new T.Group();
    dolphin.name = 'amazon-dolphin';
    group.add(dolphin);
    const pinkMat = std(0xff9eb8, { roughness: 0.42 });
    const dBody = put(new T.SphereGeometry(0.36, 10, 8), pinkMat, 0, 0, 0, dolphin);
    dBody.scale.set(0.75, 0.82, 2.15);
    const snout = put(new T.ConeGeometry(0.11, 0.48, 6), pinkMat, 0, -0.04, 0.86, dolphin);
    snout.rotation.x = Math.PI / 2;
    const fluke = put(new T.BoxGeometry(0.68, 0.06, 0.28), pinkMat, 0, 0.04, -0.82, dolphin);
    fluke.rotation.x = 0.18;
    put(new T.ConeGeometry(0.14, 0.34, 5), pinkMat, 0, 0.32, -0.1, dolphin).rotation.x = -0.45;
    movers.push((sec, still) => {
      const cyc = (sec * 0.34) % 1;
      const arch = !still && cyc < 0.45 ? cyc / 0.45 : -1;
      if (arch < 0) {
        dolphin.position.set(21.4, -1.35, -8.0);
        dolphin.rotation.set(0, 0.6, 0);
      } else {
        const y = -1.15 + Math.sin(arch * Math.PI) * 1.55;
        const z = -9.6 + arch * 3.2;
        dolphin.position.set(21.4 + Math.sin(arch * Math.PI) * 0.5, y, z);
        dolphin.rotation.set((0.5 - arch) * 1.15, 0.15, 0);
      }
    });

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      for (const step of movers) step(sec, still);
    }

    return { group, update };
  }

  // 아마존 정글 수호수 보스 (황금 재규어·덩굴 갈기 수호수)
  function createAmazonBoss(T, root) {
    root.name = 'amazon-jungle-boss';
    const body = new T.Group();
    root.add(body);

    const std = (color, opts = {}) => new T.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.72,
      metalness: opts.metalness ?? 0.08,
      flatShading: true,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
    });
    const put = (geo, m, x, y, z, into = body) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      into.add(o);
      return o;
    };

    const fur = std(0xe8a43a);
    const spot = std(0x52311d);
    const vine = std(0x2d8f46);
    const bloom = std(0xff6b96, { emissive: 0xc92c58, emissiveIntensity: 0.35 });
    const eye = std(0xffe44d, { emissive: 0xffb312, emissiveIntensity: 1.25 });

    const torso = put(new T.DodecahedronGeometry(0.84, 1), fur, 0, 0.92, 0);
    torso.scale.set(0.95, 0.88, 1.25);
    // 재규어 반점
    for (const [sx, sy, sz] of [[0.62, 1.05, 0.22], [-0.62, 0.98, -0.18], [0.48, 1.15, -0.45], [-0.52, 0.85, 0.38]]) {
      put(new T.SphereGeometry(0.16, 6, 5), spot, sx, sy, sz);
    }
    // 덩굴 갈기 + 열대 꽃
    for (let k = 0; k < 8; k++) {
      const a = k * (Math.PI * 2 / 8);
      put(new T.DodecahedronGeometry(0.28, 0), vine, Math.cos(a) * 0.62, 1.38 + Math.sin(a) * 0.34, 0.45);
      if (k % 2 === 0) put(new T.OctahedronGeometry(0.14, 0), bloom, Math.cos(a) * 0.78, 1.42 + Math.sin(a) * 0.38, 0.56);
    }
    // 머리
    const head = new T.Group();
    head.position.set(0, 1.48, 0.68);
    body.add(head);
    put(new T.DodecahedronGeometry(0.48, 1), fur, 0, 0, 0, head);
    put(new T.BoxGeometry(0.42, 0.24, 0.36), std(0xf7d288), 0, -0.1, 0.36, head);
    put(new T.SphereGeometry(0.09, 6, 5), spot, 0, -0.02, 0.54, head);
    for (const side of [-1, 1]) {
      put(new T.ConeGeometry(0.14, 0.28, 5), fur, side * 0.32, 0.42, -0.04, head).rotation.z = -side * 0.35;
      put(new T.SphereGeometry(0.095, 7, 5), eye, side * 0.2, 0.1, 0.41, head);
      put(new T.CylinderGeometry(0.18, 0.22, 0.55, 6), fur, side * 0.48, 0.28, 0.42);
      put(new T.CylinderGeometry(0.18, 0.22, 0.55, 6), fur, side * 0.48, 0.28, -0.42);
    }

    // 길게 흔들리는 꼬리
    const tail = new T.Group();
    tail.name = 'jungle-boss-tail';
    tail.position.set(0, 0.85, -0.92);
    body.add(tail);
    put(new T.CylinderGeometry(0.12, 0.16, 0.95, 6), fur, 0, 0.15, -0.45, tail).rotation.x = 1.25;
    put(new T.SphereGeometry(0.22, 7, 5), vine, 0, 0.42, -0.92, tail);

    function update(now, still = false) {
      const sec = still ? 0 : now / 1000;
      body.position.y = still ? 0 : Math.sin(sec * 2.5) * 0.12;
      head.rotation.y = still ? 0 : Math.sin(sec * 1.4) * 0.22;
      tail.rotation.y = still ? 0 : Math.sin(sec * 3.1) * 0.45;
    }

    return { root, body, tail, update };
  }

  const api = { createAmazonGreatTree, createAmazonWildlife, createAmazonBoss };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AmazonRainforest = api;
  root.createAmazonGreatTree = createAmazonGreatTree;
  root.createAmazonWildlife = createAmazonWildlife;
  root.createAmazonBoss = createAmazonBoss;
})(typeof globalThis !== 'undefined' ? globalThis : this);
