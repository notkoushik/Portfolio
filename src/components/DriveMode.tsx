import React, { useEffect, useRef, useState, useCallback } from "react"
import * as THREE from "three"
import { createDrivePhysics, halfDepth, loopX, loopZ } from "./DrivePhysics"
import { buildDistrict } from "./DriveDistrict"
import { RESUME_DATA, Project } from "../data/resumeData"
import oneHrmsPreview from "../assets/onehrms-preview.jpg"
import noesisPreview from "../assets/noesis-preview.png"
import { ArrowUpRight } from "./Icons"

type CarPresetId = "mustang" | "ferrari" | "black" | "lime"

interface CarPreset {
  id: CarPresetId
  name: string
  color: string
  keywords: string[]
}

const CAR_PRESETS: CarPreset[] = [
  {
    id: "mustang",
    name: "Mustang Blue",
    color: "#3b82f6",
    keywords: ["mustang", "ford", "blue", "1965", "default", "classic"],
  },
  {
    id: "ferrari",
    name: "Ferrari Red",
    color: "#dc2626",
    keywords: ["ferrari", "458", "red", "men", "italia", "supercar"],
  },
  {
    id: "black",
    name: "Stealth Black",
    color: "#1f2937",
    keywords: ["black", "stealth", "dark", "night", "228"],
  },
  {
    id: "lime",
    name: "KB Lime",
    color: "#c5f82a",
    keywords: ["lime", "kb", "koushik", "green", "coupe"],
  },
]

interface WheelRig {
  steerGroup: THREE.Group
  spinGroup: THREE.Group
  isFront: boolean
}

interface CarRig {
  group: THREE.Group
  bodyGroup: THREE.Group
  wheels: WheelRig[]
  wheelRadius: number
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas")
  c.width = 128
  c.height = 128
  const ctx = c.getContext("2d")!
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62)
  grad.addColorStop(0, "rgba(0,0,0,0.65)")
  grad.addColorStop(0.6, "rgba(0,0,0,0.28)")
  grad.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createDetailedWheel(
  radius: number,
  width: number,
  isLeft: boolean,
  caliperColor: number,
  rimColor: number,
): { root: THREE.Group; spinGroup: THREE.Group } {
  const root = new THREE.Group()
  const spinGroup = new THREE.Group()
  const sideSign = isLeft ? -1 : 1

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.88, metalness: 0.05 })
  const rimMat = new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.25, metalness: 0.82 })
  const darkRimMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.45, metalness: 0.65 })
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.35, metalness: 0.8 })
  const caliperMat = new THREE.MeshStandardMaterial({ color: caliperColor, roughness: 0.35, metalness: 0.3 })

  // Main tire tread cylinder
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), tireMat)
  tire.rotation.z = Math.PI / 2
  tire.castShadow = true
  spinGroup.add(tire)

  // Rounded tire sidewall ring on outer face
  const sidewall = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.78, radius * 0.19, 10, 24), tireMat)
  sidewall.rotation.y = Math.PI / 2
  sidewall.position.x = sideSign * (width * 0.34)
  spinGroup.add(sidewall)

  // Outer alloy barrel & inner dark barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width + 0.015, 20), darkRimMat)
  barrel.rotation.z = Math.PI / 2
  spinGroup.add(barrel)

  const lip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, 0.022, 8, 24), rimMat)
  lip.rotation.y = Math.PI / 2
  lip.position.x = sideSign * (width * 0.505)
  spinGroup.add(lip)

  // Brake rotor disc (spins with wheel)
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, width * 0.4, 18), rotorMat)
  rotor.rotation.z = Math.PI / 2
  spinGroup.add(rotor)

  // 5-spoke metallic alloy rim (clearly shows wheel rotation!)
  const spokeCount = 5
  const spokeLen = radius * 0.58
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.032, spokeLen, 0.048), rimMat)
    spoke.position.set(
      sideSign * (width * 0.48),
      Math.cos(angle) * (spokeLen * 0.48),
      Math.sin(angle) * (spokeLen * 0.48),
    )
    spoke.rotation.x = angle
    spinGroup.add(spoke)
  }

  // Center cap
  const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, 0.04, 12), rimMat)
  centerCap.rotation.z = Math.PI / 2
  centerCap.position.x = sideSign * (width * 0.5)
  spinGroup.add(centerCap)

  // Fixed brake caliper on steering knuckle (does NOT spin with wheel)
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.07, radius * 0.34, radius * 0.24), caliperMat)
  caliper.position.set(sideSign * (width * 0.18), radius * 0.26, -radius * 0.24)
  root.add(caliper)

  root.add(spinGroup)
  return { root, spinGroup }
}

function buildExtrudedShell(
  points: [number, number][],
  width: number,
  material: THREE.Material,
  bevelSize = 0.05,
): THREE.Mesh {
  const shape = new THREE.Shape()
  shape.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1])
  }
  shape.closePath()

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
  })
  // Shape was drawn in (Z, Y) -> rotate so shape X maps to -Z or +Z, depth maps to X
  geom.rotateY(-Math.PI / 2)
  geom.translate(width / 2, 0, 0)
  const mesh = new THREE.Mesh(geom, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function buildProceduralCar(presetId: CarPresetId): CarRig {
  const group = new THREE.Group()
  const bodyGroup = new THREE.Group()
  group.add(bodyGroup)

  const wheels: WheelRig[] = []
  const wheelRadius = presetId === "ferrari" || presetId === "black" ? 0.34 : 0.36
  const wheelWidth = 0.26

  // Contact shadow under car
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 4.35),
    new THREE.MeshBasicMaterial({
      map: makeContactShadowTexture(),
      transparent: true,
      depthWrite: false,
    }),
  )
  shadowPlane.rotation.x = -Math.PI / 2
  shadowPlane.position.y = 0.018
  group.add(shadowPlane)

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f1622,
    roughness: 0.28,
    metalness: 0.22,
  })
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.55, metalness: 0.25 })
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.18, metalness: 0.9 })
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  })
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff2a1f,
    emissive: 0xef4444,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  })

  // Dark undercarriage tray so no gaps show from any angle
  const underTray = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 3.38), trimMat)
  underTray.position.set(0, 0.24, 0)
  bodyGroup.add(underTray)

  const addWheelWells = (coords: [number, number, number][]) => {
    coords.forEach(([wx, wy, wz]) => {
      const well = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius + 0.03, wheelRadius + 0.03, 0.26, 16, 1, false, 0, Math.PI),
        trimMat,
      )
      well.rotation.z = Math.PI / 2
      well.rotation.x = Math.PI / 2
      well.position.set(wx * 0.78, wy - 0.04, wz)
      bodyGroup.add(well)
    })
  }

  const mountWheels = (
    wheelCoords: { pos: [number, number, number]; isFront: boolean; isLeft: boolean }[],
    caliperColor: number,
    rimColor: number,
  ) => {
    addWheelWells(wheelCoords.map((w) => w.pos))
    wheelCoords.forEach(({ pos: [wx, wy, wz], isFront, isLeft }) => {
      const steerGroup = new THREE.Group()
      steerGroup.position.set(wx, wy, wz)
      const { root, spinGroup } = createDetailedWheel(wheelRadius, wheelWidth, isLeft, caliperColor, rimColor)
      steerGroup.add(root)
      group.add(steerGroup)
      wheels.push({ steerGroup, spinGroup, isFront })
    })
  }

  if (presetId === "ferrari" || presetId === "black") {
    const isFerrari = presetId === "ferrari"
    const paintColor = isFerrari ? 0xdc2626 : 0x181a20
    const bodyMat = new THREE.MeshStandardMaterial({
      color: paintColor,
      roughness: isFerrari ? 0.22 : 0.28,
      metalness: isFerrari ? 0.45 : 0.55,
    })
    const accentMat = new THREE.MeshStandardMaterial({
      color: isFerrari ? 0x111216 : 0xc5f82a,
      roughness: 0.4,
      metalness: 0.3,
    })

    // Sculpted wedge supercar silhouette (Z = -1.78 nose to +1.78 tail)
    const lowerShell = buildExtrudedShell(
      [
        [-1.78, 0.24],
        [-1.76, 0.45],
        [-1.25, 0.64],
        [-0.45, 0.72],
        [0.85, 0.74],
        [1.72, 0.7],
        [1.78, 0.42],
        [1.74, 0.24],
      ],
      1.78,
      bodyMat,
      0.06,
    )
    bodyGroup.add(lowerShell)

    // Teardrop glass cabin canopy
    const canopy = buildExtrudedShell(
      [
        [-0.86, 0.68],
        [-0.22, 1.06],
        [0.48, 1.05],
        [1.18, 0.72],
      ],
      1.32,
      glassMat,
      0.04,
    )
    bodyGroup.add(canopy)

    // Roof panel cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.05, 0.72), bodyMat)
    roof.position.set(0, 1.08, 0.14)
    roof.castShadow = true
    bodyGroup.add(roof)

    // Carbon front splitter & side skirts
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.32), trimMat)
    splitter.position.set(0, 0.21, -1.72)
    bodyGroup.add(splitter)
    ;[-0.92, 0.92].forEach((sx) => {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.05), trimMat)
      skirt.position.set(sx, 0.23, 0)
      bodyGroup.add(skirt)

      // Side air intake scoop
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.52), trimMat)
      intake.position.set(sx * 0.99, 0.54, 0.45)
      bodyGroup.add(intake)

      // Aerodynamic side mirrors
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.12), bodyMat)
      mirror.position.set(sx * 0.88, 0.82, -0.45)
      bodyGroup.add(mirror)
    })

    // Rear diffuser + quad exhaust tips + subtle aero wing
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.2), trimMat)
    diffuser.position.set(0, 0.26, 1.76)
    bodyGroup.add(diffuser)
    ;[-0.52, -0.36, 0.36, 0.52].forEach((ex) => {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 10), chromeMat)
      tip.rotation.x = Math.PI / 2
      tip.position.set(ex, 0.27, 1.84)
      bodyGroup.add(tip)
    })

    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.05, 0.26), accentMat)
    rearWing.position.set(0, 0.88, 1.62)
    rearWing.castShadow = true
    bodyGroup.add(rearWing)
    ;[-0.55, 0.55].forEach((px) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.14), trimMat)
      strut.position.set(px, 0.78, 1.62)
      bodyGroup.add(strut)

      // Swept LED headlights
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), headMat)
      hl.position.set(px * 1.12, 0.5, -1.72)
      hl.rotation.y = px < 0 ? 0.22 : -0.22
      bodyGroup.add(hl)

      // Twin round Ferrari-style taillights
      const tlOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 14), tailMat)
      tlOuter.rotation.x = Math.PI / 2
      tlOuter.position.set(px * 1.18, 0.58, 1.8)
      bodyGroup.add(tlOuter)
    })

    mountWheels(
      [
        { pos: [-0.95, wheelRadius, -1.08], isFront: true, isLeft: true },
        { pos: [0.95, wheelRadius, -1.08], isFront: true, isLeft: false },
        { pos: [-0.96, wheelRadius, 1.06], isFront: false, isLeft: true },
        { pos: [0.96, wheelRadius, 1.06], isFront: false, isLeft: false },
      ],
      isFerrari ? 0xfacc15 : 0xc5f82a,
      isFerrari ? 0xd1d5db : 0x9ca3af,
    )
    return { group, bodyGroup, wheels, wheelRadius }
  }

  if (presetId === "mustang") {
    // 1965 Mustang Fastback: sculpted hood, raked windshield, fastback roofline, twin racing stripes
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.45 })
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.1 })

    const chassis = buildExtrudedShell(
      [
        [-1.78, 0.28],
        [-1.78, 0.64],
        [-0.68, 0.72],
        [0.95, 0.74],
        [1.76, 0.66],
        [1.76, 0.28],
      ],
      1.76,
      bodyMat,
      0.05,
    )
    bodyGroup.add(chassis)

    // Fastback greenhouse
    const fastback = buildExtrudedShell(
      [
        [-0.64, 0.72],
        [-0.25, 1.14],
        [0.45, 1.13],
        [1.38, 0.74],
      ],
      1.36,
      glassMat,
      0.03,
    )
    bodyGroup.add(fastback)

    // Painted roof & fastback C-pillars
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.76), bodyMat)
    roof.position.set(0, 1.14, 0.1)
    roof.castShadow = true
    bodyGroup.add(roof)

    // Twin Shelby white racing stripes (hood + roof + trunk)
    ;[-0.21, 0.21].forEach((sx) => {
      const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.025, 1.16), stripeMat)
      hoodStripe.position.set(sx, 0.76, -1.22)
      const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.025, 0.78), stripeMat)
      roofStripe.position.set(sx, 1.175, 0.1)
      const trunkStripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.025, 0.46), stripeMat)
      trunkStripe.position.set(sx, 0.76, 1.54)
      bodyGroup.add(hoodStripe, roofStripe, trunkStripe)
    })

    // Front recessed grille + chrome bumpers
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 0.08), trimMat)
    grille.position.set(0, 0.5, -1.8)
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.12), chromeMat)
    frontBumper.position.set(0, 0.3, -1.82)
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.12), chromeMat)
    rearBumper.position.set(0, 0.3, 1.8)
    bodyGroup.add(grille, frontBumper, rearBumper)

    // Classic round headlights & triple-bar Mustang taillights
    ;[-0.68, 0.68].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), headMat)
      hl.rotation.x = Math.PI / 2
      hl.position.set(lx, 0.54, -1.81)
      bodyGroup.add(hl)

      ;[-0.12, 0, 0.12].forEach((barOffset) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), tailMat)
        tl.position.set(lx + barOffset, 0.54, 1.8)
        bodyGroup.add(tl)
      })
    })

    mountWheels(
      [
        { pos: [-0.94, wheelRadius, -1.08], isFront: true, isLeft: true },
        { pos: [0.94, wheelRadius, -1.08], isFront: true, isLeft: false },
        { pos: [-0.94, wheelRadius, 1.06], isFront: false, isLeft: true },
        { pos: [0.94, wheelRadius, 1.06], isFront: false, isLeft: false },
      ],
      0xef4444,
      0xe5e7eb,
    )
    return { group, bodyGroup, wheels, wheelRadius }
  }

  // KB Neon Lime Sport Coupe
  const limeMat = new THREE.MeshStandardMaterial({ color: 0xc5f82a, roughness: 0.25, metalness: 0.35 })
  const chassis = buildExtrudedShell(
    [
      [-1.72, 0.26],
      [-1.7, 0.58],
      [-0.65, 0.72],
      [0.9, 0.74],
      [1.7, 0.68],
      [1.72, 0.26],
    ],
    1.74,
    limeMat,
    0.05,
  )
  bodyGroup.add(chassis)

  const cabin = buildExtrudedShell(
    [
      [-0.66, 0.72],
      [-0.2, 1.15],
      [0.52, 1.14],
      [1.18, 0.74],
    ],
    1.34,
    glassMat,
    0.035,
  )
  bodyGroup.add(cabin)

  const blackRoof = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.76), trimMat)
  blackRoof.position.set(0, 1.15, 0.15)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.05, 0.22), trimMat)
  wing.position.set(0, 0.86, 1.56)
  bodyGroup.add(blackRoof, wing)
  ;[-0.6, 0.6].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.1), headMat)
    hl.position.set(lx, 0.5, -1.74)
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.08), tailMat)
    tl.position.set(lx, 0.56, 1.74)
    bodyGroup.add(hl, tl)
  })

  mountWheels(
    [
      { pos: [-0.94, wheelRadius, -1.04], isFront: true, isLeft: true },
      { pos: [0.94, wheelRadius, -1.04], isFront: true, isLeft: false },
      { pos: [-0.94, wheelRadius, 1.04], isFront: false, isLeft: true },
      { pos: [0.94, wheelRadius, 1.04], isFront: false, isLeft: false },
    ],
    0xc5f82a,
    0x374151,
  )
  return { group, bodyGroup, wheels, wheelRadius }
}

const L = "#c5f82a"
const BOARD = "#0f1012"
const WH = "#f4f4f6"
const DM = "#9a9ca4"

interface ZoneDef {
  id: string
  category: string
  title: string
  subtitle: string
  description: string
  ctaLabel: string
  x: number
  z: number
  w: number
  d: number
  project?: Project
  href?: string
  action?: "email"
}

function disposeMeshes(root: THREE.Object3D) {
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return
    if (object instanceof THREE.InstancedMesh) object.dispose()
    object.geometry.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      material.map?.dispose()
      material.dispose()
    }
  })
}

function makeTextPlane(
  text: string,
  opts: {
    w?: number
    h?: number
    fontSize?: number
    color?: string
    bg?: string
    font?: string
  } = {},
) {
  const canvas = document.createElement("canvas")
  canvas.width = opts.w ?? 512
  canvas.height = opts.h ?? 128
  const ctx = canvas.getContext("2d")!
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (opts.bg) {
    ctx.fillStyle = opts.bg
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.fillStyle = opts.color ?? L
  ctx.font = opts.font ?? `700 ${opts.fontSize ?? 44}px "Fira Code", monospace`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(text, canvas.width / 2, canvas.height / 2)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeCubeFaceTexture(label: string) {
  const canvas = document.createElement("canvas")
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#15161a"
  ctx.fillRect(0, 0, 512, 512)
  ctx.strokeStyle = L
  ctx.lineWidth = 10
  ctx.strokeRect(12, 12, 488, 488)
  ctx.fillStyle = L
  let fontSize = label.length <= 1 ? 300 : label.length <= 2 ? 235 : 190
  ctx.font = `800 ${fontSize}px "Fira Code", monospace`
  while (fontSize > 64 && ctx.measureText(label).width > 420) {
    fontSize -= 6
    ctx.font = `800 ${fontSize}px "Fira Code", monospace`
  }
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(label, 256, 260)
  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeProjectBillboardTexture(project: Project) {
  const canvas = document.createElement("canvas")
  canvas.width = 640
  canvas.height = 400
  const ctx = canvas.getContext("2d")!

  // Dark studio card
  ctx.fillStyle = "#111216"
  ctx.fillRect(0, 0, 640, 400)
  ctx.strokeStyle = "#2b2d35"
  ctx.lineWidth = 4
  ctx.strokeRect(2, 2, 636, 396)

  // Browser bar
  ctx.fillStyle = "#18191f"
  ctx.fillRect(0, 0, 640, 44)
  ;[22, 42, 62].forEach((cx) => {
    ctx.fillStyle = "#3a3c46"
    ctx.beginPath()
    ctx.arc(cx, 22, 6, 0, Math.PI * 2)
    ctx.fill()
  })

  // Category tag
  ctx.fillStyle = L
  ctx.font = '600 18px "Fira Code", monospace'
  ctx.fillText(`${project.num} // ${project.categoryLabel.toUpperCase()}`, 32, 92)

  // Title
  ctx.fillStyle = "#f4f4f6"
  ctx.font = '800 54px "DM Sans", sans-serif'
  ctx.fillText(project.title, 32, 155)

  // Subtitle
  ctx.fillStyle = "#9a9ca4"
  ctx.font = '500 22px "DM Sans", sans-serif'
  ctx.fillText(project.subtitle, 32, 198)

  // Architecture pipeline bar
  if (project.architectureNote) {
    ctx.fillStyle = "#191b22"
    ctx.fillRect(32, 232, 576, 68)
    ctx.strokeStyle = L
    ctx.lineWidth = 2
    ctx.strokeRect(32, 232, 576, 68)
    ctx.fillStyle = L
    ctx.font = '500 16px "Fira Code", monospace'
    const clipped =
      project.architectureNote.length > 56
        ? project.architectureNote.slice(0, 56) + "..."
        : project.architectureNote
    ctx.fillText(clipped, 48, 272)
  }

  // Stack pills
  let sx = 32
  project.stack.slice(0, 4).forEach((tech) => {
    const w = tech.length * 11 + 24
    ctx.fillStyle = "#1d1f26"
    ctx.fillRect(sx, 326, w, 34)
    ctx.fillStyle = "#d4d4d8"
    ctx.font = '500 16px "Fira Code", monospace'
    ctx.fillText(tech, sx + 12, 349)
    sx += w + 10
  })

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function DriveMode({
  paused,
  onExitToCanvas,
  onOpenResume,
  onSelectProject,
}: {
  paused: boolean
  onExitToCanvas: () => void
  onOpenResume: () => void
  onSelectProject: (p: Project) => void
}) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)
  const [carPreset, setCarPreset] = useState<CarPresetId>("mustang")
  const [carQuery, setCarQuery] = useState("")
  const [activeZone, setActiveZone] = useState<ZoneDef | null>(null)
  const activeZoneRef = useRef<ZoneDef | null>(null)
  activeZoneRef.current = activeZone

  const running = useRef(false)
  running.current = started && !paused
  const mapRef = useRef<HTMLCanvasElement>(null)
  const keysRef = useRef<Record<string, boolean>>({})
  const resetCarRef = useRef<() => void>(() => {})
  const swapCarRef = useRef<(id: CarPresetId) => void>(() => {})
  const onSelectProjectRef = useRef(onSelectProject)
  onSelectProjectRef.current = onSelectProject
  const onOpenResumeRef = useRef(onOpenResume)
  onOpenResumeRef.current = onOpenResume

  const handleCarTypeInput = (val: string) => {
    setCarQuery(val)
    const lower = val.trim().toLowerCase()
    if (!lower) return
    const matched = CAR_PRESETS.find((p) =>
      p.keywords.some((kw) => lower.includes(kw) || kw.startsWith(lower)),
    )
    if (matched && matched.id !== carPreset) {
      setCarPreset(matched.id)
      swapCarRef.current(matched.id)
    }
  }

  const selectPreset = (id: CarPresetId) => {
    setCarPreset(id)
    swapCarRef.current(id)
  }

  const triggerZoneAction = useCallback((zone: ZoneDef) => {
    if (zone.project) {
      onSelectProjectRef.current(zone.project)
    } else if (zone.category === "Experience") {
      onOpenResumeRef.current()
    } else if (zone.action === "email") {
      window.location.href = `mailto:${RESUME_DATA.personal.email}`
    } else if (zone.href) {
      window.open(zone.href, "_blank", "noreferrer")
    }
  }, [])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    // Define interactive parking pads
    const zones: ZoneDef[] = [
      // East: Projects (north & south of East road, zero curb overlap)
      ...RESUME_DATA.projects.map((p, idx) => ({
        id: `project-${p.id}`,
        category: "Project",
        title: p.title.toUpperCase(),
        subtitle: p.subtitle,
        description: p.summary,
        ctaLabel: "Inspect Architecture",
        x: 13.5 + (idx % 2) * 8.5,
        z: idx < 2 ? -6.8 : 6.8,
        w: 4.6,
        d: 4.6,
        project: p,
      })),
      // West: Experience (north of West road, zero curb overlap)
      ...RESUME_DATA.experience.map((exp, idx) => ({
        id: `exp-${idx}`,
        category: "Experience",
        title: idx === 0 ? "JUNIOR DEV" : "SDE INTERN",
        subtitle: `${exp.company} · ${exp.role} · ${exp.period}`,
        description: exp.bullets[0],
        ctaLabel: "Open Resume",
        x: -14 - idx * 7.2,
        z: -6.8,
        w: 4.6,
        d: 4.6,
        href: undefined,
      })),
      // South: Contact (clean plaza at end of South road)
      {
        id: "contact-github",
        category: "Contact",
        title: "GITHUB",
        subtitle: RESUME_DATA.personal.githubHandle,
        description: "Explore backend services, AI reasoning engines, and clean architecture repos.",
        ctaLabel: "Open GitHub",
        x: -6.8,
        z: 18.5,
        w: 4.4,
        d: 4.4,
        href: RESUME_DATA.personal.github,
      },
      {
        id: "contact-linkedin",
        category: "Contact",
        title: "LINKEDIN",
        subtitle: RESUME_DATA.personal.linkedinHandle,
        description: "Connect with Koushik for Backend Software Engineer & AI Systems roles.",
        ctaLabel: "Open LinkedIn",
        x: 0,
        z: 18.5,
        w: 4.4,
        d: 4.4,
        href: RESUME_DATA.personal.linkedin,
      },
      {
        id: "contact-email",
        category: "Contact",
        title: "EMAIL",
        subtitle: RESUME_DATA.personal.email,
        description: "Available for Backend & AI Systems Engineering roles starting September 2026.",
        ctaLabel: "Send Email",
        x: 6.8,
        z: 18.5,
        w: 4.4,
        d: 4.4,
        action: "email" as const,
      },
    ]

    // Scene & Camera
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x536878)
    scene.fog = new THREE.Fog(0x536878, 30, 67)

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      150,
    )
    camera.position.set(0, 13.5, 14.5)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    container.appendChild(renderer.domElement)

    // Clean, Crisp Diorama Lighting (velvety dark floor + sharp directional shadow + subtle rim)
    scene.add(new THREE.AmbientLight(0xffffff, 0.68))
    scene.add(new THREE.HemisphereLight(0xf4f4f6, 0x0b0c0f, 0.5))
    const dirLight = new THREE.DirectionalLight(0xffedcf, 2.25)
    dirLight.position.set(23, 26, 12)
    dirLight.shadow.normalBias = .025
    dirLight.castShadow = true
    dirLight.shadow.mapSize.set(2048, 2048)
    dirLight.shadow.camera.near = 2
    dirLight.shadow.camera.far = 85
    const sBound = 44
    dirLight.shadow.camera.left = -sBound
    dirLight.shadow.camera.right = sBound
    dirLight.shadow.camera.top = sBound
    dirLight.shadow.camera.bottom = -sBound
    scene.add(dirLight)

    const rimLight = new THREE.DirectionalLight(0xc7d2fe, 0.55)
    rimLight.position.set(-16, 14, -18)
    scene.add(rimLight)

    const physics = createDrivePhysics()
    buildDistrict(scene, physics, zones)

    // Helper: Add Ground Label
    const addGroundLabel = (
      text: string,
      x: number,
      z: number,
      w: number,
      h: number,
      color = L,
      fontSize = 42,
    ) => {
      const tex = makeTextPlane(text, { w: 768, h: 128, color, fontSize })
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
      )
      mesh.rotation.x = -Math.PI / 2
      mesh.position.set(x, 0.025, z)
      scene.add(mesh)
    }

    addGroundLabel("BACKEND & AI ARCHITECT", 0, 3.8, 12, 2, WH, 38)
    addGroundLabel("THE STACK ^", 0, -7.25, 8, 1.4, L, 46)
    addGroundLabel("PROJECTS >", 5.15, 0, 6, 1.3, L, 43)
    addGroundLabel("< EXPERIENCE", -5.05, 0, 6.2, 1.3, L, 43)
    addGroundLabel("CONTACT v", 0, 9.65, 7.5, 1.3, L, 46)
    addGroundLabel("LET'S BUILD SOMETHING", 0, 14.5, 12, 1.8, WH, 38)

    // Knockable 3D Name Blocks (K O U S H I K) in front of spawn
    const nameLetters = ["K", "O", "U", "S", "H", "I", "K"]
    nameLetters.forEach((letter, idx) => {
      const size = 1.15
      const tex = makeCubeFaceTexture(letter)
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.55,
        metalness: 0.15,
      })
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat)
      mesh.position.set(-4.5 + idx * 1.5, size / 2, -4.4)
      mesh.castShadow = true
      mesh.receiveShadow = true
      scene.add(mesh)
      physics.prop(mesh, size)
    })

    // Knockable 3D Stack Cubes (North)
    const stackLabels = ["NODE", "PG", "PRISMA", "RAG", "TS", "REDIS", "DOCKER", "GEMINI"]
    stackLabels.forEach((lbl, idx) => {
      const size = 1.45
      const tex = makeCubeFaceTexture(lbl)
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.6,
        metalness: 0.15,
      })
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat)
      const col = idx % 4
      const row = Math.floor(idx / 4)
      mesh.position.set(-4.5 + col * 3, size / 2, -11.5 - row * 2.6)
      mesh.castShadow = true
      mesh.receiveShadow = true
      scene.add(mesh)
      physics.prop(mesh, size)
    })

    // Clean Traffic Cones marking central hub intersections
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xc5f82a, roughness: 0.55 })
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x18191e, roughness: 0.85 })
    ;[
      [-5.5, -5.5],
      [5.5, -5.5],
      [-5.5, 6.5],
      [5.5, 6.5],
    ].forEach(([cx, cz]) => {
      const g = new THREE.Group()
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.68), baseMat)
      base.position.y = 0.06
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.82, 8), coneMat)
      cone.position.y = 0.48
      cone.castShadow = true
      g.add(base, cone)
      base.position.y -= .45
      cone.position.y -= .45
      g.position.set(cx, .45, cz)
      physics.prop(g, .56, .9, 2)
      scene.add(g)
    })

    // Parking Pads + Upright Project Billboards
    const padMeshes: Record<string, THREE.Mesh> = {}
    const billboards: THREE.Mesh<THREE.BoxGeometry, THREE.Material[]>[] = []
    const texLoader = new THREE.TextureLoader()

    zones.forEach((zone) => {
      const accent = zone.project ? L : zone.category === "Experience" ? "#83caff" : "#ffb96c"
      // Glowing border outline
      const edges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(zone.w, zone.d))
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: accent }),
      )
      line.rotation.x = -Math.PI / 2
      line.position.set(zone.x, 0.03, zone.z)
      scene.add(line)

      // Translucent pad fill (brightens when parked)
      const fill = new THREE.Mesh(
        new THREE.PlaneGeometry(zone.w - 0.15, zone.d - 0.15),
        new THREE.MeshBasicMaterial({
          color: accent,
          transparent: true,
          opacity: 0.05,
        }),
      )
      fill.rotation.x = -Math.PI / 2
      fill.position.set(zone.x, 0.02, zone.z)
      scene.add(fill)
      padMeshes[zone.id] = fill

      // Ground title under pad
      addGroundLabel(zone.title, zone.x, zone.z, 6, 1.1, WH, 44)

      // Upright 3D Billboard behind Project pads
      if (zone.project) {
        const boardW = 5.4
        const boardH = 3.35
        let tex: THREE.Texture
        if (zone.project.id === "onehrms") {
          tex = texLoader.load(oneHrmsPreview)
          tex.colorSpace = THREE.SRGBColorSpace
        } else if (zone.project.id === "noesis") {
          tex = texLoader.load(noesisPreview)
          tex.colorSpace = THREE.SRGBColorSpace
        } else {
          tex = makeProjectBillboardTexture(zone.project)
        }
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(boardW, boardH, 0.18),
          [
            new THREE.MeshStandardMaterial({ color: 0x1a1b20 }),
            new THREE.MeshStandardMaterial({ color: 0x1a1b20 }),
            new THREE.MeshStandardMaterial({ color: 0x1a1b20 }),
            new THREE.MeshStandardMaterial({ color: 0x1a1b20 }),
            new THREE.MeshBasicMaterial({ map: tex }),
            new THREE.MeshStandardMaterial({ color: 0x121318 }),
          ],
        )
        const boardZ = zone.z + Math.sign(zone.z) * (zone.d / 2 + 1.3)
        board.position.set(zone.x, boardH / 2 + 0.35, boardZ)
        billboards.push(board)
        physics.barrier(zone.x, boardZ, boardW, .22, boardH + .35)
        board.castShadow = true
        board.receiveShadow = true
        scene.add(board)

        // Support posts
        const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.5, 8)
        const postMat = new THREE.MeshStandardMaterial({ color: 0x2a2c34 })
        ;[-1.8, 1.8].forEach((ox) => {
          const post = new THREE.Mesh(postGeo, postMat)
          post.position.set(zone.x + ox, 0.25, boardZ)
          scene.add(post)
        })
      }
    })

    // Unified Sculpted Car Container (instant swap, articulated rotating 5-spoke wheels)
    const car = new THREE.Group()
    let activeCarRig: CarRig | null = null
    const applyCarPreset = (id: CarPresetId) => {
      disposeMeshes(car)
      car.clear()
      const rig = buildProceduralCar(id)
      activeCarRig = rig
      car.add(rig.group)
    }

    swapCarRef.current = applyCarPreset
    applyCarPreset(carPreset)
    scene.add(car)

    // Recycle paired rear-tire marks during hard braking and lateral slides.
    const tracks = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(.18, 1),
      new THREE.MeshBasicMaterial({ color: 0x13181c, transparent: true, opacity: .45, depthWrite: false }),
      240,
    )
    tracks.count = 0
    tracks.frustumCulled = false
    scene.add(tracks)
    const lastTires = [new THREE.Vector3(), new THREE.Vector3()]
    const tire = new THREE.Vector3()
    const mark = new THREE.Object3D()
    let trackIndex = 0
    let skidding = false
    const clearInput = () => { keysRef.current = {} }
    const resetCar = () => {
      clearInput()
      physics.reset()
      tracks.count = trackIndex = 0
      skidding = false
      camera.position.set(0, 14, 15)
      setActiveZone(null)
    }
    resetCarRef.current = resetCar
    const onKeyDown = (e: KeyboardEvent) => {
      if (!running.current || e.target instanceof HTMLInputElement) return
      const key = e.key.toLowerCase()
      if (key.startsWith("arrow") || key === " ") e.preventDefault()
      keysRef.current[key] = true
      if (key === "r" && !e.repeat) resetCar()
      if (key === "enter" && !e.repeat && activeZoneRef.current && !(e.target instanceof HTMLButtonElement)) {
        triggerZoneAction(activeZoneRef.current)
      }
    }
    window.addEventListener("blur", clearInput)
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false
    }
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)

    const onResize = () => {
      if (!container) return
      camera.aspect = container.clientWidth / container.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }
    window.addEventListener("resize", onResize)

    // Animation loop
    let rafId = 0
    let lastTime = performance.now()

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      if (!running.current) clearInput()
      const { state, position } = physics
      const previousDistance = state.distance
      physics.update(running.current ? dt : 0, keysRef.current)
      const carX = position.x
      const carZ = position.z
      car.position.set(carX, 0, carZ)
      car.rotation.y = state.angle
      const sliding = state.slip > 2.3 || (keysRef.current[" "] && Math.abs(state.speed) > 3)
      if (sliding && running.current) {
        for (const [index, last] of lastTires.entries()) {
          tire.set(index ? .91 : -.91, .035, 1.08).applyQuaternion(car.quaternion).add(car.position)
          const length = tire.distanceTo(last)
          if (skidding && length < .05) continue
          if (skidding && length < 2) {
            mark.position.lerpVectors(last, tire, .5)
            mark.rotation.set(-Math.PI / 2, Math.atan2(tire.x - last.x, tire.z - last.z), 0, "YXZ")
            mark.scale.y = length + .01
            mark.updateMatrix()
            tracks.setMatrixAt(trackIndex, mark.matrix)
            trackIndex = (trackIndex + 1) % tracks.instanceMatrix.count
            tracks.count = Math.min(tracks.count + 1, tracks.instanceMatrix.count)
            tracks.instanceMatrix.needsUpdate = true
          }
          last.copy(tire)
        }
      }
      skidding = Boolean(sliding)
      if (activeCarRig) {
        const spin = (state.distance - previousDistance) / activeCarRig.wheelRadius
        for (const wheel of activeCarRig.wheels) {
          wheel.spinGroup.rotation.x -= spin
          if (wheel.isFront) wheel.steerGroup.rotation.y = state.steer
        }
        const body = activeCarRig.bodyGroup.rotation
        const pitch = THREE.MathUtils.clamp(state.acceleration * .0016, -.05, .035)
        const roll = THREE.MathUtils.clamp(-state.steer * state.speed ** 2 * .0008, -.072, .072)
        body.x = THREE.MathUtils.damp(body.x, pitch, 10, dt)
        body.z = THREE.MathUtils.damp(body.z, roll, 9, dt)
      }

      // Check parking pad proximity
      let foundZone: ZoneDef | null = null
      for (const z of zones) {
        const inside =
          Math.abs(carX - z.x) < z.w / 2 && Math.abs(carZ - z.z) < z.d / 2
        const fillMat = padMeshes[z.id].material as THREE.MeshBasicMaterial
        fillMat.opacity += ((inside ? 0.28 : 0.05) - fillMat.opacity) * 0.15
        if (inside) foundZone = z
      }
      if (foundZone?.id !== activeZoneRef.current?.id) {
        setActiveZone(foundZone)
      }

      // Keep north fixed while opening up the view ahead at speed.
      const lead = state.speed * .14
      const lookX = carX - Math.sin(state.angle) * lead
      const lookZ = carZ - Math.cos(state.angle) * lead
      const lift = Math.abs(state.speed) * .18 + Math.max(0, 1 - camera.aspect) * 8
      camera.position.x = THREE.MathUtils.damp(camera.position.x, lookX, 6, dt)
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 14 + lift, 4, dt)
      camera.position.z = THREE.MathUtils.damp(camera.position.z, lookZ + 15 + lift * .55, 6, dt)
      camera.lookAt(lookX, .4, lookZ)
      for (const board of billboards) {
        const gap = board.position.z - carZ
        board.visible = !(gap > 0 && gap < 5.5 && Math.abs(board.position.x - carX) < 4)
      }

      const map = mapRef.current?.getContext("2d")
      if (map) {
        map.setTransform(4, 0, 0, 4, 160, 132)
        map.clearRect(-40, -33, 80, 76)
        map.lineJoin = "round"
        map.lineWidth = 4
        map.strokeStyle = "#53606b"
        map.beginPath()
        map.roundRect(-loopX, -loopZ, loopX*2, loopZ*2, 6)
        map.moveTo(-loopX, 0)
        map.lineTo(loopX, 0)
        map.moveTo(0, -loopZ)
        map.lineTo(0, loopZ)
        map.stroke()
        map.fillStyle = "#cbd2d8"
        map.font = "bold 4px monospace"
        map.textAlign = "center"
        map.fillText("STACK", 0, -13)
        for (const stop of zones) {
          map.fillStyle = stop.project ? L : stop.category === "Experience" ? "#83caff" : "#ffb96c"
          map.fillRect(stop.x-1.7,stop.z-1.7,3.4,3.4)
        }
        map.save()
        map.translate(carX,carZ)
        map.rotate(-state.angle)
        map.fillStyle = "#fff"
        map.strokeStyle = "#111"
        map.lineWidth = .7
        map.beginPath()
        map.moveTo(0,-4)
        map.lineTo(2.9,3)
        map.lineTo(0,2)
        map.lineTo(-2.9,3)
        map.closePath()
        map.fill()
        map.stroke()
        map.restore()
        map.fillStyle = WH
        map.font = "bold 5.5px monospace"
        map.fillText(Math.round(Math.abs(state.speed)*3.6) + " km/h",0,halfDepth+9)
      }

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("blur", clearInput)
      disposeMeshes(scene)
      dirLight.shadow.dispose()
      renderer.dispose()
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [triggerZoneAction])

  const bindTouchKey = (key: string) => ({
    onPointerDown: () => {
      keysRef.current[key] = true
    },
    onPointerUp: () => {
      keysRef.current[key] = false
    },
    onPointerCancel: () => {
      keysRef.current[key] = false
    },
    onPointerLeave: () => {
      keysRef.current[key] = false
    },
  })

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: BOARD,
        overflow: "hidden",
        fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

      {/* ── Top-Left HUD: Back to Canvas ── */}
      <button
        type="button"
        onClick={onExitToCanvas}
        style={{
          position: "fixed",
          top: 16,
          left: 16,
          minHeight: 40,
          padding: "0 16px",
          borderRadius: "999px",
          border: "1px solid rgba(244,244,246,0.18)",
          background: "rgba(15,16,18,0.85)",
          color: WH,
          fontSize: "0.875rem",
          fontWeight: 500,
          cursor: "pointer",
          backdropFilter: "blur(8px)",
          zIndex: 20,
        }}
      >
        ← Canvas view
      </button>

      {/* ── Top-Right HUD: Car Switcher, Reset & Resume ── */}
      <div style={{ position: "fixed", top: 16, right: 16, display: "flex", gap: 8, zIndex: 20, alignItems: "center" }}>
        {started && (
          <div
            className="hidden sm:flex"
            style={{
              gap: 4,
              background: "rgba(15,16,18,0.85)",
              border: "1px solid rgba(244,244,246,0.16)",
              borderRadius: "999px",
              padding: "4px 6px",
              backdropFilter: "blur(8px)",
            }}
          >
            {CAR_PRESETS.map((p) => {
              const active = carPreset === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p.id)}
                  title={p.name}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    border: active ? "2px solid #fff" : "1px solid rgba(255,255,255,0.2)",
                    background: p.color,
                    cursor: "pointer",
                  }}
                />
              )
            })}
          </div>
        )}
        <button
          type="button"
          onClick={() => resetCarRef.current()}
          aria-label="Reset car"
          style={{
            minHeight: 40,
            padding: "0 16px",
            borderRadius: "999px",
            border: "1px solid rgba(244,244,246,0.18)",
            background: "rgba(15,16,18,0.85)",
            color: WH,
            fontSize: "0.875rem",
            fontWeight: 500,
            cursor: "pointer",
            backdropFilter: "blur(8px)",
          }}
        >
          ↺ Reset
        </button>
        <button
          type="button"
          onClick={onOpenResume}
          style={{
            minHeight: 40,
            padding: "0 18px",
            borderRadius: "999px",
            border: "none",
            background: L,
            color: "#06120d",
            fontSize: "0.875rem",
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <span>Resume</span>
          <ArrowUpRight size={14} />
        </button>
      </div>

      {started && (
        <canvas ref={mapRef} width={320} height={304} aria-label="Drive map and speed"
          className="pointer-events-none fixed right-4 top-18 z-10 w-24 rounded-xl border border-white/15 bg-[#0f1012]/85 md:top-auto md:bottom-4 md:w-40" />
      )}

      {/* ── Bottom-Left Keyboard Hint (Desktop) ── */}
      {started && !activeZone && (
        <div
          className="font-mono hidden md:block"
          style={{
            position: "fixed",
            bottom: 16,
            left: 16,
            fontSize: "0.75rem",
            color: DM,
            background: "rgba(15,16,18,0.75)",
            padding: "6px 12px",
            borderRadius: "8px",
            zIndex: 15,
          }}
        >
          WASD / arrows to drive · Space to drift · R to reset · park on a pad to open it
        </div>
      )}

      {/* ── Touch Controls (Mobile / Coarse Pointer) ── */}
      {started && (
        <div
          className="flex md:hidden"
          style={{
            position: "fixed",
            bottom: 18,
            left: 16,
            right: 16,
            justifyContent: "space-between",
            alignItems: "center",
            pointerEvents: "none",
            zIndex: 25,
          }}
        >
          <div style={{ display: "flex", gap: 10, pointerEvents: "auto" }}>
            <TouchBtn label="◀" {...bindTouchKey("arrowleft")} />
            <TouchBtn label="▶" {...bindTouchKey("arrowright")} />
          </div>
          <div style={{ display: "flex", gap: 10, pointerEvents: "auto" }}>
            <TouchBtn label="REV" {...bindTouchKey("arrowdown")} />
            <TouchBtn label="GAS" accent {...bindTouchKey("arrowup")} />
          </div>
        </div>
      )}

      {/* ── Active Parking Pad Zone Card ── */}
      {started && activeZone && (
        <div
          style={{
            position: "fixed",
            bottom: "clamp(92px, 12vh, 120px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: "min(92vw, 28rem)",
            background: "rgba(15,16,18,0.95)",
            border: "1px solid rgba(244,244,246,0.16)",
            borderRadius: "16px",
            padding: "20px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.75)",
            backdropFilter: "blur(12px)",
            zIndex: 30,
          }}
        >
          <div
            className="font-mono"
            style={{ fontSize: "0.72rem", color: L, fontWeight: 600, marginBottom: 4 }}
          >
            {activeZone.category}
          </div>
          <h3
            className="font-cond"
            style={{
              fontSize: "2rem",
              fontWeight: 900,
              color: WH,
              margin: "0 0 2px",
              lineHeight: 1,
            }}
          >
            {activeZone.title}
          </h3>
          <div style={{ fontSize: "0.85rem", color: DM, marginBottom: 10 }}>
            {activeZone.subtitle}
          </div>
          <p
            style={{
              fontSize: "0.86rem",
              color: "rgba(244,244,246,0.8)",
              lineHeight: 1.5,
              margin: "0 0 16px",
            }}
          >
            {activeZone.description}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              onClick={() => triggerZoneAction(activeZone)}
              style={{
                background: L,
                color: "#06120d",
                fontWeight: 700,
                fontSize: "0.88rem",
                padding: "10px 18px",
                borderRadius: "999px",
                border: "none",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>{activeZone.ctaLabel}</span>
              <ArrowUpRight size={14} />
            </button>
            <span className="font-mono" style={{ fontSize: "0.72rem", color: DM }}>
              or press Enter
            </span>
          </div>
        </div>
      )}

      {/* ── Initial "Take it for a spin" Intro Card ── */}
      {!started && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(10,10,12,0.55)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 40,
          }}
        >
          <div
            style={{
              maxWidth: 440,
              width: "100%",
              background: "rgba(18,19,23,0.96)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "20px",
              padding: "32px",
              boxShadow: "0 30px 90px rgba(0,0,0,0.8)",
              textAlign: "center",
            }}
          >
            <h2
              style={{
                fontSize: "2rem",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: WH,
                margin: "0 0 12px",
              }}
            >
              Take it for a spin
            </h2>
            <p
              style={{
                fontSize: "0.95rem",
                color: DM,
                lineHeight: 1.6,
                margin: "0 0 18px",
              }}
            >
              Drive around my work. Crash into the tech stack, inspect 3D project billboards, and park on a pad to open a project, role, or way to reach me.
            </p>

            {/* Type-to-Switch Garage Input + Preset Pills */}
            <div style={{ marginBottom: 20, textAlign: "left" }}>
              <input
                type="text"
                value={carQuery}
                onChange={(e) => handleCarTypeInput(e.target.value)}
                placeholder='Type a ride: "mustang", "ferrari", "black", "lime"...'
                className="font-mono"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: "rgba(10,10,12,0.85)",
                  color: WH,
                  fontSize: "0.78rem",
                  outline: "none",
                  marginBottom: 10,
                }}
              />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                {CAR_PRESETS.map((p) => {
                  const active = carPreset === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPreset(p.id)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "5px 10px",
                        borderRadius: "999px",
                        border: `1px solid ${active ? p.color : "rgba(255,255,255,0.14)"}`,
                        background: active ? "rgba(255,255,255,0.08)" : "transparent",
                        color: active ? WH : DM,
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: p.color,
                        }}
                      />
                      <span>{p.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStarted(true)}
              style={{
                background: L,
                color: "#06120d",
                fontWeight: 700,
                fontSize: "1rem",
                padding: "13px 28px",
                borderRadius: "999px",
                border: "none",
                cursor: "pointer",
                marginBottom: 16,
              }}
            >
              Start driving
            </button>
            <div className="font-mono" style={{ fontSize: "0.74rem", color: "#6b6e78", marginBottom: 10 }}>
              WASD or arrow keys · R resets the car
            </div>
            <button
              type="button"
              onClick={onExitToCanvas}
              style={{
                background: "transparent",
                border: "none",
                color: DM,
                fontSize: "0.82rem",
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Just want the facts? Back to Portfolio
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function TouchBtn({
  label,
  accent,
  ...props
}: {
  label: string
  accent?: boolean
} & React.HTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      style={{
        touchAction: "none",
        width: 62,
        height: 62,
        borderRadius: "50%",
        border: accent ? "none" : "1px solid rgba(255,255,255,0.2)",
        background: accent ? L : "rgba(18,19,23,0.88)",
        color: accent ? "#06120d" : WH,
        fontWeight: 700,
        fontSize: "0.8rem",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  )
}
