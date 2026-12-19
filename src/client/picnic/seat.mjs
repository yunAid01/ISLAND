// Eight by six checks, spaced 0.39 units apart. Sit in front of the basket.
const seats = [-4.5, -2.77].map(x => Object.freeze({ x, z: 3.44 }))

export function seatFor(slot) {
  return slot === 0 || slot === 1 ? seats[slot] : null
}

const mat = Object.freeze({ x: -3.635, z: 2.975, halfX: 1.56, halfZ: 1.17 })
const distanceToMat = (x, z) => Math.hypot(
  Math.max(0, Math.abs(x - mat.x) - mat.halfX),
  Math.max(0, Math.abs(z - mat.z) - mat.halfZ))

export function canSit({ room, x, z }) {
  return room === 0 && distanceToMat(x, z) <= 1
}

// True when a tap lands on the mat itself.
export function onMat(x, z) {
  return distanceToMat(x, z) === 0
}

export function toggleSeat(current, player) {
  return current || !canSit(player) ? null : seatFor(player.slot)
}


export function picnicControls() {
  let seat = null
  return {
    get seat() { return seat },
    target: onMat,
    prompt(player) {
      return seat ? '일어나기' : canSit(player) && seatFor(player.slot) ? '앉기' : null
    },
    // Called from the existing use action after chat/dialog input filtering.
    use(player, repeat = false) {
      if (!seat && !(canSit(player) && seatFor(player.slot))) return false
      if (!repeat) seat = toggleSeat(seat, player)
      return true
    },
    reset() { seat = null }
  }
}

// Apply after the normal animation, which restores these fields on standing.
export function sitPose({ body, legs, arms }, time) {
  body.rotation.set(-0.08, 0, 0, 'YXZ')
  body.position.y = -0.058 + 0.012 * Math.sin(time * 0.003)
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1
    // Offset the forward reach to keep the feet level under the torso tilt.
    Object.assign(legs[i].position, { y: 0.34 - 0.32 * Math.tan(0.08), z: 0.32 })
    Object.assign(arms[i].position, { x: side * 0.27, y: 0.64, z: 0.4 })
    legs[i].rotation.x = -1.36
    arms[i].rotation.x = -0.45
    arms[i].rotation.z = -side * 1.3
  }
}

export function picnicSnack(T, player, seated, time) {
  if (!seated) {
    if (player.sandwich) player.sandwich.visible = false
    return
  }
  if (!player.sandwich) {
    const sandwich = new T.Group()
    const shape = new T.Shape()
    shape.moveTo(-0.29, 0.16)
    shape.lineTo(0.29, 0.16)
    shape.lineTo(0, -0.23)
    shape.closePath()
    let bottom = -0.17
    for (const [color, depth] of [[0xffd08a,0.09],[0xff7985,0.05],[0xffcc29,0.04],[0x82cb46,0.06],[0xfff0c5,0.10]]) {
      const layer = new T.Mesh(new T.ExtrudeGeometry(shape, {depth, bevelEnabled:false}),
        new T.MeshStandardMaterial({color}))
      layer.rotation.x = -Math.PI / 2
      layer.position.y = bottom
      bottom += depth
      sandwich.add(layer)
    }
    player.body.add(sandwich)
    player.sandwich = sandwich
  }
  const lift = 0.5 - 0.5 * Math.cos(time * Math.PI / 1500)
  player.sandwich.visible = true
  player.sandwich.position.set(0, 0.72 + 0.45 * lift, 0.78)
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1
    const arm = player.arms[i]
    arm.position.set(side * 0.4, 0.72 + lift * 0.45, 0.64)
    arm.rotation.z = -side * 1.1
    arm.rotation.x = -0.85
  }
}
