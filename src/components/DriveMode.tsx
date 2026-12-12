import React, { useEffect, useRef, useState, useCallback } from "react"
import * as THREE from "three"
import { RESUME_DATA, Project } from "../data/resumeData"
import oneHrmsPreview from "../assets/onehrms-preview.jpg"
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

function buildProceduralCar(presetId: CarPresetId): THREE.Group {
  const group = new THREE.Group()
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x101012, roughness: 0.85 })
  const hubMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.4 })
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.35 })
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff3b1f })

  const addWheels = (wCoords: [number, number, number][], radius = 0.35) => {
    wCoords.forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.24, 14), wheelMat)
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(wx, wy, wz)
      wheel.castShadow = true
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, 0.26, 10), hubMat)
      hub.rotation.z = Math.PI / 2
      hub.position.set(wx, wy, wz)
      group.add(wheel, hub)
    })
  }

  if (presetId === "ferrari" || presetId === "black") {
    // Low-slung wedge supercar (Ferrari Red or Stealth Black)
    const paint = presetId === "ferrari" ? 0xdc2626 : 0x1e2028
    const bodyMat = new THREE.MeshStandardMaterial({ color: paint, roughness: 0.42, metalness: 0.15 })

    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.46, 3.35), bodyMat)
    lowerBody.position.set(0, 0.44, 0)
    lowerBody.castShadow = true
    group.add(lowerBody)

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.2, 1.15), bodyMat)
    hood.position.set(0, 0.62, -1.02)
    hood.rotation.x = 0.14
    hood.castShadow = true
    group.add(hood)

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 1.45), cabinMat)
    cabin.position.set(0, 0.84, 0.05)
    cabin.castShadow = true
    group.add(cabin)

    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 0.28), cabinMat)
    spoiler.position.set(0, 0.8, 1.5)
    spoiler.castShadow = true
    group.add(spoiler)

    ;[-0.64, 0.64].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.1), headMat)
      hl.position.set(lx, 0.5, -1.68)
      const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), tailMat)
      tl.rotation.x = Math.PI / 2
      tl.position.set(lx, 0.52, 1.68)
      group.add(hl, tl)
    })

    addWheels(
      [
        [-0.95, 0.34, -1.02],
        [0.95, 0.34, -1.02],
        [-0.95, 0.34, 1.02],
        [0.95, 0.34, 1.02],
      ],
      0.34,
    )
    return group
  }

  if (presetId === "mustang") {
    // Stylized 1965 Mustang fastback with twin white racing stripes
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45, metalness: 0.15 })
    const stripePaint = new THREE.MeshStandardMaterial({ color: 0xf4f4f6, roughness: 0.5 })

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.58, 3.3), bodyMat)
    chassis.position.set(0, 0.5, 0)
    chassis.castShadow = true
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.46, 1.55), cabinMat)
    cabin.position.set(0, 0.98, 0.1)
    cabin.castShadow = true
    group.add(chassis, cabin)

    // Twin racing stripes along hood & trunk
    ;[-0.22, 0.22].forEach((sx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 3.22), stripePaint)
      stripe.position.set(sx, 0.8, 0)
      group.add(stripe)
    })

    ;[-0.6, 0.6].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), headMat)
      hl.rotation.x = Math.PI / 2
      hl.position.set(lx, 0.54, -1.66)
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), tailMat)
      tl.position.set(lx, 0.54, 1.66)
      group.add(hl, tl)
    })

    addWheels([
      [-0.94, 0.35, -1.0],
      [0.94, 0.35, -1.0],
      [-0.94, 0.35, 1.0],
      [0.94, 0.35, 1.0],
    ])
    return group
  }

  // Default: KB Neon Lime Boxy Coupe
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc5f82a, roughness: 0.38 })
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 3.1), bodyMat)
  chassis.position.y = 0.55
  chassis.castShadow = true
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.55, 1.65), cabinMat)
  cabin.position.set(0, 1.12, -0.1)
  cabin.castShadow = true
  group.add(chassis, cabin)
  ;[-0.55, 0.55].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headMat)
    hl.position.set(lx, 0.58, -1.56)
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), tailMat)
    tl.position.set(lx, 0.58, 1.56)
    group.add(hl, tl)
  })
  addWheels([
    [-0.92, 0.35, -0.95],
    [0.92, 0.35, -0.95],
    [-0.92, 0.35, 0.95],
    [0.92, 0.35, 0.95],
  ])
  return group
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

interface PhysicsCube {
  mesh: THREE.Mesh
  vx: number
  vy: number
  vz: number
  rx: number
  ry: number
  rz: number
  size: number
}

function makeAsphaltTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#16171c"
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 256
    const v = 18 + Math.floor(Math.random() * 18)
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 4})`
    ctx.fillRect(x, y, 1.5, 1.5)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(8, 8)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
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
  ctx.font = '700 84px "Fira Code", monospace'
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(label, 256, 256)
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
  onExitToCanvas,
  onOpenResume,
  onSelectProject,
}: {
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
    scene.background = new THREE.Color(BOARD)
    scene.fog = new THREE.Fog(BOARD, 36, 76)

    const camera = new THREE.PerspectiveCamera(
      38,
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
    container.appendChild(renderer.domElement)

    // Clean, Crisp Diorama Lighting (velvety dark floor + sharp directional shadow)
    scene.add(new THREE.AmbientLight(0xffffff, 0.42))
    scene.add(new THREE.HemisphereLight(0xf4f4f6, 0x0b0c0f, 0.45))
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.4)
    dirLight.position.set(16, 28, 14)
    dirLight.castShadow = true
    dirLight.shadow.mapSize.set(2048, 2048)
    dirLight.shadow.camera.near = 2
    dirLight.shadow.camera.far = 85
    const sBound = 32
    dirLight.shadow.camera.left = -sBound
    dirLight.shadow.camera.right = sBound
    dirLight.shadow.camera.top = sBound
    dirLight.shadow.camera.bottom = -sBound
    scene.add(dirLight)

    // Unified Clean Matte Dark Grid Floor
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshStandardMaterial({ color: 0x0d0e11, roughness: 0.96 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    const grid = new THREE.GridHelper(120, 48, 0x22242c, 0x16181f)
    grid.position.y = 0.01
    scene.add(grid)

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
    addGroundLabel("THE STACK ^", 0, -6.2, 8, 1.4, L, 40)
    addGroundLabel("PROJECTS >", 7.2, 0, 7, 1.3, L, 40)
    addGroundLabel("< EXPERIENCE", -7.5, 0, 8, 1.3, L, 40)
    addGroundLabel("CONTACT v", 0, 9.2, 7.5, 1.3, L, 40)
    addGroundLabel("LET'S BUILD SOMETHING", 0, 14.5, 12, 1.8, WH, 38)

    // Knockable 3D Name Blocks (K O U S H I K) in front of spawn
    const nameLetters = ["K", "O", "U", "S", "H", "I", "K"]
    const cubes: PhysicsCube[] = []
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
      cubes.push({ mesh, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, size })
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
      cubes.push({ mesh, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, size })
    })

    // Northern Pine Trees (muted deep forest green, low env reflection)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95, envMapIntensity: 0.2 })
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e402c, roughness: 0.9, envMapIntensity: 0.2 })
    for (let tx = -18; tx <= 18; tx += 4.5) {
      const tree = new THREE.Group()
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.2, 6), trunkMat)
      trunk.position.y = 0.6
      trunk.castShadow = true
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 7), leafMat)
      cone1.position.y = 2.2
      cone1.castShadow = true
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 7), leafMat)
      cone2.position.y = 3.4
      cone2.castShadow = true
      tree.add(trunk, cone1, cone2)
      tree.position.set(tx, 0, -21 - (Math.abs(tx) % 3))
      scene.add(tree)
    }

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
      g.position.set(cx, 0, cz)
      scene.add(g)
    })

    // Parking Pads + Upright Project Billboards
    const padMeshes: Record<string, THREE.Mesh> = {}
    const texLoader = new THREE.TextureLoader()

    zones.forEach((zone) => {
      // Glowing border outline
      const edges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(zone.w, zone.d))
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: L }),
      )
      line.rotation.x = -Math.PI / 2
      line.position.set(zone.x, 0.03, zone.z)
      scene.add(line)

      // Translucent pad fill (brightens when parked)
      const fill = new THREE.Mesh(
        new THREE.PlaneGeometry(zone.w - 0.15, zone.d - 0.15),
        new THREE.MeshBasicMaterial({
          color: L,
          transparent: true,
          opacity: 0.05,
        }),
      )
      fill.rotation.x = -Math.PI / 2
      fill.position.set(zone.x, 0.02, zone.z)
      scene.add(fill)
      padMeshes[zone.id] = fill

      // Ground title under pad
      addGroundLabel(zone.title, zone.x, zone.z + zone.d / 2 + 0.85, 4.6, 0.85, WH, 36)

      // Upright 3D Billboard behind Project pads
      if (zone.project) {
        const boardW = 5.4
        const boardH = 3.35
        let tex: THREE.Texture
        if (zone.project.id === "onehrms") {
          tex = texLoader.load(oneHrmsPreview)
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
        board.position.set(zone.x, boardH / 2 + 0.35, zone.z - zone.d / 2 - 1.3)
        board.castShadow = true
        board.receiveShadow = true
        scene.add(board)

        // Support posts
        const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.5, 8)
        const postMat = new THREE.MeshStandardMaterial({ color: 0x2a2c34 })
        ;[-1.8, 1.8].forEach((ox) => {
          const post = new THREE.Mesh(postGeo, postMat)
          post.position.set(zone.x + ox, 0.25, zone.z - zone.d / 2 - 1.3)
          scene.add(post)
        })
      }
    })

    // Unified Low-Poly Car Container (instant swap, cohesive satin finish)
    const car = new THREE.Group()
    const applyCarPreset = (id: CarPresetId) => {
      while (car.children.length > 0) car.remove(car.children[0])
      car.add(buildProceduralCar(id))
    }

    swapCarRef.current = applyCarPreset
    applyCarPreset(carPreset)
    scene.add(car)

    // Car physics state
    let carX = 0
    let carZ = 0
    let carAngle = 0
    let carSpeed = 0

    const resetCar = () => {
      carX = 0
      carZ = 0
      carAngle = 0
      carSpeed = 0
      car.position.set(0, 0, 0)
      car.rotation.y = 0
    }
    resetCarRef.current = resetCar

    // Input handlers
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true
      if (e.key.toLowerCase() === "r") resetCar()
      if (e.key === "Enter" && activeZoneRef.current) {
        triggerZoneAction(activeZoneRef.current)
      }
    }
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

      const keys = keysRef.current
      const forward = keys["w"] || keys["arrowup"]
      const backward = keys["s"] || keys["arrowdown"]
      const left = keys["a"] || keys["arrowleft"]
      const right = keys["d"] || keys["arrowright"]

      const accel = 22
      const maxSpeed = 13.5
      if (forward) carSpeed = Math.min(maxSpeed, carSpeed + accel * dt)
      else if (backward) carSpeed = Math.max(-maxSpeed * 0.65, carSpeed - accel * dt)
      else carSpeed *= Math.pow(0.06, dt) // smooth friction

      if (Math.abs(carSpeed) > 0.25) {
        const steerDir = carSpeed >= 0 ? 1 : -1
        const steerRate = 2.6
        if (left) carAngle += steerRate * steerDir * dt
        if (right) carAngle -= steerRate * steerDir * dt
      }

      // Move car along facing vector (-Z is forward)
      carX -= Math.sin(carAngle) * carSpeed * dt
      carZ -= Math.cos(carAngle) * carSpeed * dt

      // Soft world bounds
      carX = Math.max(-34, Math.min(34, carX))
      carZ = Math.max(-28, Math.min(28, carZ))

      car.position.set(carX, 0, carZ)
      car.rotation.y = carAngle

      // Update knockable physics cubes
      cubes.forEach((c) => {
        const dx = c.mesh.position.x - carX
        const dz = c.mesh.position.z - carZ
        const dist = Math.hypot(dx, dz)
        const minDist = 1.65
        if (dist < minDist && dist > 0.001) {
          const nx = dx / dist
          const nz = dz / dist
          const impact = Math.max(4, Math.abs(carSpeed) * 1.15)
          c.vx += nx * impact
          c.vz += nz * impact
          c.vy = 2.8
          c.rx = (Math.random() - 0.5) * 8
          c.rz = (Math.random() - 0.5) * 8
        }

        // Apply cube physics & gravity
        c.mesh.position.x += c.vx * dt
        c.mesh.position.z += c.vz * dt
        c.mesh.position.y += c.vy * dt
        c.vy -= 14 * dt
        if (c.mesh.position.y <= c.size / 2) {
          c.mesh.position.y = c.size / 2
          c.vy = Math.abs(c.vy) > 1.2 ? -c.vy * 0.32 : 0
        }
        c.vx *= Math.pow(0.12, dt)
        c.vz *= Math.pow(0.12, dt)
        c.mesh.rotation.x += c.rx * dt
        c.mesh.rotation.z += c.rz * dt
        c.rx *= Math.pow(0.15, dt)
        c.rz *= Math.pow(0.15, dt)
      })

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

      // Steady angled 3/4 overhead diorama camera (keeps world & labels upright)
      const targetCamX = carX
      const targetCamY = 13.5
      const targetCamZ = carZ + 14.5
      const camSmooth = 1 - Math.exp(-dt * 6)
      camera.position.x += (targetCamX - camera.position.x) * camSmooth
      camera.position.y += (targetCamY - camera.position.y) * camSmooth
      camera.position.z += (targetCamZ - camera.position.z) * camSmooth
      camera.lookAt(carX, 0.4, carZ)

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("resize", onResize)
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
          WASD / arrows to drive · R to reset · park on a pad to open it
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
            bottom: 28,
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
