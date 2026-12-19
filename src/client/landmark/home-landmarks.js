// MAP-RENEWAL-01: Three.js home island 3D landmark & living wildlife renewal.
// Brings 꾸익 섬's outer hills, orchard ridge, and harbor bluff to life with 4 iconic
// 3D landmarks (Breeze Windmill, Starlight Lookout Gazebo, Blossom Orchard Arch,
// Harbor Beacon Lighthouse) plus gliding seagulls, meadow butterflies, and pond ducks.
// All primitives share cached unit geometries to stay well under the scene geometry budget.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.HomeLandmarks = make();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const spots = Object.freeze([
    { id: 'landmark:home-windmill', name: '바람개비 풍차', x: 35, z: -25 },
    { id: 'landmark:home-gazebo', name: '별빛 전망대', x: -8, z: 38 },
    { id: 'landmark:home-orchard-arch', name: '꽃 아치 고원', x: -31, z: -6.5 },
    { id: 'landmark:home-harbor-lighthouse', name: '절벽 등대', x: 43, z: -17 }
  ].map(Object.freeze));

  function makePalette(T) {
    const geos = new Map();
    const mats = new Map();
    const geo = (key, create) => {
      if (!geos.has(key)) geos.set(key, create());
      return geos.get(key);
    };
    const mat = (hex, opts = {}) => {
      const k = hex + '|' + (opts.roughness ?? 0.85) + '|' + (opts.metalness ?? 0) + '|' + (opts.emissive ?? 0) + '|' + (opts.emissiveIntensity ?? 0) + '|' + (opts.opacity ?? 1) + '|' + (opts.side ?? 0);
      if (!mats.has(k)) {
        const cfg = { color: hex, roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0 };
        if (opts.emissive != null) {
          cfg.emissive = opts.emissive;
          cfg.emissiveIntensity = opts.emissiveIntensity ?? 0.6;
        }
        if (opts.opacity != null && opts.opacity < 1) {
          cfg.transparent = true;
          cfg.opacity = opts.opacity;
          cfg.depthWrite = false;
        }
        if (opts.side != null) cfg.side = opts.side;
        mats.set(k, new T.MeshStandardMaterial(cfg));
      }
      return mats.get(k);
    };

    const gBox = () => geo('box', () => new T.BoxGeometry(1, 1, 1));
    const gCyl = () => geo('cyl', () => new T.CylinderGeometry(1, 1, 1, 12));
    const gTaper = () => geo('taper', () => new T.CylinderGeometry(0.68, 1, 1, 12));
    const gCone = () => geo('cone', () => new T.ConeGeometry(1, 1, 12));
    const gOct = () => geo('oct', () => new T.CylinderGeometry(1, 1, 1, 8));
    const gSphere = () => geo('sphere', () => new T.SphereGeometry(1, 10, 8));
    const gTorus = () => geo('torus', () => new T.TorusGeometry(1, 0.14, 7, 18));
    const gDodeca = () => geo('dodeca', () => new T.DodecahedronGeometry(1, 0));

    function add(parent, geometry, color, x, y, z, sx, sy, sz, opts) {
      const m = new T.Mesh(geometry, mat(color, opts));
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      if (!opts || opts.castShadow !== false) m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    return { add, gBox, gCyl, gTaper, gCone, gOct, gSphere, gTorus, gDodeca, mat };
  }

  function buildWindmill(T, p, x, y, z) {
    const g = new T.Group();
    g.name = 'landmark:home-windmill';
    g.position.set(x, y, z);
    g.rotation.y = -0.58;

    // Terraced stone foundation & pavers
    p.add(g, p.gOct(), 0x9b9282, 0, 0.28, 0, 3.35, 0.72, 3.35);
    p.add(g, p.gOct(), 0xb6ab96, 0, 0.72, 0, 2.9, 0.34, 2.9);

    // Tapered stone-and-stucco tower body
    p.add(g, p.gTaper(), 0x8f8679, 0, 2.3, 0, 2.45, 3.1, 2.45);
    p.add(g, p.gTaper(), 0xf6ebd6, 0, 5.45, 0, 1.98, 4.1, 1.98, { roughness: 0.9 });
    // Timber collar bands
    p.add(g, p.gTorus(), 0x734d34, 0, 3.85, 0, 1.92, 1.92, 0.9).rotation.x = Math.PI / 2;
    p.add(g, p.gTorus(), 0x734d34, 0, 7.35, 0, 1.48, 1.48, 0.85).rotation.x = Math.PI / 2;

    // Wrap-around wooden balcony deck & posts
    p.add(g, p.gOct(), 0x8f6241, 0, 3.62, 0, 2.55, 0.2, 2.55);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.add(g, p.gCyl(), 0x6f482e, Math.cos(a) * 2.38, 4.1, Math.sin(a) * 2.38, 0.08, 0.85, 0.08);
    }
    p.add(g, p.gTorus(), 0x9d6c47, 0, 4.48, 0, 2.38, 2.38, 0.65).rotation.x = Math.PI / 2;

    // Conical terracotta roof + brass spire
    p.add(g, p.gCone(), 0xc85d41, 0, 8.95, 0, 2.08, 3.15, 2.08, { roughness: 0.78 });
    p.add(g, p.gSphere(), 0xe8b954, 0, 10.62, 0, 0.24, 0.24, 0.24, { metalness: 0.4, roughness: 0.35 });
    p.add(g, p.gCyl(), 0xe8b954, 0, 11.1, 0, 0.05, 0.85, 0.05, { metalness: 0.4, roughness: 0.35 });

    // Timber arched door & glowing cottage windows
    p.add(g, p.gBox(), 0x6e472d, 0, 1.62, 2.18, 0.95, 1.55, 0.22);
    p.add(g, p.gSphere(), 0x6e472d, 0, 2.38, 2.18, 0.48, 0.42, 0.14);
    for (const [wx, wy, wz, ry] of [
      [0, 5.55, 1.72, 0],
      [1.68, 5.55, 0, Math.PI / 2],
      [-1.68, 5.55, 0, -Math.PI / 2],
      [0, 5.55, -1.72, Math.PI]
    ]) {
      const win = p.add(g, p.gBox(), 0xffe296, wx, wy, wz, 0.54, 0.76, 0.16, {
        emissive: 0xffb84a, emissiveIntensity: 0.85, roughness: 0.3
      });
      win.rotation.y = ry;
    }

    // Rotating 4-blade wooden lattice sail hub
    const sailHub = new T.Group();
    sailHub.name = 'home-windmill-sails';
    sailHub.position.set(0, 7.62, 1.82);
    p.add(sailHub, p.gCyl(), 0x5c3c26, 0, 0, -0.25, 0.3, 0.9, 0.3).rotation.x = Math.PI / 2;
    p.add(sailHub, p.gSphere(), 0xe2b355, 0, 0, 0.22, 0.34, 0.34, 0.28, { metalness: 0.35, roughness: 0.4 });
    for (let i = 0; i < 4; i++) {
      const arm = new T.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      p.add(arm, p.gBox(), 0x6e462a, 0, 2.65, 0, 0.16, 5.2, 0.14);
      p.add(arm, p.gBox(), 0xfcf2db, 0.56, 3.05, 0.04, 0.96, 3.85, 0.06, { roughness: 0.92 });
      for (let r = 0; r < 4; r++) {
        p.add(arm, p.gBox(), 0x8a5b38, 0.52, 1.55 + r * 1.0, 0.08, 1.04, 0.08, 0.08);
      }
      sailHub.add(arm);
    }
    g.add(sailHub);

    // Colorful wildflower ring around the windmill hill
    const flowerColors = [0xff7f8a, 0xffd25a, 0xc49bff, 0x7fd4ff, 0xffa66b];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 3.85 + (i % 2) * 0.65;
      p.add(g, p.gSphere(), 0x5d9a4a, Math.cos(a) * r, 0.16, Math.sin(a) * r, 0.36, 0.24, 0.36);
      p.add(g, p.gSphere(), flowerColors[i % flowerColors.length], Math.cos(a) * r, 0.38, Math.sin(a) * r, 0.2, 0.18, 0.2);
    }

    return { group: g, sailHub };
  }

  function buildGazebo(T, p, x, y, z) {
    const g = new T.Group();
    g.name = 'landmark:home-gazebo';
    g.position.set(x, y, z);

    // Stepped octagonal stone floor
    p.add(g, p.gOct(), 0xb9b09e, 0, 0.18, 0, 3.05, 0.36, 3.05);
    p.add(g, p.gOct(), 0xd7cebd, 0, 0.42, 0, 2.65, 0.2, 2.65);

    // 6 cream-wood pillars + curved railings + hanging glowing lanterns
    const lanterns = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * 2.25;
      const pz = Math.sin(a) * 2.25;
      p.add(g, p.gCyl(), 0xf6eedf, px, 1.9, pz, 0.13, 2.85, 0.13);
      p.add(g, p.gBox(), 0xe6dac4, px, 0.62, pz, 0.36, 0.26, 0.36);
      const lantern = new T.Group();
      lantern.position.set(px * 0.92, 3.18, pz * 0.92);
      p.add(lantern, p.gCyl(), 0x5c4433, 0, -0.14, 0, 0.02, 0.28, 0.02);
      p.add(lantern, p.gSphere(), 0xffe49c, 0, -0.38, 0, 0.22, 0.26, 0.22, {
        emissive: 0xffb347, emissiveIntensity: 0.95, roughness: 0.25
      });
      g.add(lantern);
      lanterns.push(lantern);
    }

    // Mint-copper domed pagoda roof & gold spire
    p.add(g, p.gTorus(), 0xe5d7be, 0, 3.35, 0, 2.35, 2.35, 0.9).rotation.x = Math.PI / 2;
    p.add(g, p.gCone(), 0x62a898, 0, 4.35, 0, 3.15, 1.85, 3.15, { roughness: 0.55, metalness: 0.18 });
    p.add(g, p.gCone(), 0x7ac0ae, 0, 5.25, 0, 1.55, 1.15, 1.55, { roughness: 0.5, metalness: 0.2 });
    p.add(g, p.gSphere(), 0xf2c95c, 0, 5.95, 0, 0.22, 0.22, 0.22, { emissive: 0xf2b749, emissiveIntensity: 0.45, metalness: 0.4 });

    // Cozy inner wooden bench
    p.add(g, p.gBox(), 0xa97249, 0, 0.85, -1.15, 1.75, 0.14, 0.55);
    p.add(g, p.gBox(), 0x8b5b38, 0, 1.22, -1.38, 1.75, 0.52, 0.12);

    return { group: g, lanterns };
  }

  function buildOrchardArch(T, p, x, y, z) {
    const g = new T.Group();
    g.name = 'landmark:home-orchard-arch';
    g.position.set(x, y, z);

    // Timber pergola columns & crossbeams
    for (const sx of [-1.85, 1.85]) {
      for (const sz of [-0.95, 0.95]) {
        p.add(g, p.gCyl(), 0x8a5b3b, sx, 1.55, sz, 0.14, 3.1, 0.14);
      }
      p.add(g, p.gBox(), 0x9c6844, sx, 3.05, 0, 0.22, 0.2, 2.45);
    }
    for (let i = -2; i <= 2; i++) {
      p.add(g, p.gBox(), 0xa9744d, 0, 3.22, i * 0.48, 4.4, 0.16, 0.16);
    }

    // Lush cherry-blossom & leaf canopy clusters draped over the arch
    const blossomPalette = [0xffb7cc, 0xffd1df, 0xfff0f5, 0x7cb868];
    for (let i = 0; i < 16; i++) {
      const u = (i / 15) * 2 - 1;
      const bx = u * 2.15;
      const by = 3.36 + (1 - u * u) * 0.48 + (i % 2) * 0.14;
      const bz = ((i % 3) - 1) * 0.68;
      p.add(g, p.gSphere(), blossomPalette[i % blossomPalette.length], bx, by, bz, 0.62, 0.44, 0.58);
    }

    // Cute striped honeybee hive box beside the pergola
    p.add(g, p.gBox(), 0xd8a852, 2.75, 0.45, 0.5, 0.72, 0.68, 0.72);
    p.add(g, p.gBox(), 0x8f5b32, 2.75, 0.9, 0.5, 0.86, 0.18, 0.86);
    p.add(g, p.gBox(), 0x4b3322, 2.75, 0.38, 0.88, 0.26, 0.12, 0.08);

    // Animated honeybees & drifting blossom petals
    const bees = [];
    for (let i = 0; i < 4; i++) {
      const bee = new T.Group();
      p.add(bee, p.gSphere(), 0xffd23f, 0, 0, 0, 0.09, 0.07, 0.12);
      p.add(bee, p.gSphere(), 0x2c221b, 0, 0, -0.02, 0.095, 0.075, 0.045);
      p.add(bee, p.gSphere(), 0xffffff, 0.07, 0.06, 0, 0.08, 0.02, 0.05, { opacity: 0.75, castShadow: false });
      p.add(bee, p.gSphere(), 0xffffff, -0.07, 0.06, 0, 0.08, 0.02, 0.05, { opacity: 0.75, castShadow: false });
      g.add(bee);
      bees.push({ node: bee, phase: i * 1.57, radius: 0.65 + (i % 2) * 0.35 });
    }

    return { group: g, bees };
  }

  function buildLighthouse(T, p, x, y, z) {
    const g = new T.Group();
    g.name = 'landmark:home-harbor-lighthouse';
    g.position.set(x, y, z);

    // Coastal basalt rock plinth
    p.add(g, p.gDodeca(), 0x767a7e, 0, 0.25, 0, 2.35, 0.95, 2.35);

    // Red-and-ivory striped tapered tower tiers
    const tiers = [
      { y: 1.45, r: 1.55, h: 1.9, c: 0xd94d42 },
      { y: 3.3, r: 1.32, h: 1.85, c: 0xfff8eb },
      { y: 5.1, r: 1.1, h: 1.8, c: 0xd94d42 },
      { y: 6.8, r: 0.92, h: 1.65, c: 0xfff8eb }
    ];
    for (const t of tiers) {
      p.add(g, p.gTaper(), t.c, 0, t.y, 0, t.r, t.h, t.r, { roughness: 0.72 });
    }

    // Gallery deck, glass lantern chamber & crimson cap
    p.add(g, p.gCyl(), 0x454f59, 0, 7.72, 0, 1.24, 0.22, 1.24, { metalness: 0.3 });
    p.add(g, p.gTorus(), 0x454f59, 0, 8.15, 0, 1.18, 1.18, 0.55, { metalness: 0.3 }).rotation.x = Math.PI / 2;
    p.add(g, p.gCyl(), 0xfff0ad, 0, 8.45, 0, 0.78, 1.15, 0.78, {
      emissive: 0xffd266, emissiveIntensity: 1.1, roughness: 0.2
    });
    p.add(g, p.gCone(), 0xc43c35, 0, 9.55, 0, 1.05, 1.25, 1.05, { roughness: 0.6 });
    p.add(g, p.gSphere(), 0xf4c855, 0, 10.22, 0, 0.18, 0.18, 0.18, { metalness: 0.45 });

    // Rotating translucent golden beacon beam
    const beacon = new T.Group();
    beacon.name = 'home-lighthouse-beam';
    beacon.position.set(0, 8.45, 0);
    for (const dir of [-1, 1]) {
      const cone = p.add(beacon, p.gCone(), 0xffe999, dir * 4.2, 0, 0, 1.65, 8.2, 1.65, {
        emissive: 0xffd466, emissiveIntensity: 0.7, opacity: 0.22, castShadow: false
      });
      cone.rotation.z = dir * (Math.PI / 2);
    }
    g.add(beacon);

    return { group: g, beacon };
  }

  function buildWildlife(T, p, H) {
    const g = new T.Group();
    g.name = 'home-wildlife';

    // 6 soaring harbor seagulls gliding above the east dock & shore
    const seagulls = [];
    for (let i = 0; i < 6; i++) {
      const bird = new T.Group();
      bird.name = 'home-seagull-' + i;
      p.add(bird, p.gSphere(), 0xffffff, 0, 0, 0, 0.16, 0.12, 0.34, { castShadow: false });
      p.add(bird, p.gCone(), 0xf4a43b, 0, 0, 0.38, 0.06, 0.16, 0.06, { castShadow: false }).rotation.x = Math.PI / 2;
      const lw = p.add(bird, p.gBox(), 0xf5f7fa, -0.36, 0.03, 0, 0.62, 0.04, 0.18, { castShadow: false });
      const rw = p.add(bird, p.gBox(), 0xf5f7fa, 0.36, 0.03, 0, 0.62, 0.04, 0.18, { castShadow: false });
      g.add(bird);
      seagulls.push({
        node: bird, lw, rw,
        cx: 28 + (i % 3) * 5,
        cz: -8 + (i % 2) * 14,
        rx: 7.5 + (i % 3) * 2.5,
        rz: 6.5 + (i % 2) * 3.0,
        alt: 9.5 + (i % 3) * 1.9,
        speed: 0.26 + (i % 3) * 0.06,
        phase: i * 1.05
      });
    }

    // 8 pastel meadow butterflies dancing over outer meadows & flower fields
    const butterflies = [];
    const bfSpots = [
      [18, 22, 0xff9ec4], [24, 18, 0xffe066], [8, 30, 0x8fd6ff], [-18, 24, 0xd4a5ff],
      [-28, -4, 0xffb3c6], [30, -20, 0xffe680], [-4, 34, 0x99f0d0], [14, 12, 0xffb580]
    ];
    bfSpots.forEach(([bx, bz, col], i) => {
      const bf = new T.Group();
      bf.name = 'home-butterfly-' + i;
      const lw = p.add(bf, p.gSphere(), col, -0.1, 0, 0, 0.13, 0.03, 0.16, { castShadow: false });
      const rw = p.add(bf, p.gSphere(), col, 0.1, 0, 0, 0.13, 0.03, 0.16, { castShadow: false });
      const baseY = (H && H.heightAt ? H.heightAt(bx, bz) : 0) + 1.15;
      bf.position.set(bx, baseY, bz);
      g.add(bf);
      butterflies.push({ node: bf, lw, rw, bx, bz, baseY, phase: i * 0.85 });
    });

    // 3 cute bobbing ducks swimming in the fishing pond (center: 14, -11.35)
    const ducks = [];
    for (let i = 0; i < 3; i++) {
      const duck = new T.Group();
      duck.name = 'home-pond-duck-' + i;
      const bodyCol = i === 0 ? 0xfff5d6 : i === 1 ? 0xffe270 : 0xf7eee0;
      p.add(duck, p.gSphere(), bodyCol, 0, 0.12, 0, 0.22, 0.16, 0.28);
      p.add(duck, p.gSphere(), i === 0 ? 0x3a7d5c : bodyCol, 0, 0.28, 0.18, 0.13, 0.13, 0.13);
      p.add(duck, p.gBox(), 0xf49438, 0, 0.26, 0.31, 0.09, 0.05, 0.1);
      g.add(duck);
      ducks.push({ node: duck, phase: (i / 3) * Math.PI * 2, rx: 1.25 - i * 0.18, rz: 0.72 - i * 0.1 });
    }

    return { group: g, seagulls, butterflies, ducks };
  }

  function build(T, parent, H) {
    const group = new T.Group();
    group.name = 'home-landmarks-root';
    const p = makePalette(T);
    const yAt = (x, z) => (H && typeof H.heightAt === 'function' ? H.heightAt(x, z) : 0);

    const windmill = buildWindmill(T, p, spots[0].x, yAt(spots[0].x, spots[0].z), spots[0].z);
    const gazebo = buildGazebo(T, p, spots[1].x, yAt(spots[1].x, spots[1].z), spots[1].z);
    const orchard = buildOrchardArch(T, p, spots[2].x, yAt(spots[2].x, spots[2].z), spots[2].z);
    const lighthouse = buildLighthouse(T, p, spots[3].x, yAt(spots[3].x, spots[3].z), spots[3].z);
    const wildlife = buildWildlife(T, p, H);

    group.add(windmill.group, gazebo.group, orchard.group, lighthouse.group, wildlife.group);
    if (parent) parent.add(group);

    function animate(tMs, reduced) {
      const s = reduced ? 0 : (tMs || 0) * 0.001;
      // Windmill sail gentle rotation
      windmill.sailHub.rotation.z = -s * 0.55;
      // Lighthouse beacon steady sweep
      lighthouse.beacon.rotation.y = s * 0.42;
      // Gazebo lanterns gentle breeze sway
      for (let i = 0; i < gazebo.lanterns.length; i++) {
        gazebo.lanterns[i].rotation.z = Math.sin(s * 1.4 + i * 1.1) * 0.09;
      }
      // Orchard honeybees figure-8 hover around the hive
      for (const b of orchard.bees) {
        const a = s * 2.2 + b.phase;
        b.node.position.set(
          2.75 + Math.cos(a) * b.radius,
          1.35 + Math.sin(a * 2) * 0.22,
          0.5 + Math.sin(a) * b.radius
        );
        b.node.rotation.y = -a;
      }
      // Harbor seagulls soaring overhead
      for (const gObj of wildlife.seagulls) {
        const a = s * gObj.speed + gObj.phase;
        const nx = gObj.cx + Math.cos(a) * gObj.rx;
        const nz = gObj.cz + Math.sin(a) * gObj.rz;
        const ny = gObj.alt + Math.sin(a * 2.2) * 0.65;
        gObj.node.position.set(nx, ny, nz);
        gObj.node.rotation.y = Math.atan2(-Math.sin(a) * gObj.rx, Math.cos(a) * gObj.rz);
        const flap = Math.sin(s * 5.2 + gObj.phase) * 0.34;
        gObj.lw.rotation.z = flap;
        gObj.rw.rotation.z = -flap;
      }
      // Meadow butterflies fluttering
      for (const bf of wildlife.butterflies) {
        const a = s * 1.6 + bf.phase;
        bf.node.position.set(
          bf.bx + Math.sin(a) * 1.15,
          bf.baseY + Math.sin(a * 2.7) * 0.32,
          bf.bz + Math.cos(a * 0.85) * 1.15
        );
        const flap = Math.sin(s * 14 + bf.phase) * 0.68;
        bf.lw.rotation.z = flap;
        bf.rw.rotation.z = -flap;
      }
      // Fishing pond ducks swimming calmly
      for (const d of wildlife.ducks) {
        const a = s * 0.35 + d.phase;
        d.node.position.set(14 + Math.cos(a) * d.rx, 0.02 + Math.sin(s * 3 + d.phase) * 0.02, -11.35 + Math.sin(a) * d.rz);
        d.node.rotation.y = Math.atan2(-Math.sin(a) * d.rx, Math.cos(a) * d.rz);
      }
    }

    animate(0, false);
    return { group, spots, animate };
  }

  return { spots, build };
});
