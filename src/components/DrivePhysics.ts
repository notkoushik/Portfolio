import * as CANNON from "cannon-es"
import * as THREE from "three"

export const halfWidth = 35
export const halfDepth = 29

// The outer ring and central avenues share their dimensions with the painted road.
export const loopX = 30
export const loopZ = 24
export const roadWidth = 7

function onPavement(x: number, z: number) {
  const across = Math.abs(x)
  const along = Math.abs(z)
  const corner = 6
  const curve = Math.hypot(
    Math.max(0, across - loopX + corner),
    Math.max(0, along - loopZ + corner),
  )
  return (
    Math.abs(curve - corner) <= roadWidth / 2 ||
    (across <= roadWidth / 2 && along <= loopZ) ||
    (along <= 11 && across <= 26.7) ||
    (across <= 9.5 && z >= -18.5 && z <= 21)
  )
}

export function createDrivePhysics() {
  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -14, 0),
    allowSleep: true,
  })
  world.defaultContactMaterial.friction = 0.38
  world.defaultContactMaterial.restitution = 0.22
  const movable: { mesh: THREE.Object3D; body: CANNON.Body }[] = []
  const impacts = new Map<CANNON.Body, number>()
  const car = new CANNON.Body({
    mass: 1050,
    shape: new CANNON.Box(new CANNON.Vec3(1, 0.55, 1.85)),
    position: new CANNON.Vec3(0, 0.62, 0),
    linearFactor: new CANNON.Vec3(1, 0, 1),
    angularFactor: new CANNON.Vec3(0, 1, 0),
    allowSleep: false,
    collisionFilterGroup: 2,
  })
  world.addBody(car)
  const floor = new CANNON.Body({
    shape: new CANNON.Plane(),
    collisionFilterMask: 1,
  })
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
  world.addBody(floor)

  function barrier(
    x: number,
    z: number,
    width: number,
    depth: number,
    height = 3,
  ) {
    world.addBody(
      new CANNON.Body({
        shape: new CANNON.Box(
          new CANNON.Vec3(width / 2, height / 2, depth / 2),
        ),
        position: new CANNON.Vec3(x, height / 2, z),
      }),
    )
  }
  for (const sign of [-1, 1]) {
    barrier(sign * (halfWidth + 0.25), 0, 0.5, 2 * halfDepth)
    barrier(0, sign * (halfDepth + 0.25), 2 * halfWidth, 0.5)
  }

  function prop(mesh: THREE.Object3D, width: number, height = width, mass = 6) {
    const body = new CANNON.Body({
      mass,
      position: new CANNON.Vec3(mesh.position.x, height / 2, mesh.position.z),
      shape: new CANNON.Box(new CANNON.Vec3(width / 2, height / 2, width / 2)),
      angularDamping: 0.36,
      linearDamping: 0.18,
    })
    body.addEventListener(
      "collide",
      (event: { body: CANNON.Body; contact: CANNON.ContactEquation }) => {
        if (event.body !== car) return
        const impact = Math.abs(event.contact.getImpactVelocityAlongNormal())
        if (impact < 3) return
        impacts.set(body, impact)
      },
    )
    movable.push({ mesh, body })
    world.addBody(body)
  }

  const state = {
    speed: 0,
    steer: 0,
    slip: 0,
    acceleration: 0,
    distance: 0,
    angle: 0,
  }
  const step = 1 / 90
  let pending = 0
  function update(dt: number, keys: Record<string, boolean>) {
    const gas = Boolean(keys.w || keys.arrowup)
    const reverse = Boolean(keys.s || keys.arrowdown)
    const turn =
      Number(Boolean(keys.a || keys.arrowleft)) -
      Number(Boolean(keys.d || keys.arrowright))
    const throttle = Number(gas) - Number(reverse)
    const handbrake = keys[" "]
    const { position, velocity, quaternion } = car
    pending += dt
    while (pending >= step) {
      pending -= step
      const paved = onPavement(position.x, position.z)
      const angle = 2 * Math.atan2(quaternion.y, quaternion.w)
      const sin = Math.sin(angle)
      const cos = Math.cos(angle)
      const speed = -sin * velocity.x - cos * velocity.z
      const lateral = cos * velocity.x - sin * velocity.z
      const braking = speed * throttle < 0 || handbrake || (gas && reverse)
      const limit = throttle < 0 ? 8 : paved ? 19 : 10
      const target = braking ? 0 : throttle * limit
      const force = braking ? 29 : throttle ? 16 : 5 + Math.abs(speed) * 0.48
      const next =
        speed +
        THREE.MathUtils.clamp(target - speed, -force * step, force * step)
      const grip = handbrake ? 1.6 : paved ? 12 : 5
      const side = lateral * Math.exp(-grip * step)
      velocity.x = -sin * next + cos * side
      velocity.z = -cos * next - sin * side

      // Bicycle steering model with a smaller lock at high speed.
      const lock = (handbrake ? 0.86 : 0.68) / (1 + Math.abs(speed) * 0.055)
      state.steer = THREE.MathUtils.damp(state.steer, turn * lock, 11, step)
      const yaw = THREE.MathUtils.clamp(
        (next * Math.tan(state.steer)) / 2.45,
        -2.65,
        2.65,
      )
      car.angularVelocity.y = THREE.MathUtils.damp(
        car.angularVelocity.y,
        yaw,
        12,
        step,
      )
      world.step(step)
      // Apply the hood's lift after the solver has separated the two bodies.
      for (const [body, impact] of impacts) {
        const dx = body.position.x - position.x
        const dz = body.position.z - position.z
        const separation =
          Math.min(impact * 0.65, 8) / Math.max(0.1, Math.hypot(dx, dz))
        body.velocity.x += dx * separation
        body.velocity.z += dz * separation
        body.velocity.y = Math.max(body.velocity.y, Math.min(6, impact * 0.55))
        // Clear the ground and bumper contact manifold before the next friction solve.
        body.position.addScaledVector(step, body.velocity, body.position)
        body.aabbNeedsUpdate = true
        body.angularVelocity.x = velocity.z * 0.7
        body.angularVelocity.z = -velocity.x * 0.7
      }
      impacts.clear()
      state.angle = 2 * Math.atan2(quaternion.y, quaternion.w)
      state.speed =
        -Math.sin(state.angle) * velocity.x - Math.cos(state.angle) * velocity.z
      state.acceleration = THREE.MathUtils.damp(
        state.acceleration,
        (state.speed - speed) / step,
        9,
        step,
      )
      state.distance += state.speed * step
      state.slip = Math.abs(lateral)
    }
    for (const { mesh, body } of movable) {
      mesh.position.copy(body.position)
      mesh.quaternion.copy(body.quaternion)
    }
  }

  function reset() {
    pending = 0
    Object.assign(state, {
      speed: 0,
      steer: 0,
      slip: 0,
      acceleration: 0,
      distance: 0,
      angle: 0,
    })
    for (const body of world.bodies) {
      if (!body.mass) continue
      body.position.copy(body.initPosition)
      body.quaternion.copy(body.initQuaternion)
      body.velocity.setZero()
      body.angularVelocity.setZero()
      body.aabbNeedsUpdate = true
      body.wakeUp()
    }
  }
  return { update, reset, state, position: car.position, barrier, prop }
}

export type DrivePhysics = ReturnType<typeof createDrivePhysics>
