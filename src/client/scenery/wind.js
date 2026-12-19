// WIND-01: a breeze for every island. One shared uniform (time, strength) drives:
//  - sway(material, amp): tree crowns and grass tops lean with the wind in the vertex shader
//    (the base stays put: the bend grows with the shape's local height);
//  - petals(scene): petals and leaves drifting around the player, wrapping inside a box.
// Strength follows gust(t); reduced motion keeps everything still.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.Wind = make()
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict'
  function gust(t) {
    const slow = .55 + .2 * Math.sin(t * .00023) + .05 * Math.sin(t * .0007 + 1.3)
    const puff = Math.max(0, Math.sin(t * .0011 + .4)) ** 3 * .25
    return Math.min(1, Math.max(.25, slow + puff))
  }
  function create(T) {
    const dir = { x: .82, z: -.57 }
    const uniform = { value: new T.Vector2(0, 0) }
    function sway(material, amp) {
      material.onBeforeCompile = shader => {
        shader.uniforms.uWind = uniform
        const bend = `
          #ifdef USE_INSTANCING
            vec3 windAt = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          #else
            vec3 windAt = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          #endif
          float windLift = clamp((transformed.y + 1.0) * 0.5, 0.0, 1.0);
          float windWave = sin(uWind.x * 1.7 + windAt.x * 0.31 + windAt.z * 0.23) * 0.7 + sin(uWind.x * 3.1 + windAt.x * 0.9) * 0.3;
          mvPosition.xz += vec2(${dir.x.toFixed(3)}, ${dir.z.toFixed(3)}) * (windWave * 0.6 + 0.4) * uWind.y * windLift * ${amp.toFixed(3)};`
        const chunk = (T.ShaderChunk?.project_vertex || 'vec4 mvPosition = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n\tmvPosition = instanceMatrix * mvPosition;\n#endif\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;')
          .replace('mvPosition = modelViewMatrix * mvPosition;', bend + '\nmvPosition = modelViewMatrix * mvPosition;')
        shader.vertexShader = 'uniform vec2 uWind;\n' + shader.vertexShader.replace('#include <project_vertex>', chunk)
      }
      material.customProgramCacheKey = () => 'wind' + amp
      material.needsUpdate = true
      return material
    }
    function update(t, still) {
      uniform.value.x = t / 1000
      uniform.value.y = still ? 0 : gust(t)
    }
    function petals(scene, { count = 70, size = 26, colors = [0xffb3c7, 0xfff1a8, 0x9fd07a, 0xffd2a0] } = {}) {
      const geo = new T.PlaneGeometry(.13, .09)
      const mesh = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 }), count)
      mesh.name = 'wind-petals'; mesh.frustumCulled = false
      let seed = 7
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      const half = size / 2, list = Array.from({ length: count }, (_, i) => ({ x: (rand() - .5) * size, y: .3 + rand() * 4.2, z: (rand() - .5) * size, spin: rand() * 6, speed: .7 + rand() * .6 }))
      list.forEach((p, i) => mesh.setColorAt(i, new T.Color(colors[i % colors.length])))
      const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(1, 1, 1), v = new T.Vector3()
      let cx = 0, cz = 0
      const wrap = (a, c) => a - c > half ? a - size : a - c < -half ? a + size : a
      function update(t, dt, center) {
        const g = gust(t), step = Math.min(dt, .1)
        if (Math.abs(center.x - cx) > size || Math.abs(center.z - cz) > size) list.forEach(p => { p.x += center.x - cx; p.z += center.z - cz })
        cx = center.x; cz = center.z
        list.forEach((p, i) => {
          p.x = wrap(p.x + dir.x * g * 1.6 * p.speed * step + Math.sin(t * .002 + i) * .15 * step, cx)
          p.z = wrap(p.z + dir.z * g * 1.6 * p.speed * step + Math.cos(t * .0017 + i) * .15 * step, cz)
          p.y -= (.18 + .1 * Math.sin(t * .003 + i)) * step
          if (p.y < .05) p.y = 4.6
          p.y = Math.min(p.y, 5)
          e.set(t * .003 * p.speed + p.spin, t * .002 + i, t * .0025 + p.spin)
          mesh.setMatrixAt(i, m.compose(v.set(p.x, p.y, p.z), q.setFromEuler(e), s))
        })
        mesh.instanceMatrix.needsUpdate = true
      }
      const show = on => { mesh.visible = on }
      scene.add(mesh)
      update(0, 0, { x: 0, z: 0 })
      return { mesh, update, show }
    }
    return { dir, uniform, sway, update, petals }
  }
  return { gust, create }
})
