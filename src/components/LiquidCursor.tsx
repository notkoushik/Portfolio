import { useEffect, useRef } from "react"

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 point = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = point;
  gl_Position = vec4(point * 2.0 - 1.0, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D field;
uniform vec2 viewport;
uniform vec2 start;
uniform vec2 endPoint;
uniform float dt;
uniform bool shade;

float density(vec2 p) {
  return texture(field, p).b;
}

// A moving pair of counter-rotating eddies rolls the edges of the wake inward.
vec2 vortex(vec2 p) {
  return vec2(-p.y, p.x) * exp(-dot(p,p));
}

void main() {
  vec2 texel = 1.0 / vec2(textureSize(field, 0));
  if (shade) {
    vec2 dye = texture(field, uv).ba;
    float ink = dye.x;
    if (ink < 0.02) {
      color = vec4(0,0,0,1);
      return;
    }
    vec2 slope = vec2(
      density(uv + vec2(texel.x,0)) - density(uv - vec2(texel.x,0)),
      density(uv + vec2(0,texel.y)) - density(uv - vec2(0,texel.y))
    );
    vec3 normal = normalize(vec3(slope * 6.0, 1.0));
    float sheen = pow(max(0.0, dot(normal, normalize(vec3(-0.48,0.65,0.63)))), 9.0);
    float rim = 1.0 - normal.z;
    vec3 tint = mix(vec3(0.03,0.26,0.21), vec3(0.77,0.97,0.16),
                    smoothstep(0.0, 0.9, ink + slope.y));
    // Thin reflective bands trace the folds where the two streams mix.
    float layer = ink + 0.38 * dye.y;
    float crest = pow(0.5 + 0.5 * cos(layer * 17.0), 8.0);
    float filament = crest * smoothstep(0.015, 0.13, length(slope));
    vec3 light = tint * (0.14 * ink + 0.33 * rim + 0.24 * filament);
    light += vec3(0.76,0.96,0.64) * (sheen * 0.44 + dye.y * 0.14);
    color = vec4(light * smoothstep(0.0,0.15,ink), 1.0);
    return;
  }

  // RG stores signed velocity in CSS pixels per second, B and A carry the two dyes.
  vec2 zero = vec2(128.0 / 255.0);
  vec2 velocity = (texture(field, uv).rg - zero) * 1200.0;
  vec2 source = uv - velocity * dt / viewport;
  vec4 advected = texture(field, source);
  velocity = (advected.rg - zero) * 1200.0 * exp(-3.2 * dt);
  float ink = max(0.0, advected.b * exp(-1.35 * dt) - dt * 0.14);
  float thread = max(0.0, advected.a * exp(-2.8 * dt) - dt * 0.2);
  vec2 stroke = endPoint - start;
  float distanceMoved = length(stroke);
  if (distanceMoved > 0.01) {
    vec2 direction = stroke / distanceMoved;
    vec2 side = vec2(-direction.y, direction.x);
    vec2 p = uv * viewport - start;
    float along = clamp(dot(p, direction), 0.0, distanceMoved);
    float speed = smoothstep(0.0, 1200.0, distanceMoved / dt);
    float radius = mix(16.0, 37.0, speed);
    vec2 offset = (p - direction * along) / radius;
    float weight = exp(-dot(offset,offset) * 1.6);
    vec2 head = (p - stroke) / radius;
    vec2 curl = vortex(head - side * 0.96) - vortex(head + side * 0.96);
    float push = min(distanceMoved / radius, 1.0);
    float wave = sin(dot(endPoint, vec2(0.026, 0.023)));
    velocity += (curl * 240.0 + (side * wave * 85.0 + direction * 52.0) * weight) * push;
    float strand = dot(offset, side) - 0.32 * wave;
    thread = mix(thread, 1.0, exp(-32.0 * strand * strand) * weight * min(1.0, distanceMoved / 5.0));
    ink = mix(ink, 1.0, weight * min(1.0, distanceMoved / 8.0));
  }
  color = vec4(zero + velocity / 1200.0, ink, thread);
}`

function createFlow(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false })
  if (!gl) return

  const program = gl.createProgram()
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const viewport = gl.getUniformLocation(program, "viewport")
  const start = gl.getUniformLocation(program, "start")
  const end = gl.getUniformLocation(program, "endPoint")
  const dt = gl.getUniformLocation(program, "dt")
  const shade = gl.getUniformLocation(program, "shade")

  const target = () => {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const buffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    return { texture, buffer }
  }
  let read = target()
  let write = target()
  let width = 0
  let height = 0
  let previous: { x: number; y: number } | undefined
  let pointer: typeof previous
  let frame = 0
  let lastTime = 0
  let lastMove = 0

  const reset = () => {
    cancelAnimationFrame(frame)
    frame = 0
    previous = pointer = undefined
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.bindFramebuffer(gl.FRAMEBUFFER, read.buffer)
    gl.clearColor(128 / 255, 128 / 255, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
  }
  const resize = () => {
    const scale = Math.min(1, 1600 / Math.max(innerWidth, innerHeight))
    canvas.width = Math.round(innerWidth * scale)
    canvas.height = Math.round(innerHeight * scale)
    width = Math.ceil(canvas.width / 3)
    height = Math.ceil(canvas.height / 3)
    gl.uniform2f(viewport, innerWidth, innerHeight)
    for (const { texture } of [read, write]) {
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    }
    reset()
  }
  const draw = (now: number) => {
    if (!pointer || now - lastMove > 1900) {
      reset()
      return
    }
    const from = previous ?? pointer
    gl.uniform2f(start, from.x, from.y)
    gl.uniform2f(end, pointer.x, pointer.y)
    gl.uniform1f(dt, Math.max(0.004, Math.min((now - lastTime) / 1000, 0.033)))
    previous = pointer
    lastTime = now

    gl.bindFramebuffer(gl.FRAMEBUFFER, write.buffer)
    gl.viewport(0, 0, width, height)
    gl.bindTexture(gl.TEXTURE_2D, read.texture)
    gl.uniform1i(shade, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.bindTexture(gl.TEXTURE_2D, write.texture)
    gl.uniform1i(shade, 1)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    ;[read, write] = [write, read]
    frame = requestAnimationFrame(draw)
  }
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    const now = performance.now()
    pointer = { x: event.clientX, y: innerHeight - event.clientY }
    if (!frame || now - lastMove > 180) previous = pointer
    lastMove = now
    if (!frame) {
      lastTime = now - 16
      frame = requestAnimationFrame(draw)
    }
  }
  resize()
  window.addEventListener("resize", resize)
  window.addEventListener("pointermove", move, { passive: true })
  document.addEventListener("visibilitychange", reset)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener("resize", resize)
    window.removeEventListener("pointermove", move)
    document.removeEventListener("visibilitychange", reset)
    for (const { texture, buffer } of [read, write]) {
      gl.deleteTexture(texture)
      gl.deleteFramebuffer(buffer)
    }
    gl.deleteProgram(program)
  }
}

export function LiquidCursor() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const enabled = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)")
    let dispose: (() => void) | undefined
    const sync = () => {
      dispose?.()
      dispose = enabled.matches ? createFlow(canvas.current!) : undefined
      canvas.current!.hidden = !dispose
    }
    sync()
    enabled.addEventListener("change", sync)
    return () => {
      enabled.removeEventListener("change", sync)
      dispose?.()
    }
  }, [])
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full mix-blend-screen"
    />
  )
}
