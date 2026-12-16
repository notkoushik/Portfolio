import { useEffect, useRef } from "react"
import * as THREE from "three"

type Variant = "hero" | "contact"

const vertexShader = `
uniform float time;
uniform float progress;
uniform float pixelRatio;
uniform float radius;
uniform vec2 center;
uniform vec2 pointer;
uniform float influence;
uniform float brightness;
uniform float streamHeight;
attribute vec3 seed;
varying vec3 tint;
varying float opacity;

mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

void main() {
  float phase = seed.x * 6.283185;
  float t = time * 0.42;
  float star = pow(seed.z, 30.);
  float depth;
  float light;
  float fade = 1.;
  vec2 screen;
  #ifdef MONOGRAM
    float drift = 1. - smoothstep(0., 1., progress);
    vec2 target = position.xy;
    vec2 cloud = vec2(3.1 * cos(phase + t * .3), 1.45 * sin(phase + t * .3)) * seed.y;
    target = mix(target, cloud, drift);
    target.y += drift * .22 * sin(target.x * 5. + t + phase);
    target += vec2(cos(phase + t), sin(phase + t)) * (.008 + star * .16);
    screen = center + radius * target;
    depth = seed.y;
    light = .7 + .3 * sin(3. * target.x - t + seed.y);
  #else
    // Fold a rotating shell into moving ridges with a fine current over the surface.
    vec3 p = position;
    p.xz = rotate(t * .39 + progress * 1.7) * p.xz;
    p.yz = rotate(.32 * sin(t * .65)) * p.yz;
    float wave = sin(3.8 * p.y + 2.4 * p.z + t) * cos(3. * p.x - t * .65);
    float folds = sin(6. * p.x - 3. * p.z + wave * 3. + t * .83);
    float detail = sin(p.y * 14. + folds * 2. - t);
    float spray = pow(seed.y, 9.);
    float r = .93 + .23 * wave + .095 * folds + .026 * detail;
    r += .055 * (seed.x - .5) + spray * (.31 + .25 * sin(t + phase));
    p *= r;
    p.xz = rotate(p.y * .85 + .24 * folds) * p.xz;
    p.xy = rotate(.32 * sin(t * .5) + .36) * p.xy;
    p.y *= 1.13;
    depth = smoothstep(-1.1, 1.2, p.z);
    light = clamp(.32 + .38 * p.y - .28 * p.x + .35 * wave + .35 * folds, 0., 1.);
    float lens = 3.8 / (3.8 - p.z);
    float expansion = 1. + .32 * smoothstep(0., .35, progress);
    screen = center + p.xy * radius * lens * expansion;

    float split = smoothstep(.18, .79, progress + .12 * seed.y);
    float stream = floor(seed.x * 5.);
    float path = position.x * 2.2 + .5 * cos(phase + t);
    vec2 current = vec2(path, streamHeight + .25 * sin(path * 1.8 + t + stream * .56)
                               + .12 * (stream - 2.) + .055 * position.z);
    screen = mix(screen, center + current * radius, split);
    screen.x -= split * progress * radius * 1.85;
    fade = (1. - smoothstep(.48, .90, progress)) * (1. - .7 * spray);
  #endif

  vec2 delta = screen - pointer;
  float distanceToMouse = length(delta) / radius;
  float ripple = influence * exp(-distanceToMouse * distanceToMouse * 8.);
  screen += (delta + vec2(-delta.y, delta.x) * .46) * ripple * (1.3 + depth);
  screen += vec2(cos(phase), sin(phase)) * ripple * radius * .06;
  tint = mix(vec3(.43,.52,.57), vec3(.96,.99,1.), light);
  float lime = smoothstep(.945, .994, seed.x) * (.45 + .55 * light);
  tint = mix(tint, vec3(.76,.97,.21), lime);
  opacity = brightness * fade * (.13 + .87 * depth) * (.22 + light * .64 + star * .44);
  float glint = pow(seed.z, 420.) * (.5 + .5 * sin(phase + 3. * t));
  gl_PointSize = pixelRatio * (1.32 + depth * 1.23 + star * 5.8 + glint * 11.);
  opacity *= 1. + glint * 1.6;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(screen, 0., 1.);
}`

const fragmentShader = `
varying vec3 tint;
varying float opacity;
void main() {
  vec2 offset = gl_PointCoord - .5;
  float d = dot(offset, offset);
  float falloff = exp(-d * 19.) + .09 * exp(-d * 6.);
  gl_FragColor = vec4(tint, opacity * falloff);
}`

function makeGeometry(variant: Variant, count: number) {
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 3)
  const monogram: number[] = []
  if (variant === "contact") {
    const mask = document.createElement("canvas")
    mask.width = 512
    mask.height = 256
    const ctx = mask.getContext("2d")!
    ctx.font = "900 290px Arial, sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("KB", 256, 230)
    const pixels = ctx.getImageData(0, 0, 512, 256).data
    for (let i = 0; i < pixels.length / 4; i++) {
      if (pixels[i * 4 + 3] > 128) monogram.push(i)
    }
  }
  for (let i = 0; i < count; i++) {
    const offset = 3 * i
    if (variant === "contact") {
      const pixel = monogram[Math.floor(Math.random() * monogram.length)]
      positions[offset] = (pixel % 512 - 256) / 128
      positions[offset + 1] = (128 - Math.floor(pixel / 512)) / 128
    } else {
      const y = Math.random() * 2 - 1
      const angle = Math.random() * Math.PI * 2
      const ring = Math.sqrt(1 - y * y)
      positions[offset] = ring * Math.cos(angle)
      positions[offset + 1] = y
      positions[offset + 2] = ring * Math.sin(angle)
    }
    seeds[offset] = Math.random()
    seeds[offset + 1] = Math.random()
    seeds[offset + 2] = Math.random()
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 3))
  return geometry
}

export default function ParticleScene({ variant }: { variant: Variant }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const contact = variant === "contact"
    const context = canvas.getContext("webgl2", { alpha: true, antialias: false })
    if (!context) {
      // Keep a static composition when hardware acceleration is unavailable.
      const ctx = canvas.getContext("2d")
      if (!ctx) return
      canvas.width = 1000
      canvas.height = 540
      const geometry = makeGeometry(variant, 14000)
      const points = geometry.getAttribute("position")
      for (let i = 0; i < points.count; i++) {
        const x = points.getX(i)
        const y = points.getY(i)
        const wide = innerWidth >= 960 && !contact
        const radius = contact ? 155 : 182 + 32 * Math.sin(y * 5 + x * 3)
        ctx.fillStyle = i % 21 ? "#d9edff88" : "#c5f82a"
        ctx.fillRect((wide ? 780 : 500) + x * radius, 270 - y * radius, 1.5, 1.5)
      }
      geometry.dispose()
      return
    }
    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0, 2)
    camera.position.z = 1
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const work = document.getElementById("work")!
    const geometry = makeGeometry(variant, contact ? 26000 : 78000)
    const uniforms = {
      time: { value: 0 },
      progress: { value: 0 },
      streamHeight: { value: 0 },
      pixelRatio: { value: 1 },
      radius: { value: 1 },
      center: { value: new THREE.Vector2() },
      pointer: { value: new THREE.Vector2() },
      influence: { value: 0 },
      brightness: { value: 1 },
    }
    const material = new THREE.ShaderMaterial({
      defines: contact ? { MONOGRAM: 1 } : {},
      uniforms, vertexShader, fragmentShader,
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    scene.add(points)
    let visible = false
    let frame = 0
    let lastTime = 0
    let lastMove = -Infinity
    const mouse = new THREE.Vector2()
    const move = (event: PointerEvent) => {
      if (!visible || reduced.matches || event.pointerType === "touch") return
      mouse.set(event.clientX, event.clientY)
      lastMove = performance.now()
    }
    const draw = (now: number) => {
      frame = 0
      if (!visible || document.hidden) return
      const rect = canvas.getBoundingClientRect()
      const dt = Math.min(.05, (now - lastTime) / 1000)
      lastTime = now
      const workTop = contact ? 0 : work.getBoundingClientRect().top
      const progress = contact
        ? (innerHeight - rect.top) / Math.min(innerHeight * .65, rect.height * 1.45)
          : innerWidth < 960
          ? (64 - rect.top) / rect.height
          : (innerHeight - workTop) / innerHeight
      const visibleCenter = (Math.max(64, rect.top) + Math.min(rect.bottom, workTop)) / 2
      uniforms.streamHeight.value = (rect.top + rect.height / 2 - visibleCenter) / uniforms.radius.value
      uniforms.progress.value = reduced.matches ? Number(contact) : THREE.MathUtils.clamp(progress, 0, 1)
      if (reduced.matches) {
        uniforms.influence.value = 0
      } else {
        uniforms.time.value += dt
        const follow = 1 - Math.exp(-dt * 13)
        const pointer = uniforms.pointer.value
        pointer.x += (mouse.x - rect.left - pointer.x) * follow
        pointer.y += (rect.bottom - mouse.y - pointer.y) * follow
        const active = now - lastMove < 240 ? 1 : 0
        uniforms.influence.value += (active - uniforms.influence.value) * follow
      }
      renderer.render(scene, camera)
      if (!reduced.matches) frame = requestAnimationFrame(draw)
    }
    const schedule = () => {
      if (!frame && visible) frame = requestAnimationFrame(draw)
    }
    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const wide = innerWidth >= 960
      const ratio = Math.min(devicePixelRatio, wide ? 1.5 : 1.25)
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      camera.right = width
      camera.top = height
      camera.updateProjectionMatrix()
      const radius = contact ? Math.min(height * .49, width * .23)
        : Math.min(width * (wide ? .168 : .32), height * .32, 310)
      uniforms.center.value.set(width * (wide && !contact ? .78 : .5), height * .5)
      uniforms.radius.value = radius
      uniforms.pixelRatio.value = ratio
      uniforms.brightness.value = contact ? 1.05 : 1.12
      geometry.setDrawRange(0, contact ? (wide ? 26000 : 9500) : (wide ? 78000 : 24000))
      schedule()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    observer.observe(canvas)
    const size = new ResizeObserver(resize)
    size.observe(canvas)
    resize()
    window.addEventListener("pointermove", move, { passive: true })
    document.addEventListener("visibilitychange", schedule)
    reduced.addEventListener("change", schedule)
    return () => {
      observer.disconnect()
      size.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", move)
      document.removeEventListener("visibilitychange", schedule)
      reduced.removeEventListener("change", schedule)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [variant])
  return <canvas ref={ref} />
}
