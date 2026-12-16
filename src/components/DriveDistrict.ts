import * as THREE from "three"
import {
  halfDepth,
  halfWidth,
  loopX,
  loopZ,
  roadWidth,
  type DrivePhysics,
} from "./DrivePhysics"

type Stop = {
  x: number
  z: number
  w: number
  d: number
  category: string
}

function roadTexture(stops: Stop[]) {
  const canvas = document.createElement("canvas")
  const scale = 32
  canvas.width = halfWidth * 2 * scale
  canvas.height = halfDepth * 2 * scale
  const ctx = canvas.getContext("2d")!
  ctx.scale(scale, scale)
  ctx.translate(halfWidth, halfDepth)
  ctx.fillStyle = "#34534a"
  ctx.fillRect(-halfWidth, -halfDepth, 2 * halfWidth, 2 * halfDepth)
  const lane = "#343d49"
  const apron = "#47535e"
  const paint = "#dae2dc"
  ctx.lineJoin = "round"
  function stroke(
    path: Path2D,
    color: string,
    width: number,
    dash: number[] = [],
  ) {
    ctx.strokeStyle = color
    ctx.setLineDash(dash)
    ctx.lineWidth = width
    ctx.stroke(path)
  }
  function plaza(x: number, z: number, w: number, d: number, color: string) {
    const path = new Path2D()
    path.roundRect(x, z, w, d, 0.85)
    ctx.fillStyle = color
    ctx.fill(path)
    stroke(path, "#849290", 0.1)
  }
  const loop = new Path2D()
  loop.roundRect(-loopX, -loopZ, loopX * 2, loopZ * 2, 6)
  stroke(loop, "#a6b1ae", roadWidth + 0.45)
  stroke(loop, lane, roadWidth)
  stroke(loop, "#e5b664", 0.1, [1.2, 1.4])
  for (const side of [-1, 1]) {
    const offset = side * 3.12
    const line = new Path2D()
    line.roundRect(
      -loopX - offset,
      -loopZ - offset,
      (loopX + offset) * 2,
      (loopZ + offset) * 2,
      6 + offset,
    )
    stroke(line, paint, 0.09)
  }
  plaza(-9.5, -18.5, 19, 39.5, apron)
  plaza(-26.7, -11, 53.4, 22, apron)
  for (let n = -26; n <= 26; n += 2) {
    ctx.fillStyle = "#ffffff0c"
    ctx.fillRect(n, -10.5, 0.035, 21)
    if (Math.abs(n) < 11) ctx.fillRect(-26.5, n, 53, 0.035)
  }
  for (const stop of stops) {
    const { x, z, w, d } = stop
    const color =
      stop.category === "Project"
        ? "#c5f82a"
        : stop.category === "Experience"
          ? "#83caff"
          : "#ffb96c"
    ctx.fillStyle = "#222d37"
    ctx.fillRect(x - w / 2, z - d / 2, w, d)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const corner = new Path2D()
        const xx = x + (sx * w) / 2
        const zz = z + (sz * d) / 2
        corner.moveTo(xx - sx * 0.92, zz)
        corner.lineTo(xx, zz)
        corner.lineTo(xx, zz - sz * 0.92)
        stroke(corner, color, 0.18)
      }
  }
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2)
    const end = i % 2 ? loopX : loopZ
    ctx.fillStyle = lane
    ctx.fillRect(-roadWidth / 2, -end, roadWidth, end)
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#b4c1ca"
      ctx.fillRect(side * 3.36, -end + 3.6, 0.075, end - 10)
      ctx.fillStyle = "#76818b"
      ctx.fillRect(side * 3.15, -end + 3.6, 0.035, end - 10)
    }
    for (let n = 11; n < end - 3.5; n += 2.6) {
      ctx.fillStyle = "#f3d58f"
      ctx.fillRect(-0.06, -n, 0.12, 1.12)
    }
    for (let n = -3; n < 3; n += 0.68) {
      ctx.fillStyle = "#d5e0e09c"
      ctx.fillRect(n, -8.5, 0.34, 0.82)
    }
  }
  const hub = new Path2D()
  hub.arc(0, 0, 6.9, 0, Math.PI * 2)
  ctx.fillStyle = lane
  ctx.fill(hub)
  stroke(hub, "#a7b4bc", 0.12, [0.46, 0.26])
  const ring = new Path2D()
  ring.arc(0, 0, 3.12, 0, Math.PI * 2)
  stroke(ring, "#677885", 0.08)
  stroke(ring, "#c5f82a", 0.1, [1.1, 3.8])
  for (let i = 0; i < 125000; i++) {
    ctx.fillStyle = i % 2 ? "#ffffff0a" : "#00000015"
    ctx.fillRect(Math.random() * 70 - 35, Math.random() * 58 - 29, 0.05, 0.05)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function buildDistrict(
  scene: THREE.Scene,
  physics: DrivePhysics,
  stops: Stop[],
) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(halfWidth * 2, halfDepth * 2),
    new THREE.MeshStandardMaterial({
      map: roadTexture(stops),
      roughness: 0.91,
    }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)

  // Batch repeating scenery by geometry to keep the number of draw calls low.
  const shapes = {
    box: new THREE.BoxGeometry(),
    pine: new THREE.ConeGeometry(0.5, 1, 8),
    stone: new THREE.DodecahedronGeometry(0.5),
    light: new THREE.BoxGeometry(),
  }
  type Shape = keyof typeof shapes
  const batches = new Map<Shape, {
    matrix: THREE.Matrix4
    color: THREE.Color
  }[]>()
  const transform = new THREE.Object3D()
  function add(
    shape: Shape,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rotation = 0,
  ) {
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.y = rotation
    transform.updateMatrix()
    if (!batches.has(shape)) batches.set(shape, [])
    batches
      .get(shape)!
      .push({ matrix: transform.matrix.clone(), color: new THREE.Color(color) })
  }
  const random = () => THREE.MathUtils.seededRandom()
  function pine(x: number, z: number, h: number) {
    add("box", 0x62432e, x, h * 0.18, z, 0.37, h * 0.36, 0.37)
    for (let i = 0; i < 3; i++) {
      const diameter = h * (0.57 - i * 0.09)
      add(
        "pine",
        [0x175248, 0x267062, 0x388475][i],
        x,
        h * (0.4 + i * 0.2),
        z,
        diameter,
        h * 0.49,
        diameter,
        i,
      )
    }
    physics.barrier(x, z, 0.64, 0.64)
  }
  function lamp(x: number, z: number) {
    add("box", 0x192635, x, 0.22, z, 0.55, 0.44, 0.55)
    add("box", 0x344658, x, 1.92, z, 0.13, 3.6, 0.13)
    add("box", 0x172331, x, 3.73, z, 0.95, 0.14, 0.48)
    add("light", 0xffefc6, x, 3.62, z, 0.83, 0.12, 0.42)
    add("light", 0xffc35e, x, 0.5, z, 0.31, 0.09, 0.31)
    physics.barrier(x, z, 0.48, 0.48)
  }
  for (const side of [-1, 1]) {
    for (const z of [-18, 17]) {
      for (const x of [12, 16, 21, 24]) {
        pine(side * x, z + random() * 2, 2.5 + random() * 2.2)
        add(
          "stone",
          0x728276,
          side * (x + 0.9),
          0.27,
          z + 1,
          1.3,
          0.92,
          1.1,
          random() * 3,
        )
      }
      lamp(side * 25, z * 0.69)
      lamp(side * 10, z * 0.72)
    }
    for (const x of [5, 13, 21]) lamp(x * side, -20)
    for (const z of [-6.1, 6.1]) lamp(side * 8.5, z)
    // White and orange rails trace the actual collision boundary.
    for (const axis of [0, 1]) {
      const length = axis ? halfDepth : halfWidth
      const edge = side * ((axis ? halfWidth : halfDepth) + 0.24)
      for (let i = -length; i < length; i += 2) {
        add(
          "box",
          i % 4 === -1 || i % 4 === 3 ? 0xe17a45 : 0xced4ca,
          axis ? edge : i + 1,
          0.34,
          axis ? i + 1 : edge,
          axis ? 0.48 : 1.98,
          0.68,
          axis ? 1.98 : 0.48,
        )
      }
    }
    for (let i = -45; i <= 45; i += 5) {
      const x = i + random()
      const z = (36 + random() * 6) * side
      const h = 4 + random() * 12
      add("box", 0x344052, x, h / 2 - 1, z, 4.7, h, 5)
      for (let row = 1; row < h - 1; row += 1.45) {
        add(
          "light",
          random() > 0.66 ? 0xeab67a : 0x6d899e,
          x,
          row,
          z - side * 2.52,
          3.65,
          0.24,
          0.06,
        )
      }
      add(
        "stone",
        0x3e5365,
        side * (41 + random() * 4),
        0.2,
        i,
        12,
        4 + random() * 11,
        11,
        random() * 3,
      )
    }
  }
  add("box", 0x193949, 0, -1.35, 0, 170, 1, 160)
  add("box", 0x303945, 0, -0.46, 0, 70, 0.85, 58)
  for (const [shape, items] of batches) {
    const material =
      shape === "light"
        ? new THREE.MeshBasicMaterial({ toneMapped: false })
        : new THREE.MeshStandardMaterial({ flatShading: true })
    const batch = new THREE.InstancedMesh(shapes[shape], material, items.length)
    items.forEach(({ matrix, color }, i) => {
      batch.setMatrixAt(i, matrix)
      batch.setColorAt(i, color)
    })
    batch.castShadow = batch.receiveShadow = shape !== "light"
    scene.add(batch)
  }
}
