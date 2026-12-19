// MAP-RENEWAL-01 + REALISM-01: Blender-grade Three.js architectural landmarks & living wildlife
// for 꾸익 섬. Features procedural masonry/plaster/wood/tile CanvasTextures, smooth LatheGeometry
// architectural silhouettes, deep slope-embedded stone plinths (zero floating foundations on hills),
// terrain-conforming delicate multi-petal wildflowers, and lively harbor/meadow wildlife.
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

  function seeded(seed) {
    let s = (seed >>> 0) || 1;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeSurfaceTextures(T) {
    const cache = new Map();
    if (typeof document === 'undefined') return () => null;
    function makeTex(key, size, repeatX, repeatY, draw) {
      if (cache.has(key)) return cache.get(key);
      try {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        if (!g) return null;
        draw(g, size, seeded(key.length * 997 + 13));
        const tex = new T.CanvasTexture(c);
        tex.colorSpace = T.SRGBColorSpace;
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        cache.set(key, tex);
        return tex;
      } catch {
        return null;
      }
    }
    return kind => {
      if (kind === 'stone') {
        return makeTex('hl-stone', 256, 3, 2, (g, s, rand) => {
          g.fillStyle = '#8b8378';
          g.fillRect(0, 0, s, s);
          const rows = 8;
          const rh = s / rows;
          for (let r = 0; r < rows; r++) {
            let x = (r % 2) * -18;
            while (x < s) {
              const bw = 34 + Math.floor(rand() * 28);
              const shade = 128 + Math.floor(rand() * 42);
              const warm = Math.floor(rand() * 14);
              g.fillStyle = `rgb(${shade + warm},${shade + 4},${shade - 6})`;
              g.fillRect(x + 2, r * rh + 2, bw - 3, rh - 3);
              g.strokeStyle = 'rgba(58,52,46,0.55)';
              g.lineWidth = 2;
              g.strokeRect(x + 2, r * rh + 2, bw - 3, rh - 3);
              x += bw;
            }
          }
        });
      }
      if (kind === 'plaster') {
        return makeTex('hl-plaster', 256, 2, 2, (g, s, rand) => {
          g.fillStyle = '#f3e9d6';
          g.fillRect(0, 0, s, s);
          for (let i = 0; i < 650; i++) {
            const v = 225 + Math.floor(rand() * 26);
            g.fillStyle = `rgba(${v},${v - 9},${v - 22},0.35)`;
            g.fillRect(rand() * s, rand() * s, 3 + rand() * 8, 2 + rand() * 5);
          }
        });
      }
      if (kind === 'wood') {
        return makeTex('hl-wood', 256, 2, 2, (g, s, rand) => {
          g.fillStyle = '#845838';
          g.fillRect(0, 0, s, s);
          for (let y = 0; y < s; y += 6) {
            const d = Math.floor((rand() - 0.5) * 24);
            g.fillStyle = `rgb(${128 + d},${84 + Math.floor(d * 0.7)},${52 + Math.floor(d * 0.5)})`;
            g.fillRect(0, y, s, 6);
            g.fillStyle = 'rgba(42,24,12,0.22)';
            g.fillRect(0, y + 5, s, 1);
          }
        });
      }
      if (kind === 'roof') {
        return makeTex('hl-roof', 256, 4, 3, (g, s, rand) => {
          g.fillStyle = '#b9533a';
          g.fillRect(0, 0, s, s);
          const rows = 8;
          const rh = s / rows;
          for (let r = 0; r < rows; r++) {
            for (let x = (r % 2) * -16; x < s; x += 32) {
              const d = Math.floor((rand() - 0.5) * 26);
              g.fillStyle = `rgb(${188 + d},${88 + Math.floor(d * 0.6)},${60 + Math.floor(d * 0.5)})`;
              g.beginPath();
              g.arc(x + 16, r * rh + rh * 0.6, 16, 0, Math.PI);
              g.fill();
              g.strokeStyle = 'rgba(72,28,18,0.38)';
              g.lineWidth = 1.5;
              g.stroke();
            }
          }
        });
      }
      return null;
    };
  }

  function makePalette(T) {
    const geos = new Map();
    const mats = new Map();
    const texFor = makeSurfaceTextures(T);
    const geo = (key, create) => {
      if (!geos.has(key)) geos.set(key, create());
      return geos.get(key);
    };
    const mat = (hex, opts = {}) => {
      const k = hex + '|' + (opts.tex ?? '') + '|' + (opts.roughness ?? 0.82) + '|' + (opts.metalness ?? 0) + '|' + (opts.emissive ?? 0) + '|' + (opts.emissiveIntensity ?? 0) + '|' + (opts.opacity ?? 1);
      if (!mats.has(k)) {
        const map = opts.tex ? texFor(opts.tex) : null;
        const cfg = {
          color: map && opts.tint == null ? 0xffffff : hex,
          roughness: opts.roughness ?? 0.82,
          metalness: opts.metalness ?? 0,
        };
        if (map) cfg.map = map;
        if (opts.emissive != null) {
          cfg.emissive = opts.emissive;
          cfg.emissiveIntensity = opts.emissiveIntensity ?? 0.6;
        }
        if (opts.opacity != null && opts.opacity < 1) {
          cfg.transparent = true;
          cfg.opacity = opts.opacity;
          cfg.depthWrite = false;
        }
        mats.set(k, new T.MeshStandardMaterial(cfg));
      }
      return mats.get(k);
    };

    const gBox = () => geo('box', () => new T.BoxGeometry(1, 1, 1));
    const gCyl = () => geo('cyl', () => new T.CylinderGeometry(1, 1, 1, 16));
    const gTaper = () => geo('taper', () => new T.CylinderGeometry(0.68, 1, 1, 18));
    const gCone = () => geo('cone', () => new T.ConeGeometry(1, 1, 18));
    const gOct = () => geo('oct', () => new T.CylinderGeometry(1, 1, 1, 12));
    const gSphere = () => geo('sphere', () => new T.SphereGeometry(1, 12, 9));
    const gTorus = () => geo('torus', () => new T.TorusGeometry(1, 0.14, 8, 22));
    const gDodeca = () => geo('dodeca', () => new T.DodecahedronGeometry(1, 1));
    const gLathe = (key, pts, seg = 22) => geo('la:' + key, () => {
      const g = new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);
      g.computeVertexNormals();
      return g;
    });

    function add(parent, geometry, color, x, y, z, sx, sy, sz, opts) {
      const m = new T.Mesh(geometry, mat(color, opts));
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      if (!opts || opts.castShadow !== false) m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    return { add, gBox, gCyl, gTaper, gCone, gOct, gSphere, gTorus, gDodeca, gLathe };
  }

  // Delicate, botanical multi-petal wildflower tuft grounded directly on the terrain slope.
  function addWildflowerCluster(T, p, parent, wx, wy, wz, colorHex, seedVal) {
    const tuft = new T.Group();
    tuft.name = 'home-windmill-flower';
    tuft.position.set(wx, wy, wz);
    parent.add(tuft);

    // 4 slender radiating grass leaves at the base
    for (let i = 0; i < 4; i++) {
      const a = seedVal + (i * Math.PI) / 2;
      const blade = p.add(tuft, p.gCone(), 0x5c9448, Math.cos(a) * 0.09, 0.1, Math.sin(a) * 0.09, 0.032, 0.24, 0.032, { castShadow: false });
      blade.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    }
    // 2 delicate stems with 5-petal blossoms + golden center
    for (let s = 0; s < 2; s++) {
      const sa = seedVal * 1.7 + s * 2.4;
      const sx = Math.cos(sa) * 0.08;
      const sz = Math.sin(sa) * 0.08;
      const h = 0.28 + s * 0.09;
      p.add(tuft, p.gCyl(), 0x4f863e, sx, h * 0.5, sz, 0.014, h, 0.014, { castShadow: false });
      p.add(tuft, p.gSphere(), 0xffd95c, sx, h + 0.02, sz, 0.036, 0.022, 0.036, { castShadow: false });
      for (let k = 0; k < 5; k++) {
        const pa = (k / 5) * Math.PI * 2 + s;
        p.add(tuft, p.gSphere(), colorHex, sx + Math.cos(pa) * 0.055, h + 0.015, sz + Math.sin(pa) * 0.055, 0.038, 0.018, 0.038, { castShadow: false });
      }
    }
    return tuft;
  }

  function buildWindmill(T, p, x, y, z, H, rootGroup) {
    const g = new T.Group();
    g.name = 'landmark:home-windmill';
    g.position.set(x, y, z);
    g.rotation.y = -0.58;

    // Deep slope-embedded stone masonry plinth (extends down to y = -2.2 so it NEVER floats on the hill!)
    const plinthGeo = p.gLathe('windmill-plinth', [
      [0.0, -2.2], [3.55, -2.2], [3.35, -0.35], [3.05, 0.35], [2.75, 0.72], [0.0, 0.72],
    ], 24);
    p.add(g, plinthGeo, 0x9b9282, 0, 0, 0, 1, 1, 1, { tex: 'stone', roughness: 0.92 });

    // Smooth curved stone-lower + warm plaster-upper tower body (Blender LatheGeometry)
    const lowerTower = p.gLathe('windmill-lower', [
      [2.52, 0.65], [2.38, 1.9], [2.16, 3.65], [2.04, 3.85],
    ], 24);
    p.add(g, lowerTower, 0x948b7e, 0, 0, 0, 1, 1, 1, { tex: 'stone', roughness: 0.9 });

    const upperTower = p.gLathe('windmill-upper', [
      [2.05, 3.8], [1.85, 5.4], [1.62, 7.25], [1.54, 7.55],
    ], 24);
    p.add(g, upperTower, 0xf6ebd6, 0, 0, 0, 1, 1, 1, { tex: 'plaster', roughness: 0.88 });

    // Timber collar beams & balcony corbel brackets
    p.add(g, p.gTorus(), 0x734d34, 0, 3.82, 0, 2.02, 2.02, 0.85, { tex: 'wood' }).rotation.x = Math.PI / 2;
    p.add(g, p.gTorus(), 0x734d34, 0, 7.45, 0, 1.56, 1.56, 0.8, { tex: 'wood' }).rotation.x = Math.PI / 2;

    // Wrap-around timber balcony deck, brackets, posts & handrail
    p.add(g, p.gCyl(), 0x8f6241, 0, 3.62, 0, 2.62, 0.2, 2.62, { tex: 'wood' });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      p.add(g, p.gCyl(), 0x6f482e, Math.cos(a) * 2.46, 4.1, Math.sin(a) * 2.46, 0.065, 0.86, 0.065, { tex: 'wood' });
      const corbel = p.add(g, p.gBox(), 0x6a432b, Math.cos(a) * 2.22, 3.35, Math.sin(a) * 2.22, 0.12, 0.42, 0.36, { tex: 'wood' });
      corbel.rotation.y = -a;
    }
    p.add(g, p.gTorus(), 0x9d6c47, 0, 4.5, 0, 2.46, 2.46, 0.55, { tex: 'wood' }).rotation.x = Math.PI / 2;

    // Curved terracotta tiled conical roof + brass spire
    const roofGeo = p.gLathe('windmill-roof', [
      [2.18, 7.38], [1.96, 7.82], [1.42, 8.75], [0.76, 9.72], [0.18, 10.45], [0.0, 10.65],
    ], 24);
    p.add(g, roofGeo, 0xc85d41, 0, 0, 0, 1, 1, 1, { tex: 'roof', roughness: 0.76 });
    p.add(g, p.gSphere(), 0xe8b954, 0, 10.72, 0, 0.22, 0.22, 0.22, { metalness: 0.45, roughness: 0.32 });
    p.add(g, p.gCyl(), 0xe8b954, 0, 11.18, 0, 0.045, 0.82, 0.045, { metalness: 0.45, roughness: 0.32 });

    // Framed timber arched doorway + stone entrance steps descending into the hill
    p.add(g, p.gBox(), 0x5c3a24, 0, 1.56, 2.34, 1.12, 1.66, 0.28, { tex: 'wood' });
    p.add(g, p.gBox(), 0x7a4e30, 0, 1.52, 2.44, 0.88, 1.48, 0.14, { tex: 'wood' });
    p.add(g, p.gSphere(), 0x5c3a24, 0, 2.34, 2.34, 0.54, 0.42, 0.18, { tex: 'wood' });
    for (let st = 0; st < 3; st++) {
      p.add(g, p.gBox(), 0xa99f8d, 0, 0.55 - st * 0.26, 2.72 + st * 0.44, 1.38 + st * 0.16, 0.28, 0.52, { tex: 'stone' });
    }

    // Mullioned warm-lit cottage windows with shutters
    for (const [wx, wy, wz, ry] of [
      [0, 5.55, 1.84, 0],
      [1.82, 5.55, 0, Math.PI / 2],
      [-1.82, 5.55, 0, -Math.PI / 2],
      [0, 5.55, -1.84, Math.PI]
    ]) {
      const wf = new T.Group();
      wf.position.set(wx, wy, wz);
      wf.rotation.y = ry;
      p.add(wf, p.gBox(), 0x6b452c, 0, 0, -0.02, 0.72, 0.94, 0.14, { tex: 'wood' });
      p.add(wf, p.gBox(), 0xffe49e, 0, 0, 0.04, 0.54, 0.76, 0.08, { emissive: 0xffb84a, emissiveIntensity: 0.85, roughness: 0.25 });
      p.add(wf, p.gBox(), 0x6b452c, 0, 0, 0.09, 0.06, 0.78, 0.04, { tex: 'wood' });
      p.add(wf, p.gBox(), 0x6b452c, 0, 0, 0.09, 0.56, 0.06, 0.04, { tex: 'wood' });
      g.add(wf);
    }

    // Rotating 4-blade wooden lattice sail hub
    const sailHub = new T.Group();
    sailHub.name = 'home-windmill-sails';
    sailHub.position.set(0, 7.62, 1.86);
    p.add(sailHub, p.gCyl(), 0x5c3c26, 0, 0, -0.25, 0.3, 0.9, 0.3, { tex: 'wood' }).rotation.x = Math.PI / 2;
    p.add(sailHub, p.gSphere(), 0xe2b355, 0, 0, 0.22, 0.34, 0.34, 0.28, { metalness: 0.4, roughness: 0.35 });
    for (let i = 0; i < 4; i++) {
      const arm = new T.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      p.add(arm, p.gBox(), 0x6e462a, 0, 2.65, 0, 0.16, 5.2, 0.14, { tex: 'wood' });
      p.add(arm, p.gBox(), 0xfcf2db, 0.56, 3.05, 0.04, 0.96, 3.85, 0.05, { roughness: 0.92 });
      for (let r = 0; r < 5; r++) {
        p.add(arm, p.gBox(), 0x8a5b38, 0.52, 1.35 + r * 0.86, 0.08, 1.04, 0.07, 0.07, { tex: 'wood' });
      }
      sailHub.add(arm);
    }
    g.add(sailHub);

    // Delicate terrain-conforming wildflower clusters anchored on exact hill slope (NEVER floating!)
    const flowerColors = [0xff8c9c, 0xffe06b, 0xc9a6ff, 0x8ad8ff, 0xffb37d];
    const yAt = (wx, wz) => (H && typeof H.heightAt === 'function' ? H.heightAt(wx, wz) : y);
    const okLand = (wx, wz) => (!H || typeof H.walkable !== 'function' || H.walkable(wx, wz));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.18;
      const r = 3.75 + (i % 3) * 0.65;
      const wx = x + Math.cos(a) * r;
      const wz = z + Math.sin(a) * r;
      if (!okLand(wx, wz)) continue;
      addWildflowerCluster(T, p, rootGroup, wx, yAt(wx, wz), wz, flowerColors[i % flowerColors.length], i * 1.3);
    }

    return { group: g, sailHub };
  }

  function buildGazebo(T, p, x, y, z) {
    const g = new T.Group();
    g.name = 'landmark:home-gazebo';
    g.position.set(x, y, z);

    // Deep slope-embedded octagonal stone base (down to y = -2.0 so it never floats!)
    const baseGeo = p.gLathe('gazebo-base', [
      [0.0, -2.0], [3.35, -2.0], [3.15, 0.15], [2.85, 0.45], [2.65, 0.52], [0.0, 0.52],
    ], 16);
    p.add(g, baseGeo, 0xb9b09e, 0, 0, 0, 1, 1, 1, { tex: 'stone', roughness: 0.9 });

    // 6 cream-wood pillars with capitals & bases + hanging warm paper lanterns
    const lanterns = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * 2.25;
      const pz = Math.sin(a) * 2.25;
      p.add(g, p.gCyl(), 0xf6eedf, px, 1.9, pz, 0.12, 2.85, 0.12, { tex: 'plaster' });
      p.add(g, p.gBox(), 0xe6dac4, px, 0.62, pz, 0.34, 0.24, 0.34, { tex: 'stone' });
      p.add(g, p.gBox(), 0xe6dac4, px, 3.24, pz, 0.32, 0.16, 0.32, { tex: 'wood' });
      const lantern = new T.Group();
      lantern.position.set(px * 0.92, 3.16, pz * 0.92);
      p.add(lantern, p.gCyl(), 0x5c4433, 0, -0.14, 0, 0.02, 0.28, 0.02);
      p.add(lantern, p.gSphere(), 0xffe49c, 0, -0.36, 0, 0.19, 0.23, 0.19, {
        emissive: 0xffb347, emissiveIntensity: 0.95, roughness: 0.25
      });
      g.add(lantern);
      lanterns.push(lantern);
    }

    // Graceful curved LatheGeometry pagoda-dome copper roof + gold spire
    p.add(g, p.gTorus(), 0xe5d7be, 0, 3.35, 0, 2.35, 2.35, 0.85, { tex: 'wood' }).rotation.x = Math.PI / 2;
    const domeGeo = p.gLathe('gazebo-dome', [
      [3.25, 3.35], [2.7, 3.85], [1.9, 4.45], [1.1, 5.15], [0.35, 5.75], [0.0, 5.95],
    ], 24);
    p.add(g, domeGeo, 0x62a898, 0, 0, 0, 1, 1, 1, { roughness: 0.48, metalness: 0.22 });
    p.add(g, p.gSphere(), 0xf2c95c, 0, 6.08, 0, 0.2, 0.2, 0.2, { emissive: 0xf2b749, emissiveIntensity: 0.45, metalness: 0.45 });

    // Cozy inner wooden bench
    p.add(g, p.gBox(), 0xa97249, 0, 0.85, -1.15, 1.75, 0.14, 0.55, { tex: 'wood' });
    p.add(g, p.gBox(), 0x8b5b38, 0, 1.22, -1.38, 1.75, 0.52, 0.12, { tex: 'wood' });

    return { group: g, lanterns };
  }

  function buildOrchardArch(T, p, x, y, z) {
    const g = new T.Group();
    g.name = 'landmark:home-orchard-arch';
    g.position.set(x, y, z);

    // Timber pergola columns with stone footings & crossbeams
    for (const sx of [-1.85, 1.85]) {
      for (const sz of [-0.95, 0.95]) {
        p.add(g, p.gBox(), 0x9b9282, sx, 0.12, sz, 0.34, 0.28, 0.34, { tex: 'stone' });
        p.add(g, p.gCyl(), 0x8a5b3b, sx, 1.58, sz, 0.13, 3.05, 0.13, { tex: 'wood' });
      }
      p.add(g, p.gBox(), 0x9c6844, sx, 3.06, 0, 0.22, 0.2, 2.48, { tex: 'wood' });
    }
    for (let i = -2; i <= 2; i++) {
      p.add(g, p.gBox(), 0xa9744d, 0, 3.24, i * 0.48, 4.45, 0.15, 0.15, { tex: 'wood' });
    }

    // Layered botanical cherry-blossom & leaf clusters draped over the arch
    const blossomPalette = [0xffb7cc, 0xffd6e3, 0xfff2f6, 0x6ea85c];
    for (let i = 0; i < 20; i++) {
      const u = (i / 19) * 2 - 1;
      const bx = u * 2.15;
      const by = 3.38 + (1 - u * u) * 0.44 + (i % 2) * 0.12;
      const bz = ((i % 3) - 1) * 0.66;
      p.add(g, p.gSphere(), blossomPalette[i % blossomPalette.length], bx, by, bz, 0.46, 0.32, 0.44);
    }

    // Slatted wooden beehive box beside the pergola
    p.add(g, p.gBox(), 0xd8a852, 2.75, 0.44, 0.5, 0.72, 0.68, 0.72, { tex: 'wood' });
    p.add(g, p.gBox(), 0x8f5b32, 2.75, 0.88, 0.5, 0.86, 0.16, 0.86, { tex: 'wood' });
    p.add(g, p.gBox(), 0x4b3322, 2.75, 0.36, 0.88, 0.26, 0.1, 0.08);

    // Animated honeybees hovering around the hive
    const bees = [];
    for (let i = 0; i < 4; i++) {
      const bee = new T.Group();
      p.add(bee, p.gSphere(), 0xffd23f, 0, 0, 0, 0.08, 0.065, 0.11);
      p.add(bee, p.gSphere(), 0x2c221b, 0, 0, -0.02, 0.085, 0.07, 0.04);
      p.add(bee, p.gSphere(), 0xffffff, 0.065, 0.055, 0, 0.075, 0.018, 0.045, { opacity: 0.75, castShadow: false });
      p.add(bee, p.gSphere(), 0xffffff, -0.065, 0.055, 0, 0.075, 0.018, 0.045, { opacity: 0.75, castShadow: false });
      g.add(bee);
      bees.push({ node: bee, phase: i * 1.57, radius: 0.65 + (i % 2) * 0.35 });
    }

    return { group: g, bees };
  }

  function buildLighthouse(T, p, x, y, z) {
    const g = new T.Group();
    g.name = 'landmark:home-harbor-lighthouse';
    g.position.set(x, y, z);

    // Deep slope-embedded coastal stone cliff plinth (down to y = -2.2!)
    const cliffGeo = p.gLathe('lighthouse-plinth', [
      [0.0, -2.2], [2.75, -2.2], [2.45, -0.4], [2.05, 0.45], [1.72, 0.75], [0.0, 0.75],
    ], 20);
    p.add(g, cliffGeo, 0x767a7e, 0, 0, 0, 1, 1, 1, { tex: 'stone', roughness: 0.92 });

    // Red-and-ivory striped tapered masonry tower tiers
    const tiers = [
      { y: 1.55, r: 1.52, h: 1.85, c: 0xd94d42, tex: 'plaster', tint: true },
      { y: 3.35, r: 1.3, h: 1.8, c: 0xfff8eb, tex: 'plaster', tint: true },
      { y: 5.1, r: 1.1, h: 1.75, c: 0xd94d42, tex: 'plaster', tint: true },
      { y: 6.78, r: 0.92, h: 1.65, c: 0xfff8eb, tex: 'plaster', tint: true }
    ];
    for (const t of tiers) {
      p.add(g, p.gTaper(), t.c, 0, t.y, 0, t.r, t.h, t.r, { tex: t.tex, tint: t.tint, roughness: 0.74 });
    }

    // Cast-iron gallery deck, balusters, glass lantern chamber & crimson cupola
    p.add(g, p.gCyl(), 0x454f59, 0, 7.72, 0, 1.24, 0.22, 1.24, { metalness: 0.35, roughness: 0.45 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.add(g, p.gCyl(), 0x3b444d, Math.cos(a) * 1.16, 7.98, Math.sin(a) * 1.16, 0.035, 0.42, 0.035, { metalness: 0.4 });
    }
    p.add(g, p.gTorus(), 0x454f59, 0, 8.18, 0, 1.16, 1.16, 0.48, { metalness: 0.35 }).rotation.x = Math.PI / 2;
    p.add(g, p.gCyl(), 0xfff0ad, 0, 8.45, 0, 0.76, 1.14, 0.76, {
      emissive: 0xffd266, emissiveIntensity: 1.1, roughness: 0.2
    });
    const capGeo = p.gLathe('lighthouse-cap', [
      [1.08, 9.02], [0.92, 9.35], [0.56, 9.85], [0.16, 10.22], [0.0, 10.35],
    ], 20);
    p.add(g, capGeo, 0xc43c35, 0, 0, 0, 1, 1, 1, { roughness: 0.55, metalness: 0.15 });
    p.add(g, p.gSphere(), 0xf4c855, 0, 10.42, 0, 0.17, 0.17, 0.17, { metalness: 0.45, roughness: 0.3 });

    // Rotating translucent golden beacon beam
    const beacon = new T.Group();
    beacon.name = 'home-lighthouse-beam';
    beacon.position.set(0, 8.45, 0);
    for (const dir of [-1, 1]) {
      const cone = p.add(beacon, p.gCone(), 0xffe999, dir * 4.2, 0, 0, 1.65, 8.2, 1.65, {
        emissive: 0xffd466, emissiveIntensity: 0.7, opacity: 0.2, castShadow: false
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

    const windmill = buildWindmill(T, p, spots[0].x, yAt(spots[0].x, spots[0].z), spots[0].z, H, group);
    const gazebo = buildGazebo(T, p, spots[1].x, yAt(spots[1].x, spots[1].z), spots[1].z);
    const orchard = buildOrchardArch(T, p, spots[2].x, yAt(spots[2].x, spots[2].z), spots[2].z);
    const lighthouse = buildLighthouse(T, p, spots[3].x, yAt(spots[3].x, spots[3].z), spots[3].z);
    const wildlife = buildWildlife(T, p, H);

    group.add(windmill.group, gazebo.group, orchard.group, lighthouse.group, wildlife.group);
    if (parent) parent.add(group);

    function animate(tMs, reduced) {
      const s = reduced ? 0 : (tMs || 0) * 0.001;
      windmill.sailHub.rotation.z = -s * 0.55;
      lighthouse.beacon.rotation.y = s * 0.42;
      for (let i = 0; i < gazebo.lanterns.length; i++) {
        gazebo.lanterns[i].rotation.z = Math.sin(s * 1.4 + i * 1.1) * 0.09;
      }
      for (const b of orchard.bees) {
        const a = s * 2.2 + b.phase;
        b.node.position.set(
          2.75 + Math.cos(a) * b.radius,
          1.35 + Math.sin(a * 2) * 0.22,
          0.5 + Math.sin(a) * b.radius
        );
        b.node.rotation.y = -a;
      }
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
