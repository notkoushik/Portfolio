import { useEffect, useRef, useState, type CSSProperties } from "react"

export type PortraitRenderMode = "ascii" | "dither"

interface AsciiPortraitProps {
  src: string
  depthSrc: string
  alt?: string
  mode?: PortraitRenderMode
  className?: string
  style?: CSSProperties
}

const ascii = ".:,;-=+*oxO%#8M@"
const dither = " ·:+×#"
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const levels = 64
const focalLength = 5
const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function sample(img: HTMLImageElement, width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(img, 0, 0, width, height)
  return ctx.getImageData(0, 0, width, height).data
}

function buildSurface(photo: HTMLImageElement, depth: HTMLImageElement) {
  const aspect = photo.naturalHeight / photo.naturalWidth
  const width = 161
  const height = Math.round(width * aspect)
  const colors = sample(photo, width, height)
  const depths = sample(depth, width, height)
  const count = width * height
  const x = new Float32Array(count)
  const y = new Float32Array(count)
  const z = new Float32Array(count)
  const luma = new Float32Array(count)
  const tone = new Float32Array(count)
  const normalX = new Float32Array(count)
  const normalY = new Float32Array(count)
  const normalZ = new Float32Array(count)
  const headWeight = new Float32Array(height)
  const triangles: number[] = []

  for (let i = 0; i < count; i++) {
    const u = (i % width) / (width - 1)
    const v = Math.floor(i / width) / (height - 1)
    const j = i * 4
    // Zero in the aligned depth asset marks the studio backdrop.
    z[i] = (depths[j] / 255 - 0.43) * 2.45
    const unproject = 1 - z[i] / focalLength
    x[i] = (u - 0.5) * 2 * unproject
    y[i] = (v - 0.45) * 2 * aspect * unproject
    luma[i] =
      (colors[j] * 0.299 + colors[j + 1] * 0.587 + colors[j + 2] * 0.114) / 255
  }

  for (let row = 0; row < height; row++) {
    // The neck blends the turning head into stationary shoulders.
    const w = clamp((0.73 - row / (height - 1)) / 0.13)
    headWeight[row] = w * w * (3 - 2 * w)
    for (let col = 0; col < width; col++) {
      const i = row * width + col
      if (depths[i * 4] < 56) continue
      const left = col > 0 && depths[(i - 1) * 4] >= 56 ? i - 1 : i
      const right = col + 1 < width && depths[(i + 1) * 4] >= 56 ? i + 1 : i
      const up = row > 0 && depths[(i - width) * 4] >= 56 ? i - width : i
      const down =
        row + 1 < height && depths[(i + width) * 4] >= 56 ? i + width : i
      const dx = (z[left] - z[right]) / Math.max(0.008, x[right] - x[left])
      const dy = (z[up] - z[down]) / Math.max(0.008, y[down] - y[up])
      const length = Math.hypot(dx, dy, 1)
      normalX[i] = dx / length
      normalY[i] = dy / length
      normalZ[i] = 1 / length
      const mean = (luma[left] + luma[right] + luma[up] + luma[down]) / 4
      tone[i] = Math.pow(clamp(luma[i] + (luma[i] - mean) * 1.15), 0.72)
      if (col + 1 === width || row + 1 === height) continue
      const diagonal = i + width + 1
      if (depths[diagonal * 4] < 56) continue
      if (right !== i) triangles.push(i, right, diagonal)
      if (down !== i) triangles.push(i, diagonal, down)
    }
  }
  return {
    aspect,
    width,
    height,
    x,
    y,
    z,
    tone,
    normalX,
    normalY,
    normalZ,
    headWeight,
    triangles: Uint32Array.from(triangles),
  }
}

type Surface = ReturnType<typeof buildSurface>

// Render the continuous surface into a character grid. A depth test gives each
// cell to the nearest triangle where the nose, cheek or jaw overlaps another.
function createRenderer(
  canvas: HTMLCanvasElement,
  surface: Surface,
  mode: PortraitRenderMode,
) {
  const ctx = canvas.getContext("2d", { alpha: false })!
  const cols = Math.round(clamp(canvas.clientWidth / 4.1, 76, 129))
  const rows = Math.round(cols * surface.aspect * 0.64)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const cw = Math.max(1, Math.ceil(canvas.clientWidth * dpr / cols))
  const ch = Math.max(1, Math.ceil(canvas.clientHeight * dpr / rows))
  canvas.width = cw * cols
  canvas.height = ch * rows
  const aw = cw * 3
  const ah = ch * 3
  const atlas = document.createElement("canvas")
  atlas.width = levels * aw
  atlas.height = ah
  const ink = atlas.getContext("2d", { willReadFrequently: true })!
  ink.textAlign = "center"
  ink.textBaseline = "middle"
  ink.font = `600 ${Math.min(aw / 0.6, ah * 1.12)}px monospace`
  const ramp = mode === "dither" ? dither : ascii
  // Measure actual ink coverage so switching glyphs preserves tonal gradients.
  const glyphs = [...ramp].map((char) => {
    ink.clearRect(0, 0, aw, ah)
    ink.fillText(char, aw / 2, ah * 0.51)
    const pixels = ink.getImageData(0, 0, aw, ah).data
    let coverage = 0
    for (let i = 3; i < pixels.length; i += 4) coverage += pixels[i]
    return { char, coverage }
  }).sort((a, b) => a.coverage - b.coverage)
  const maxInk = glyphs[glyphs.length - 1].coverage
  ink.clearRect(0, 0, aw, ah)
  for (let k = 0; k < levels; k++) {
    const t = clamp(k / (levels - 1) * 1.16)
    const target = t * maxInk
    const glyph = glyphs.find((g) => g.coverage >= target) ?? glyphs[glyphs.length - 1]
    const paper = Math.round(10 + 27 * t * t)
    ink.fillStyle = `rgb(${paper},${paper},${paper})`
    ink.fillRect(k * aw, 0, aw, ah)
    const light = Math.round(paper + (255 - paper) * target / Math.max(1, glyph.coverage))
    ink.fillStyle = `rgb(${light},${light},${Math.round(light * 0.97)})`
    ink.fillText(
      glyph.char,
      (k + 0.5) * aw,
      ah * 0.51,
    )
  }
  const tiles = document.createElement("canvas")
  tiles.width = levels * cw
  tiles.height = ch
  const tilesCtx = tiles.getContext("2d", { willReadFrequently: true })!
  tilesCtx.imageSmoothingQuality = "high"
  tilesCtx.drawImage(atlas, 0, 0, tiles.width, tiles.height)
  const sprites = new Uint32Array(tilesCtx.getImageData(0, 0, tiles.width, ch).data.buffer)
  const frame = ctx.createImageData(canvas.width, canvas.height)
  const pixels = new Uint32Array(frame.data.buffer)

  const {
    x,
    y,
    z,
    tone,
    normalX,
    normalY,
    normalZ,
    headWeight,
    triangles,
    width,
    height,
  } = surface
  const sx = new Float32Array(x.length)
  const sy = new Float32Array(x.length)
  const sz = new Float32Array(x.length)
  const lit = new Float32Array(x.length)
  const depthBuffer = new Float32Array(cols * rows)
  const brightness = new Float32Array(cols * rows)

  return (yaw: number, pitch: number) => {
    for (let row = 0; row < height; row++) {
      const cy = Math.cos(yaw * headWeight[row])
      const ry = Math.sin(yaw * headWeight[row])
      const cp = Math.cos(pitch * headWeight[row])
      const rp = Math.sin(pitch * headWeight[row])
      // Rotate the fixed studio light into the surface's coordinate system.
      const lightZ = -0.38 * rp + 0.8 * cp
      const lightX = -0.46 * cy - lightZ * ry
      const lightY = -0.38 * cp - 0.8 * rp
      const lightDepth = -0.46 * ry + lightZ * cy
      for (let i = row * width; i < (row + 1) * width; i++) {
        const rotatedX = x[i] * cy + z[i] * ry
        const rotatedZ = z[i] * cy - x[i] * ry
        const rotatedY = y[i] * cp + rotatedZ * rp
        sz[i] = rotatedZ * cp - y[i] * rp
        const scale = focalLength / (focalLength - sz[i])
        sx[i] = cols * (0.5 + rotatedX * scale * 0.5)
        sy[i] = rows * (0.45 + (rotatedY * scale * 0.5) / surface.aspect)
        // The photograph supplies the neutral lighting. Apply only its change.
        const delta =
          (lightX + 0.46) * normalX[i] +
          (lightY + 0.38) * normalY[i] +
          (lightDepth - 0.8) * normalZ[i]
        lit[i] = tone[i] * (1 + delta * 0.75)
      }
    }

    depthBuffer.fill(-Infinity)
    for (let i = 0; i < triangles.length; i += 3) {
      const a = triangles[i],
        b = triangles[i + 1],
        c = triangles[i + 2]
      const ax = sx[a],
        ay = sy[a]
      const bx = sx[b] - ax,
        by = sy[b] - ay
      const cx = sx[c] - ax,
        cy = sy[c] - ay
      const area = bx * cy - by * cx
      if (area <= 0.0001) continue
      const left = Math.max(0, Math.ceil(ax + Math.min(0, bx, cx) - 0.5))
      const right = Math.min(
        cols - 1,
        Math.floor(ax + Math.max(0, bx, cx) - 0.5),
      )
      const top = Math.max(0, Math.ceil(ay + Math.min(0, by, cy) - 0.5))
      const bottom = Math.min(
        rows - 1,
        Math.floor(ay + Math.max(0, by, cy) - 0.5),
      )
      for (let r = top; r <= bottom; r++) {
        for (let col = left; col <= right; col++) {
          const dx = col + 0.5 - ax,
            dy = r + 0.5 - ay
          const u = (dx * cy - dy * cx) / area
          const v = (bx * dy - by * dx) / area
          if (u < 0 || v < 0 || u + v > 1) continue
          const index = r * cols + col
          const depth = sz[a] + u * (sz[b] - sz[a]) + v * (sz[c] - sz[a])
          if (depth <= depthBuffer[index]) continue
          depthBuffer[index] = depth
          brightness[index] =
            lit[a] + u * (lit[b] - lit[a]) + v * (lit[c] - lit[a])
        }
      }
    }

    pixels.fill(0xff0a0a0a)
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const index = r * cols + col
        if (depthBuffer[index] === -Infinity) continue
        const offset =
          mode === "dither"
            ? (bayer[(r % 4) * 4 + (col % 4)] / 16 - 0.5) * 0.19
            : 0
        const k = Math.round(clamp(brightness[index] + offset) * (levels - 1))
        let dest = r * ch * canvas.width + col * cw
        let source = k * cw
        for (let line = 0; line < ch; line++) {
          for (let n = 0; n < cw; n++) pixels[dest + n] = sprites[source + n]
          dest += canvas.width
          source += tiles.width
        }
      }
    }
    ctx.putImageData(frame, 0, 0)
  }
}

export function AsciiPortrait({
  src,
  depthSrc,
  alt = "3D ASCII portrait",
  mode = "ascii",
  className,
  style,
}: AsciiPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [surface, setSurface] = useState<Surface | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    setReady(false)
    setSurface(null)
    Promise.all([loadImage(src), loadImage(depthSrc)])
      .then(([photo, depth]) => {
        if (active) setSurface(buildSurface(photo, depth))
      })
      .catch(() => {
        if (active) setSurface(null)
      })
    return () => {
      active = false
    }
  }, [src, depthSrc])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !surface) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let draw: ReturnType<typeof createRenderer> | undefined
    let pointer: { x: number, y: number } | null = null
    let yaw = 0,
      pitch = 0,
      last = 0,
      elapsed = 0,
      frame = 0
    let visible = false

    function schedule() {
      if (visible && !document.hidden && !frame && draw)
        frame = requestAnimationFrame(render)
    }
    function render(now: number) {
      frame = 0
      if (!draw) return
      const dt = Math.min((now - last) / 1000, 0.08)
      if (dt >= 0.03 || motion.matches) {
        last = now
        elapsed += dt
        const damping = 1 - Math.exp(-dt * 9)
        yaw +=
          ((pointer ? pointer.x * 0.36 : Math.sin(elapsed * 0.66) * 0.2) -
            yaw) *
          damping
        pitch +=
          ((pointer ? pointer.y * 0.13 : Math.sin(elapsed * 0.43) * 0.042) -
            pitch) *
          damping
        draw(motion.matches ? 0 : yaw, motion.matches ? 0 : pitch)
        setReady(true)
      }
      if (!motion.matches) schedule()
    }
    function resize() {
      if (!canvas || !surface || !canvas.clientWidth || !canvas.clientHeight)
        return
      draw = createRenderer(canvas, surface, mode)
      schedule()
    }
    function move(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect()
      pointer = {
        x: clamp((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: clamp((event.clientY - rect.top) / rect.height) * 2 - 1,
      }
    }
    function leave() {
      pointer = null
    }
    const resizeObserver = new ResizeObserver(resize)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    resizeObserver.observe(canvas)
    visibilityObserver.observe(canvas)
    canvas.addEventListener("pointermove", move)
    canvas.addEventListener("pointerleave", leave)
    canvas.addEventListener("pointercancel", leave)
    motion.addEventListener("change", schedule)
    document.addEventListener("visibilitychange", schedule)
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      canvas.removeEventListener("pointermove", move)
      canvas.removeEventListener("pointerleave", leave)
      canvas.removeEventListener("pointercancel", leave)
      motion.removeEventListener("change", schedule)
      document.removeEventListener("visibilitychange", schedule)
    }
  }, [surface, mode])

  return (
    <div
      role="img"
      aria-label={alt}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: surface ? 1 / surface.aspect : "3 / 4",
        background: "#0a0a0a",
        border: "1px solid #1e1e1e",
        overflow: "hidden",
        ...style,
      }}
    >
      {!ready && (
        <img
          src={src}
          alt=""
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter: "grayscale(1)",
          }}
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: ready ? 1 : 0,
        }}
      />
    </div>
  )
}
