import React, { useEffect, useRef, useState } from "react"

interface PageLoaderProps {
  onComplete?: () => void
  forceShow?: boolean
}

// ── 3D Point & Cube Definition ──
interface Point3D {
  x: number
  y: number
  z: number
}

interface Cube {
  orbitIndex: number
  orbitParam: number // 0 to 1
  rotX: number
  rotY: number
  rotZ: number
  rotSpeedX: number
  rotSpeedY: number
  rotSpeedZ: number
  size: number
  burstVec: Point3D // Directional vector during Phase 4
  settlePos: Point3D // Cartesian coordinates during Phase 5-6
}

export function PageLoader({ onComplete, forceShow = false }: PageLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [progress, setProgress] = useState<number>(0)
  const [isDone, setIsDone] = useState<boolean>(false)
  const [shouldRender, setShouldRender] = useState<boolean>(true)

  const TOTAL_DURATION = 3000 // 3.0s total continuous choreography

  useEffect(() => {
    let isMounted = true
    let reqId: number | null = null
    let timeoutId1: NodeJS.Timeout | null = null
    let timeoutId2: NodeJS.Timeout | null = null

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) return

    // Small, ultra-lightweight offscreen canvas exclusively for the KOUSHIK text badge (520x140)
    // Sized once to ~290KB of RAM to prevent GPU memory pressure or Skia process crashes on Chrome
    const textCanvas = document.createElement("canvas")
    const textCtx = textCanvas.getContext("2d")
    const TEXT_W = 520
    const TEXT_H = 140

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      if (!canvas || !isMounted) return
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      // Sized proportionally to dpr for crisp text
      textCanvas.width = Math.floor(TEXT_W * dpr)
      textCanvas.height = Math.floor(TEXT_H * dpr)
    }

    resize()
    window.addEventListener("resize", resize)

    // Keyboard shortcut to skip immediately: ESC
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!isMounted) return
        setIsDone(true)
        timeoutId1 = setTimeout(() => {
          if (isMounted) {
            setShouldRender(false)
            if (onComplete) onComplete()
          }
        }, 150)
      }
    }
    window.addEventListener("keydown", handleKeyDown)

    // ── 8 3D Wireframe Cubes (Matching Storyboard Frames 04–12) ──
    const cubes: Cube[] = [
      {
        orbitIndex: 0,
        orbitParam: 0.12,
        rotX: 0.4,
        rotY: 0.8,
        rotZ: 0.2,
        rotSpeedX: 3.2,
        rotSpeedY: 4.1,
        rotSpeedZ: 2.5,
        size: 24,
        burstVec: { x: -280, y: -160, z: 90 },
        settlePos: { x: -320, y: -130, z: 0 },
      },
      {
        orbitIndex: 0,
        orbitParam: 0.45,
        rotX: 1.1,
        rotY: 0.3,
        rotZ: 0.7,
        rotSpeedX: 4.0,
        rotSpeedY: 2.8,
        rotSpeedZ: 3.6,
        size: 28,
        burstVec: { x: 310, y: 150, z: 120 },
        settlePos: { x: 340, y: 130, z: 0 },
      },
      {
        orbitIndex: 0,
        orbitParam: 0.78,
        rotX: 0.6,
        rotY: 1.2,
        rotZ: 0.5,
        rotSpeedX: 2.9,
        rotSpeedY: 3.8,
        rotSpeedZ: 4.2,
        size: 22,
        burstVec: { x: -230, y: 170, z: -70 },
        settlePos: { x: -270, y: 150, z: 0 },
      },
      {
        orbitIndex: 1,
        orbitParam: 0.25,
        rotX: 0.9,
        rotY: 0.4,
        rotZ: 1.1,
        rotSpeedX: 3.5,
        rotSpeedY: 4.4,
        rotSpeedZ: 2.2,
        size: 26,
        burstVec: { x: 260, y: -170, z: 100 },
        settlePos: { x: 290, y: -150, z: 0 },
      },
      {
        orbitIndex: 1,
        orbitParam: 0.65,
        rotX: 0.3,
        rotY: 1.0,
        rotZ: 0.8,
        rotSpeedX: 4.2,
        rotSpeedY: 3.1,
        rotSpeedZ: 3.9,
        size: 24,
        burstVec: { x: -340, y: -40, z: 130 },
        settlePos: { x: -370, y: -30, z: 0 },
      },
      {
        orbitIndex: 2,
        orbitParam: 0.35,
        rotX: 0.7,
        rotY: 0.9,
        rotZ: 0.3,
        rotSpeedX: 3.8,
        rotSpeedY: 3.7,
        rotSpeedZ: 2.9,
        size: 22,
        burstVec: { x: 130, y: 220, z: -80 },
        settlePos: { x: 150, y: 190, z: 0 },
      },
      {
        orbitIndex: 2,
        orbitParam: 0.85,
        rotX: 0.5,
        rotY: 0.6,
        rotZ: 1.3,
        rotSpeedX: 2.7,
        rotSpeedY: 4.5,
        rotSpeedZ: 3.3,
        size: 25,
        burstVec: { x: -140, y: -210, z: 70 },
        settlePos: { x: -160, y: -190, z: 0 },
      },
      {
        orbitIndex: 1,
        orbitParam: 0.92,
        rotX: 1.2,
        rotY: 0.5,
        rotZ: 0.4,
        rotSpeedX: 4.5,
        rotSpeedY: 2.5,
        rotSpeedZ: 4.0,
        size: 20,
        burstVec: { x: 380, y: -30, z: 80 },
        settlePos: { x: 400, y: -20, z: 0 },
      },
    ]

    const baseCubeVerts: Point3D[] = [
      { x: -1, y: -1, z: -1 },
      { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 },
      { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 },
      { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 },
      { x: -1, y: 1, z: 1 },
    ]

    const cubeEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ]

    // ── 3D Perspective Math ──
    const FOV = 650

    const rotX = (p: Point3D, rad: number): Point3D => {
      const c = Math.cos(rad)
      const s = Math.sin(rad)
      return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c }
    }

    const rotY = (p: Point3D, rad: number): Point3D => {
      const c = Math.cos(rad)
      const s = Math.sin(rad)
      return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c }
    }

    const rotZ = (p: Point3D, rad: number): Point3D => {
      const c = Math.cos(rad)
      const s = Math.sin(rad)
      return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z }
    }

    const project = (p: Point3D, cx: number, cy: number, scaleFactor: number = 1) => {
      const scale = (FOV / (FOV + p.z)) * scaleFactor
      return {
        x: cx + p.x * scale,
        y: cy + p.y * scale,
        scale,
        depth: p.z,
      }
    }

    // ── Parametric 3D Gyroscopic Orbits ──
    const getOrbitPoint = (orbitIndex: number, u: number): Point3D => {
      const rad = u * Math.PI * 2
      if (orbitIndex === 0) {
        const p: Point3D = { x: 380 * Math.cos(rad), y: 110 * Math.sin(rad), z: 0 }
        return rotZ(rotX(p, 0.35), -0.15)
      } else if (orbitIndex === 1) {
        const p: Point3D = { x: 340 * Math.cos(rad), y: 125 * Math.sin(rad), z: 0 }
        return rotZ(rotX(p, 1.15), 0.52)
      } else {
        const p: Point3D = { x: 360 * Math.cos(rad), y: 105 * Math.sin(rad), z: 0 }
        return rotZ(rotX(p, -0.92), -0.62)
      }
    }

    // Camo Palette: Dark Forest, Terminal Green, Matrix Green, Lime, White
    const camoPalette = [
      "#0a1f0a",
      "#143d14",
      "#246e24",
      "#38a82b",
      "#a3e635",
      "#ffffff",
    ]

    let startTime: number | null = null
    let hasCompleted = false

    const render = (timestamp: number) => {
      if (!isMounted) return
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const t = Math.min(1, elapsed / TOTAL_DURATION)
      const currentPct = Math.min(100, Math.floor(t * 100))
      setProgress(currentPct)

      ctx.save()
      ctx.scale(dpr, dpr)

      // Matte dark background — Zero blur
      ctx.fillStyle = "#050705"
      ctx.fillRect(0, 0, width, height)

      const cx = width / 2
      const cy = height / 2
      const responsiveScale = Math.min(1, Math.max(0.65, width / 950))

      // ── Storyboard Phases ──
      const p1 = Math.min(1, Math.max(0, (t - 0.0) / 0.08))
      const p2 = Math.min(1, Math.max(0, (t - 0.08) / 0.17))
      const p3 = Math.min(1, Math.max(0, (t - 0.25) / 0.25))
      const p4 = Math.min(1, Math.max(0, (t - 0.5) / 0.24))
      const p5 = Math.min(1, Math.max(0, (t - 0.74) / 0.18))
      const p6 = Math.min(1, Math.max(0, (t - 0.92) / 0.08))

      // ── 1. BACKGROUND CARTESIAN BLUEPRINT GRID (Phases 4–6) ──
      if (p4 > 0) {
        ctx.save()
        const gridAlpha = (p5 > 0 ? (p6 > 0 ? 0.25 : 0.35) : p4 * 0.3)
        ctx.strokeStyle = `rgba(32, 68, 32, ${gridAlpha})`
        ctx.lineWidth = 1
        const gridSize = 50 * responsiveScale
        const startX = cx % gridSize
        const startY = cy % gridSize

        ctx.beginPath()
        for (let x = startX; x < width; x += gridSize) {
          ctx.moveTo(x, 0)
          ctx.lineTo(x, height)
        }
        for (let y = startY; y < height; y += gridSize) {
          ctx.moveTo(0, y)
          ctx.lineTo(width, y)
        }
        ctx.stroke()

        ctx.fillStyle = `rgba(163, 230, 53, ${gridAlpha * 0.8})`
        for (let x = startX; x < width; x += gridSize * 2) {
          for (let y = startY; y < height; y += gridSize * 2) {
            ctx.fillRect(x - 2, y, 5, 1)
            ctx.fillRect(x, y - 2, 1, 5)
          }
        }
        ctx.restore()
      }

      // ── 2. 3D GYROSCOPIC ORBITAL RINGS (Phases 2–4) ──
      const orbitOpacity = p2 > 0 ? (p4 > 0 ? 1 - p4 : 1) : 0
      if (orbitOpacity > 0.01) {
        ctx.save()
        for (let oIdx = 0; oIdx < 3; oIdx++) {
          const segments = 90
          for (let s = 0; s < segments; s++) {
            const u1 = s / segments
            const u2 = (s + 1) / segments
            const pt1 = getOrbitPoint(oIdx, u1)
            const pt2 = getOrbitPoint(oIdx, u2)

            const pr1 = project(pt1, cx, cy, responsiveScale)
            const pr2 = project(pt2, cx, cy, responsiveScale)

            const isFront = (pr1.depth + pr2.depth) / 2 > 0
            ctx.beginPath()
            ctx.moveTo(pr1.x, pr1.y)
            ctx.lineTo(pr2.x, pr2.y)
            ctx.lineWidth = isFront ? 1.4 : 1.0
            ctx.strokeStyle = isFront
              ? `rgba(163, 230, 53, ${orbitOpacity * 0.85})`
              : `rgba(20, 50, 20, ${orbitOpacity * 0.6})`
            ctx.stroke()
          }

          const beadU = ((t * 1.8) + oIdx * 0.33) % 1
          const beadPt = getOrbitPoint(oIdx, beadU)
          const beadPr = project(beadPt, cx, cy, responsiveScale)
          ctx.fillStyle = "#a3e635"
          ctx.beginPath()
          ctx.arc(beadPr.x, beadPr.y, 2.2 * beadPr.scale, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // ── 3. 3D WIREFRAME COORDINATE SPHERE (Phase 3: Frames 05–06) ──
      const sphereOpacity = p3 > 0 ? (p4 > 0 ? 1 - p4 : p3) : 0
      if (sphereOpacity > 0.02) {
        ctx.save()
        const sphR = 210
        const sphRotY = t * 1.3
        const sphRotX = 0.32

        // 5 Latitude rings
        const latAngles = [-0.8, -0.4, 0, 0.4, 0.8]
        latAngles.forEach((lat) => {
          const r = sphR * Math.cos(lat)
          const y = sphR * Math.sin(lat)
          ctx.beginPath()
          for (let i = 0; i <= 48; i++) {
            const a = (i / 48) * Math.PI * 2
            let p: Point3D = { x: r * Math.cos(a), y: y, z: r * Math.sin(a) }
            p = rotY(p, sphRotY)
            p = rotX(p, sphRotX)
            const pr = project(p, cx, cy, responsiveScale)
            if (i === 0) ctx.moveTo(pr.x, pr.y)
            else ctx.lineTo(pr.x, pr.y)
          }
          ctx.strokeStyle = `rgba(28, 65, 28, ${sphereOpacity * 0.5})`
          ctx.lineWidth = 1
          ctx.stroke()
        })

        // 6 Longitude meridians
        for (let m = 0; m < 6; m++) {
          const mAngle = (m / 6) * Math.PI
          ctx.beginPath()
          for (let i = 0; i <= 48; i++) {
            const a = (i / 48) * Math.PI * 2
            let p: Point3D = {
              x: sphR * Math.sin(a) * Math.cos(mAngle),
              y: sphR * Math.cos(a),
              z: sphR * Math.sin(a) * Math.sin(mAngle),
            }
            p = rotY(p, sphRotY)
            p = rotX(p, sphRotX)
            const pr = project(p, cx, cy, responsiveScale)
            if (i === 0) ctx.moveTo(pr.x, pr.y)
            else ctx.lineTo(pr.x, pr.y)
          }
          ctx.strokeStyle = `rgba(28, 65, 28, ${sphereOpacity * 0.5})`
          ctx.lineWidth = 1
          ctx.stroke()
        }
        ctx.restore()
      }

      // ── 4. 3D WIREFRAME CUBES (Phases 3–6) ──
      if (p3 > 0) {
        ctx.save()
        cubes.forEach((cube) => {
          let centerPos: Point3D

          if (p4 <= 0) {
            const u = (cube.orbitParam + t * 1.1) % 1
            centerPos = getOrbitPoint(cube.orbitIndex, u)
          } else if (p5 <= 0) {
            const basePos = getOrbitPoint(cube.orbitIndex, (cube.orbitParam + 0.5 * 1.1) % 1)
            const easeBurst = 1 - Math.pow(1 - p4, 3)
            centerPos = {
              x: basePos.x + cube.burstVec.x * easeBurst,
              y: basePos.y + cube.burstVec.y * easeBurst,
              z: basePos.z + cube.burstVec.z * easeBurst,
            }

            // Cartesian guide line
            ctx.beginPath()
            ctx.moveTo(cx, cy)
            const prLine = project(centerPos, cx, cy, responsiveScale)
            ctx.lineTo(prLine.x, prLine.y)
            ctx.strokeStyle = `rgba(163, 230, 53, ${p4 * 0.22})`
            ctx.setLineDash([3, 4])
            ctx.lineWidth = 1
            ctx.stroke()
            ctx.setLineDash([])
          } else {
            const easeSettle = 1 - Math.exp(-p5 * 5)
            const burstEnd = {
              x: cube.burstVec.x * 1.1,
              y: cube.burstVec.y * 1.1,
              z: cube.burstVec.z * 0.5,
            }
            centerPos = {
              x: burstEnd.x + (cube.settlePos.x - burstEnd.x) * easeSettle,
              y: burstEnd.y + (cube.settlePos.y - burstEnd.y) * easeSettle,
              z: burstEnd.z + (cube.settlePos.z - burstEnd.z) * easeSettle,
            }
          }

          const rX = cube.rotX + t * cube.rotSpeedX
          const rY = cube.rotY + t * cube.rotSpeedY
          const rZ = cube.rotZ + t * cube.rotSpeedZ
          const s = (cube.size / 2) * responsiveScale

          const projVerts = baseCubeVerts.map((v) => {
            let p: Point3D = { x: v.x * s, y: v.y * s, z: v.z * s }
            p = rotX(p, rX)
            p = rotY(p, rY)
            p = rotZ(p, rZ)
            p.x += centerPos.x
            p.y += centerPos.y
            p.z += centerPos.z
            return project(p, cx, cy, responsiveScale)
          })

          ctx.beginPath()
          cubeEdges.forEach(([v1, v2]) => {
            ctx.moveTo(projVerts[v1].x, projVerts[v1].y)
            ctx.lineTo(projVerts[v2].x, projVerts[v2].y)
          })
          const isFront = centerPos.z > 0
          ctx.strokeStyle = isFront ? "#a3e635" : "#215221"
          ctx.lineWidth = isFront ? 1.4 : 1.0
          ctx.stroke()
        })
        ctx.restore()
      }

      // ── 5. TRAVELING [ Y ] BADGE & .git TAG ──
      const badgeDockOffset = -250 * responsiveScale
      const gitDockOffset = 250 * responsiveScale

      const badgeDock: Point3D = { x: badgeDockOffset, y: 0, z: 0 }
      const gitDock: Point3D = { x: gitDockOffset, y: 4, z: 0 }

      let currentBadgePos: Point3D
      let currentGitPos: Point3D

      if (p2 <= 0) {
        currentBadgePos = badgeDock
        currentGitPos = gitDock
      } else if (p5 <= 0) {
        const badgeOrbit = getOrbitPoint(0, (t * 1.35) % 1)
        const gitOrbit = getOrbitPoint(1, (t * 1.4 + 0.5) % 1)
        const blendIn = Math.min(1, p2 * 1.8)
        currentBadgePos = {
          x: badgeDock.x * (1 - blendIn) + badgeOrbit.x * blendIn,
          y: badgeDock.y * (1 - blendIn) + badgeOrbit.y * blendIn,
          z: badgeDock.z * (1 - blendIn) + badgeOrbit.z * blendIn,
        }
        currentGitPos = {
          x: gitDock.x * (1 - blendIn) + gitOrbit.x * blendIn,
          y: gitDock.y * (1 - blendIn) + gitOrbit.y * blendIn,
          z: gitDock.z * (1 - blendIn) + gitOrbit.z * blendIn,
        }
      } else {
        const easeReturn = 1 - Math.pow(1 - p5, 3)
        const lastOrbitBadge = getOrbitPoint(0, (0.74 * 1.35) % 1)
        const lastOrbitGit = getOrbitPoint(1, (0.74 * 1.4 + 0.5) % 1)

        currentBadgePos = {
          x: lastOrbitBadge.x + (badgeDock.x - lastOrbitBadge.x) * easeReturn,
          y: lastOrbitBadge.y + (badgeDock.y - lastOrbitBadge.y) * easeReturn,
          z: lastOrbitBadge.z + (badgeDock.z - lastOrbitBadge.z) * easeReturn,
        }
        currentGitPos = {
          x: lastOrbitGit.x + (gitDock.x - lastOrbitGit.x) * easeReturn,
          y: lastOrbitGit.y + (gitDock.y - lastOrbitGit.y) * easeReturn,
          z: lastOrbitGit.z + (gitDock.z - lastOrbitGit.z) * easeReturn,
        }
      }

      // Render [ Y ] Badge
      const prBadge = project(currentBadgePos, cx, cy, responsiveScale)
      ctx.save()
      ctx.translate(prBadge.x, prBadge.y)
      ctx.scale(prBadge.scale, prBadge.scale)
      const bSize = 44 * responsiveScale
      ctx.strokeStyle = "#a3e635"
      ctx.lineWidth = 1.4
      ctx.fillStyle = "#0a130a"
      ctx.beginPath()
      ctx.roundRect(-bSize / 2, -bSize / 2, bSize, bSize, 8)
      ctx.fill()
      ctx.stroke()

      // Fork icon
      ctx.strokeStyle = "#a3e635"
      ctx.fillStyle = "#a3e635"
      ctx.lineWidth = 1.6
      const iconScale = 0.8 * responsiveScale
      ctx.save()
      ctx.scale(iconScale, iconScale)
      ctx.beginPath()
      ctx.arc(-8, -8, 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(8, -8, 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(0, 9, 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(-8, -5.5)
      ctx.lineTo(-8, -2)
      ctx.arcTo(-8, 3, 0, 3, 4)
      ctx.lineTo(0, 6.5)
      ctx.moveTo(8, -5.5)
      ctx.lineTo(8, -2)
      ctx.arcTo(8, 3, 0, 3, 4)
      ctx.lineTo(0, 6.5)
      ctx.stroke()
      ctx.restore()
      ctx.restore()

      // Render .git Tag
      const prGit = project(currentGitPos, cx, cy, responsiveScale)
      ctx.save()
      ctx.translate(prGit.x, prGit.y)
      ctx.scale(prGit.scale, prGit.scale)
      ctx.fillStyle = "#a3e635"
      const gitFontSize = Math.floor(40 * responsiveScale)
      ctx.font = `bold ${gitFontSize}px "Fira Code", monospace`
      ctx.textAlign = "left"
      ctx.textBaseline = "middle"
      ctx.fillText(".git", 0, 0)
      ctx.restore()

      // ── 6. ULTRA-LIGHTWEIGHT KOUSHIK TEXT & VOXEL CAMO MATRIX ──
      // Rendered exclusively into small 520x140 tile (<290KB RAM) to eliminate GPU buffer overflow
      if (textCtx) {
        textCtx.save()
        textCtx.clearRect(0, 0, textCanvas.width, textCanvas.height)
        textCtx.scale(dpr, dpr)

        const fontSize = Math.floor(104 * responsiveScale)
        textCtx.font = `900 ${fontSize}px "Barlow Condensed", sans-serif`
        textCtx.textAlign = "center"
        textCtx.textBaseline = "middle"
        textCtx.fillStyle = "#ffffff"
        textCtx.fillText("KOUSHIK", TEXT_W / 2, TEXT_H / 2)

        if (p4 > 0) {
          textCtx.globalCompositeOperation = "source-in"

          const cellSize = 6
          const textW = 460 * responsiveScale
          const textH = 110 * responsiveScale
          const startX = Math.floor(TEXT_W / 2 - textW / 2)
          const startY = Math.floor(TEXT_H / 2 - textH / 2)
          const revealX = startX + textW * Math.min(1, p4 * 1.35)

          for (let x = startX; x < startX + textW; x += cellSize) {
            for (let y = startY; y < startY + textH; y += cellSize) {
              if (x < revealX) {
                const cellHash =
                  Math.sin(x * 12.9898 + y * 78.233 + Math.floor(t * 14)) * 43758.5453
                const rand = Math.abs(cellHash - Math.floor(cellHash))

                let colorIdx = 0
                if (rand > 0.94) colorIdx = 5
                else if (rand > 0.78) colorIdx = 4
                else if (rand > 0.58) colorIdx = 3
                else if (rand > 0.35) colorIdx = 2
                else if (rand > 0.16) colorIdx = 1
                else colorIdx = 0

                textCtx.fillStyle = camoPalette[colorIdx]
                textCtx.fillRect(x, y, cellSize - 0.5, cellSize - 0.5)
              } else {
                textCtx.fillStyle = "#ffffff"
                textCtx.fillRect(x, y, cellSize, cellSize)
              }
            }
          }
          textCtx.globalCompositeOperation = "source-over"
        }

        textCtx.restore()

        // Blit the small 520x140 text tile to center of main canvas
        ctx.drawImage(textCanvas, cx - TEXT_W / 2, cy - TEXT_H / 2, TEXT_W, TEXT_H)
      }

      ctx.restore()

      if (elapsed < TOTAL_DURATION) {
        reqId = requestAnimationFrame(render)
      } else if (!hasCompleted) {
        hasCompleted = true
        timeoutId1 = setTimeout(() => {
          if (!isMounted) return
          setIsDone(true)
          timeoutId2 = setTimeout(() => {
            if (!isMounted) return
            setShouldRender(false)
            if (onComplete) onComplete()
          }, 300)
        }, 150)
      }
    }

    reqId = requestAnimationFrame(render)

    return () => {
      isMounted = false
      window.removeEventListener("resize", resize)
      window.removeEventListener("keydown", handleKeyDown)
      if (reqId) cancelAnimationFrame(reqId)
      if (timeoutId1) clearTimeout(timeoutId1)
      if (timeoutId2) clearTimeout(timeoutId2)
    }
  }, [onComplete])

  if (!shouldRender && !forceShow) return null

  return (
    <div
      className={`fixed inset-0 z-500 bg-[#050705] flex flex-col justify-between p-6 sm:p-12 select-none transition-opacity duration-300 ${
        isDone ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ fontFamily: "'IBM Plex Mono', 'Fira Code', monospace" }}
    >
      {/* ── TOP ENGINEERING TELEMETRY BAR ── */}
      <div className="flex items-center justify-between text-xs border-b border-[#142814] pb-4 z-10">
        <div className="flex items-center gap-3">
          <div className="px-2.5 py-0.5 bg-[#0a120a] border border-[#213821] rounded-xs flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635]" />
            <span className="text-[#a3e635] font-bold tracking-widest text-[11px]">
              {progress < 25
                ? "SYS // INIT_LOCKUP"
                : progress < 50
                  ? "SYS // 3D_GYRO_SPHERE"
                  : progress < 75
                    ? "SYS // VOXEL_CAMO_MATRIX"
                    : "SYS // CARTESIAN_LOCKUP"}
            </span>
          </div>
          <span className="hidden sm:inline text-[#5f7a5f] text-xs">
            koushik.git • 120Hz high-precision canvas
          </span>
        </div>

        <button
          onClick={() => {
            setIsDone(true)
            setTimeout(() => {
              setShouldRender(false)
              if (onComplete) onComplete()
            }, 80)
          }}
          className="text-[#888888] hover:text-[#a3e635] transition-colors cursor-pointer font-mono text-xs px-2 py-1 border border-transparent hover:border-[#213821]"
        >
          [ESC TO SKIP]
        </button>
      </div>

      {/* ── FULL-BLEED 2D/3D CANVAS VIEWPORT ── */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>

      {/* ── BOTTOM DOCK TELEMETRY ── */}
      <div className="w-full max-w-4xl mx-auto space-y-2 z-10">
        <div className="flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-[#a3e635] font-bold">BOOTUP:</span>
            <span className="text-white font-bold">{progress}%</span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#4f6e4f]">
            <span>ENGINE: RETINA HI-DPI DUAL CANVAS</span>
            <span>•</span>
            <span>BLUR: ZERO_TOLERANCE</span>
          </div>
          <span className="text-[#a3e635] font-bold">
            {progress >= 100 ? "STATUS: 200 OK — READY" : "SYNCHRONIZING..."}
          </span>
        </div>

        {/* Crisp Progress Bar */}
        <div className="w-full h-1 bg-[#0b140b] border border-[#162916]">
          <div
            className="h-full bg-[#a3e635] transition-all duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}
