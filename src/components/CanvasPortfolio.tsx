import React, { useState, useRef, useEffect, useCallback } from "react"
import { RESUME_DATA, Project } from "../data/resumeData"
import { ProjectFacecard } from "./ProjectFacecards"
import {
  MailIcon,
  GithubIcon,
  LinkedinIcon,
  CopyIcon,
  CheckIcon,
  ArrowUpRight,
  AwardIcon,
} from "./Icons"

const L = "#c5f82a" // Koushik Signature Neon Lime
const PEER = "#ff6a3d" // Figma Redline / Spec Coral
const BOARD = "#0f1012"
const UI = "#17181b"
const WH = "#f4f4f6"
const DM = "#9a9ca4"
const BORDER = "rgba(255, 255, 255, 0.08)"

interface FrameDef {
  id: string
  label: string
  shortcut: string
  accent: string
  group: "frames" | "work"
  x: number
  y: number
  w: number
  h: number
}

const STICKY_NOTES: Record<string, { text: string; rotate: number }> = {
  noesis: { text: "Hybrid RAG +\nBFS/DFS Graph", rotate: -3 },
  onehrms: { text: "Multi-Tenant RBAC\n+ ZKTeco Sync", rotate: 3 },
  medtek: { text: "AI Triage +\nGPS Dispatch", rotate: -2.5 },
  crm: { text: "97 Endpoints +\n45 Test Suites", rotate: 2.5 },
}

const CURSOR_TOUR = [
  { x: 1580, y: 260, label: "Koushik", note: "Shipping scalable APIs & RAG." },
  { x: 2740, y: 290, label: "Koushik", note: "What I use day to day." },
  { x: 3860, y: 280, label: "Koushik", note: "Open to work — Sep 2026!" },
  { x: 560, y: 1420, label: "Koushik", note: "Hybrid RAG + BFS/DFS Graph." },
  { x: 1860, y: 1420, label: "Koushik", note: "Multi-Tenant RBAC + ZKTeco." },
  { x: 3160, y: 1420, label: "Koushik", note: "Real-time triage & dispatch." },
  { x: 640, y: 420, label: "Koushik", note: "Drag anywhere or press 1–8." },
]

export function CanvasPortfolio({
  onOpenResume,
  onSelectProject,
  onSwitchToList,
  onEnterDrive,
}: {
  onOpenResume: () => void
  onSelectProject: (p: Project) => void
  onSwitchToList: () => void
  onEnterDrive: () => void
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const toolbarRef = useRef<HTMLElement>(null)
  const layersRef = useRef<HTMLElement>(null)
  const minimapRef = useRef<HTMLDivElement>(null)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [activeFrameId, setActiveFrameId] = useState<string>("intro")
  const [hoveredFrameId, setHoveredFrameId] = useState<string | null>(null)
  const [tool, setTool] = useState<"move" | "hand">("move")
  const [followCursor, setFollowCursor] = useState(false)
  const [cursorIdx, setCursorIdx] = useState(0)

  const [cam, setCam] = useState<{ x: number; y: number; zoom: number }>({
    x: 240,
    y: 110,
    zoom: 0.64,
  })
  const camRef = useRef(cam)
  camRef.current = cam

  const dragRef = useRef<{
    dragging: boolean
    startX: number
    startY: number
    origX: number
    origY: number
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 })

  // Spacious Figma-scale artboard coordinates
  const projectFrames: FrameDef[] = RESUME_DATA.projects.map((p, idx) => {
    const col = idx % 3
    const row = Math.floor(idx / 3)
    const accents = ["#a99cf0", "#7c6ef6", "#34d399"]
    return {
      id: p.id,
      label: p.title,
      shortcut: String(5 + idx),
      accent: accents[idx % accents.length],
      group: "work",
      x: col * 1300,
      y: 1220 + row * 820,
      w: 1080,
      h: 640,
    }
  })

  const frames: FrameDef[] = [
    { id: "intro", label: "Intro", shortcut: "1", accent: L, group: "frames", x: 0, y: 0, w: 1160, h: 680 },
    { id: "experience", label: "Experience", shortcut: "2", accent: "#ff6a3d", group: "frames", x: 1320, y: 0, w: 880, h: 680 },
    { id: "toolkit", label: "Toolkit", shortcut: "3", accent: "#9d7dff", group: "frames", x: 2360, y: 0, w: 980, h: 680 },
    { id: "contact", label: "Contact", shortcut: "4", accent: "#3fd99a", group: "frames", x: 3500, y: 0, w: 780, h: 680 },
    ...projectFrames,
    {
      id: "honors",
      label: "Honors",
      shortcut: String(5 + RESUME_DATA.projects.length),
      accent: "#fbbf24",
      group: "frames",
      x: 0,
      y: 1220 + Math.ceil(RESUME_DATA.projects.length / 3) * 820,
      w: 1080,
      h: 520,
    },
    {
      id: "drive-mode",
      label: "Drive mode",
      shortcut: String(6 + RESUME_DATA.projects.length),
      accent: L,
      group: "frames",
      x: 1300,
      y: 1220 + Math.ceil(RESUME_DATA.projects.length / 3) * 820,
      w: 920,
      h: 520,
    },
  ]

  // Focus a specific frame smoothly
  const focusFrame = useCallback((frame: FrameDef, fitVisibleArea = false) => {
    setActiveFrameId(frame.id)
    setFollowCursor(false)
    const vp = viewportRef.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    if (fitVisibleArea) {
      const shell = vp.querySelector<HTMLElement>(`[data-frame-id="${frame.id}"]`)
      if (!shell) return
      // Focusing a canvas control can scroll the clipped viewport independently of the camera.
      vp.scrollTo({ left: 0, top: 0, behavior: "instant" })
      const card = shell.getBoundingClientRect()
      const scale = card.width / shell.offsetWidth
      const note = shell.querySelector("[data-frame-note]")?.getBoundingClientRect()
      // Include the overhanging annotation in world coordinates, even mid-transition.
      const overhang = note ? Math.max(0, (card.top - note.top) / scale) : 0
      const width = Math.max(card.right, note?.right ?? card.right) - card.left
      const worldWidth = width / scale
      const worldHeight = shell.offsetHeight + overhang
      const margin = 16
      const left = (layersRef.current?.getBoundingClientRect().right ?? rect.left) + margin
      const top = (toolbarRef.current?.getBoundingClientRect().bottom ?? rect.top) + margin
      const corners = [
        minimapRef.current,
        document.querySelector("[data-canvas-chat]"),
      ].flatMap(el => el?.getClientRects().length ? [el.getBoundingClientRect()] : [])
      // Each bottom-right overlay can be cleared above it or to its left.
      const regions = [rect.right, ...corners.map(box => box.left)].map(edge => {
        const right = edge - margin
        const bottom = Math.min(rect.bottom, ...corners.filter(box => box.left < edge).map(box => box.top)) - margin
        return { right, bottom, fit: Math.min((right - left) / worldWidth, (bottom - top) / worldHeight) }
      })
      const region = regions.reduce((best, next) => next.fit > best.fit ? next : best)
      const zoom = Math.min(camRef.current.zoom, region.fit)
      setCam({
        x: (left + region.right) / 2 - rect.left - (frame.x + worldWidth / 2) * zoom,
        y: (top + region.bottom) / 2 - rect.top - (frame.y - overhang + worldHeight / 2) * zoom,
        zoom,
      })
      return
    }
    const padX = 280 // account for floating sidebar
    const padY = 120 // account for floating toolbar
    const fitZoom = Math.min(
      0.72,
      Math.max(
        0.35,
        Math.min((rect.width - padX) / frame.w, (rect.height - padY) / frame.h),
      ),
    )
    const centerX = rect.width / 2 + 110 // slight offset right of floating sidebar
    const centerY = rect.height / 2 + 20
    setCam({
      x: centerX - (frame.x + frame.w / 2) * fitZoom,
      y: centerY - (frame.y + frame.h / 2) * fitZoom,
      zoom: fitZoom,
    })
  }, [])

  // Fit entire board overview (Shortcut: 0)
  const fitOverview = useCallback(() => {
    setFollowCursor(false)
    const vp = viewportRef.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    const minX = 0
    const maxX = 4280
    const minY = -40
    const maxY = 1220 + Math.ceil(RESUME_DATA.projects.length / 3) * 820 + 540
    const contentW = maxX - minX
    const contentH = maxY - minY
    const fitZoom = Math.min(
      0.6,
      Math.max(0.18, Math.min((rect.width - 300) / contentW, (rect.height - 120) / contentH)),
    )
    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2
    setCam({
      x: rect.width / 2 + 110 - centerX * fitZoom,
      y: rect.height / 2 + 20 - centerY * fitZoom,
      zoom: fitZoom,
    })
  }, [])

  // Initial load: focus # Intro cleanly
  useEffect(() => {
    const timer = setTimeout(() => {
      focusFrame(frames[0])
    }, 40)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Autonomous Figma multiplayer cursor tour
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return
    const id = window.setInterval(() => {
      setCursorIdx((i) => (i + 1) % CURSOR_TOUR.length)
    }, 3400)
    return () => window.clearInterval(id)
  }, [])

  // Follow Koushik's cursor when enabled
  useEffect(() => {
    if (!followCursor) return
    const vp = viewportRef.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    const stop = CURSOR_TOUR[cursorIdx]
    const z = 0.68
    setCam({
      x: rect.width / 2 + 100 - stop.x * z,
      y: rect.height / 2 - stop.y * z,
      zoom: z,
    })
  }, [followCursor, cursorIdx])

  // Keyboard shortcuts: 1-8 focus frames, 0 fit all, V Move, H Hand
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === "v" || e.key === "V") setTool("move")
      else if (e.key === "h" || e.key === "H") setTool("hand")
      else if (e.key === "0") fitOverview()
      else {
        const match = frames.find((f) => f.shortcut === e.key)
        if (match) focusFrame(match)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusFrame, fitOverview])

  // Non-passive wheel listener: Ctrl+Scroll zooms inside canvas, plain scroll pans
  useEffect(() => {
    const handleNativeWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        setFollowCursor(false)
        const vp = viewportRef.current
        if (!vp) return
        const rect = vp.getBoundingClientRect()
        const mx = Math.min(rect.width, Math.max(0, e.clientX - rect.left))
        const my = Math.min(rect.height, Math.max(0, e.clientY - rect.top))
        const factor = e.deltaY < 0 ? 1.09 : 0.92
        setCam((prev) => {
          const nextZoom = Math.min(1.4, Math.max(0.18, prev.zoom * factor))
          const ratio = nextZoom / prev.zoom
          return {
            zoom: nextZoom,
            x: mx - (mx - prev.x) * ratio,
            y: my - (my - prev.y) * ratio,
          }
        })
      } else {
        const vp = viewportRef.current
        if (!vp || !vp.contains(e.target as Node)) return
        setFollowCursor(false)
        setCam((prev) => ({
          ...prev,
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }))
      }
    }

    window.addEventListener("wheel", handleNativeWheel, { passive: false })
    return () => window.removeEventListener("wheel", handleNativeWheel)
  }, [])

  const zoomBy = (factor: number) => {
    setFollowCursor(false)
    const vp = viewportRef.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    const cx = rect.width / 2 + 100
    const cy = rect.height / 2
    setCam((prev) => {
      const nextZoom = Math.min(1.4, Math.max(0.18, prev.zoom * factor))
      const ratio = nextZoom / prev.zoom
      return {
        zoom: nextZoom,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      }
    })
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    if (tool === "move" && target.closest("button, a, [data-no-pan='true']")) return
    setFollowCursor(false)
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: camRef.current.x,
      origY: camRef.current.y,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    setCam((prev) => ({
      ...prev,
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    }))
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.dragging) {
      dragRef.current.dragging = false
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(RESUME_DATA.personal.email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const invScale = 1 / cam.zoom
  const WORLD_W = 4320
  const WORLD_H = 2800

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: BOARD,
        color: WH,
        overflow: "hidden",
        userSelect: "none",
        fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* ── Interactive Full-Bleed Dot-Grid Canvas ── */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          cursor: dragRef.current.dragging
            ? "grabbing"
            : tool === "hand"
              ? "grab"
              : "default",
          backgroundColor: BOARD,
          backgroundImage:
            "radial-gradient(circle at 1px 1px, hsla(0, 0%, 100%, 0.09) 1px, transparent 1.4px)",
          backgroundSize: `${Math.max(12, 28 * cam.zoom)}px ${Math.max(12, 28 * cam.zoom)}px`,
          backgroundPosition: `${cam.x}px ${cam.y}px`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.zoom})`,
            transformOrigin: "0 0",
            transition:
              dragRef.current.dragging || window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "none"
                : "transform 0.36s cubic-bezier(0.16, 1, 0.3, 1)",
            width: WORLD_W,
            height: WORLD_H,
          }}
        >
          {/* ── FRAME 1: # Intro (Pure Typographic Figma Artboard — No Photo) ── */}
          <FrameShell
            frame={frames[0]}
            active={activeFrameId === "intro"}
            hovered={hoveredFrameId === "intro"}
            invScale={invScale}
            onSelect={() => setActiveFrameId("intro")}
            onDoubleClick={() => focusFrame(frames[0])}
            onHover={(v) => setHoveredFrameId(v ? "intro" : null)}
          >
            <div
              style={{
                height: "100%",
                padding: "52px 56px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              {/* Top Row: KB Badge + Role Status */}
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "10px",
                    background: WH,
                    color: BOARD,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "0.9rem",
                  }}
                >
                  KB
                </div>
                <span style={{ fontSize: "1.1rem", color: DM }}>
                  Backend Software Engineer & AI Systems Architect · Hyderabad, India
                </span>
              </div>

              {/* Middle Row: Massive Name + Figma Coral Redline & Spec Box */}
              <div style={{ position: "relative", margin: "12px 0" }}>
                {/* Vertical Redline */}
                <div
                  style={{
                    position: "absolute",
                    left: -28,
                    top: 10,
                    height: "0.84em",
                    fontSize: "148px",
                    width: 1.5,
                    background: PEER,
                    pointerEvents: "none",
                  }}
                >
                  <div style={{ position: "absolute", top: 0, left: -5, width: 11, height: 1.5, background: PEER }} />
                  <div style={{ position: "absolute", bottom: 0, left: -5, width: 11, height: 1.5, background: PEER }} />
                  <span
                    className="font-mono"
                    style={{
                      position: "absolute",
                      top: "50%",
                      right: 10,
                      transform: "translateY(-50%)",
                      fontSize: "13px",
                      color: PEER,
                      background: "#141518",
                      padding: "2px 4px",
                    }}
                  >
                    148
                  </span>
                </div>

                <h1
                  className="font-cond"
                  style={{
                    fontSize: "148px",
                    fontWeight: 800,
                    lineHeight: 0.86,
                    letterSpacing: "-0.04em",
                    color: WH,
                    margin: 0,
                  }}
                >
                  Koushik
                  <br />
                  Botcha<span style={{ color: L }}>.git</span>
                </h1>

                {/* Dashed Typography Spec Box */}
                <div
                  className="font-mono"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 14,
                    padding: "12px 16px",
                    border: `1.5px dashed ${PEER}`,
                    borderRadius: "8px",
                    background: "rgba(255, 106, 61, 0.06)",
                    color: PEER,
                    fontSize: "14px",
                    lineHeight: 1.55,
                  }}
                >
                  <div style={{ fontWeight: 700 }}>Barlow Condensed</div>
                  <div>148 / 0.86 / -4%</div>
                  <div style={{ color: L, fontSize: "12px", marginTop: 4 }}>● OPEN SEP 2026</div>
                </div>
              </div>

              {/* Bottom Row: Concise Bio + Primary/Secondary CTAs */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: 32,
                }}
              >
                <p
                  style={{
                    fontSize: "1.45rem",
                    lineHeight: 1.4,
                    color: "rgba(244, 244, 246, 0.85)",
                    maxWidth: "42ch",
                    margin: 0,
                  }}
                >
                  Building layered Node.js & PostgreSQL backends, multi-tenant platforms, and knowledge-graph RAG pipelines.
                </p>

                <div style={{ display: "flex", gap: 12, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      focusFrame(projectFrames.find(frame => frame.id === "noesis")!, true)
                    }}
                    style={{
                      background: WH,
                      color: BOARD,
                      fontWeight: 600,
                      fontSize: "1rem",
                      padding: "13px 24px",
                      borderRadius: "10px",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    See the work
                  </button>
                  <button
                    type="button"
                    onClick={onOpenResume}
                    style={{
                      background: "transparent",
                      color: WH,
                      fontWeight: 500,
                      fontSize: "1rem",
                      padding: "13px 22px",
                      borderRadius: "10px",
                      border: "1px solid rgba(255,255,255,0.18)",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span>Resume</span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          </FrameShell>

          {/* ── FRAME 2: # Experience (Changelog Style) ── */}
          <FrameShell
            frame={frames[1]}
            active={activeFrameId === "experience"}
            hovered={hoveredFrameId === "experience"}
            invScale={invScale}
            onSelect={() => setActiveFrameId("experience")}
            onDoubleClick={() => focusFrame(frames[1])}
            onHover={(v) => setHoveredFrameId(v ? "experience" : null)}
          >
            <div style={{ padding: "48px", height: "100%", display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  paddingBottom: 24,
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                <h2 style={{ fontSize: "2.25rem", fontWeight: 600, letterSpacing: "-0.03em", margin: 0 }}>
                  Changelog
                </h2>
                <span className="font-mono" style={{ fontSize: "0.85rem", color: DM }}>
                  experience.md
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 36, marginTop: 36 }}>
                {RESUME_DATA.experience.map((exp, idx) => (
                  <div key={idx} style={{ display: "flex", gap: 18 }}>
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        background: exp.isCurrent ? L : "#52525b",
                        marginTop: 7,
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                        <span style={{ fontSize: "1.2rem", fontWeight: 600, color: WH }}>
                          {exp.role}
                        </span>
                        {exp.isCurrent && (
                          <span
                            className="font-mono"
                            style={{
                              fontSize: "0.72rem",
                              color: "#06120d",
                              background: L,
                              padding: "2px 8px",
                              borderRadius: "999px",
                              fontWeight: 700,
                            }}
                          >
                            latest
                          </span>
                        )}
                      </div>
                      <div className="font-mono" style={{ fontSize: "0.85rem", color: DM, marginBottom: 10 }}>
                        {exp.company} · {exp.period}
                      </div>
                      <p style={{ fontSize: "1rem", color: "rgba(244,244,246,0.72)", lineHeight: 1.55, margin: 0 }}>
                        {exp.bullets[0]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FrameShell>

          {/* ── FRAME 3: # Toolkit (Figma Component Sets) ── */}
          <FrameShell
            frame={frames[2]}
            active={activeFrameId === "toolkit"}
            hovered={hoveredFrameId === "toolkit"}
            invScale={invScale}
            onSelect={() => setActiveFrameId("toolkit")}
            onDoubleClick={() => focusFrame(frames[2])}
            onHover={(v) => setHoveredFrameId(v ? "toolkit" : null)}
          >
            <div style={{ padding: "48px", height: "100%", display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  paddingBottom: 24,
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                <h2 style={{ fontSize: "2.25rem", fontWeight: 600, letterSpacing: "-0.03em", margin: 0 }}>
                  Toolkit
                </h2>
                <span className="font-mono" style={{ fontSize: "0.85rem", color: DM }}>
                  components / skills
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 22,
                  marginTop: 28,
                  flex: 1,
                }}
              >
                {RESUME_DATA.skills.slice(0, 4).map((group) => (
                  <div
                    key={group.category}
                    style={{
                      border: "1.5px dashed #9d7dff",
                      borderRadius: "10px",
                      padding: "18px",
                      background: "rgba(157, 125, 255, 0.03)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "#b8a0ff" }}>
                      ◇ {group.category}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {group.items.slice(0, 6).map((item) => (
                        <span
                          key={item}
                          style={{
                            fontSize: "0.88rem",
                            padding: "6px 12px",
                            borderRadius: "8px",
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            color: WH,
                          }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FrameShell>

          {/* ── FRAME 4: # Contact ── */}
          <FrameShell
            frame={frames[3]}
            active={activeFrameId === "contact"}
            hovered={hoveredFrameId === "contact"}
            invScale={invScale}
            onSelect={() => setActiveFrameId("contact")}
            onDoubleClick={() => focusFrame(frames[3])}
            onHover={(v) => setHoveredFrameId(v ? "contact" : null)}
          >
            <div
              style={{
                padding: "48px",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    paddingBottom: 22,
                    borderBottom: `1px solid ${BORDER}`,
                    marginBottom: 24,
                  }}
                >
                  <h2 style={{ fontSize: "2.25rem", fontWeight: 600, letterSpacing: "-0.03em", margin: 0 }}>
                    Contact
                  </h2>
                  <span className="font-mono" style={{ fontSize: "0.85rem", color: DM }}>
                    button / say-hello
                  </span>
                </div>
                <p style={{ fontSize: "1.15rem", color: "rgba(244,244,246,0.78)", lineHeight: 1.55, margin: 0 }}>
                  Open to Backend Software Engineer & AI Systems Architect roles starting September 2026.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 16px",
                    borderRadius: "10px",
                    background: "rgba(255,255,255,0.04)",
                    border: `1px solid ${copiedEmail ? L : BORDER}`,
                    color: WH,
                    fontSize: "0.95rem",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <MailIcon size={16} />
                    <span>{RESUME_DATA.personal.email}</span>
                  </span>
                  {copiedEmail ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                </button>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <a
                    href={RESUME_DATA.personal.github}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "13px 15px",
                      borderRadius: "10px",
                      background: "rgba(255,255,255,0.04)",
                      border: `1px solid ${BORDER}`,
                      color: WH,
                      fontSize: "0.9rem",
                      textDecoration: "none",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <GithubIcon size={16} />
                      <span>GitHub</span>
                    </span>
                    <ArrowUpRight size={15} />
                  </a>
                  <a
                    href={RESUME_DATA.personal.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "13px 15px",
                      borderRadius: "10px",
                      background: "rgba(255,255,255,0.04)",
                      border: `1px solid ${BORDER}`,
                      color: WH,
                      fontSize: "0.9rem",
                      textDecoration: "none",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <LinkedinIcon size={16} />
                      <span>LinkedIn</span>
                    </span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              <a
                href={`mailto:${RESUME_DATA.personal.email}`}
                style={{
                  display: "block",
                  textAlign: "center",
                  background: L,
                  color: "#06120d",
                  fontWeight: 700,
                  fontSize: "1.02rem",
                  padding: "14px 20px",
                  borderRadius: "10px",
                  textDecoration: "none",
                }}
              >
                Say hello →
              </a>
            </div>
          </FrameShell>

          {/* ── SECTION DISPLAY LABEL: Selected work ── */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 940,
              fontSize: "96px",
              fontWeight: 600,
              letterSpacing: "-0.04em",
              color: "rgba(244, 244, 246, 0.92)",
              lineHeight: 1,
            }}
          >
            Selected work
          </div>

          {/* ── PROJECT FRAMES (1080 × 640) ── */}
          {RESUME_DATA.projects.map((project, idx) => {
            const f = projectFrames[idx]
            const sticky = STICKY_NOTES[project.id]
            return (
              <FrameShell
                key={project.id}
                frame={f}
                active={activeFrameId === project.id}
                hovered={hoveredFrameId === project.id}
                invScale={invScale}
                onSelect={() => setActiveFrameId(project.id)}
                onDoubleClick={() => focusFrame(f)}
                onHover={(v) => setHoveredFrameId(v ? project.id : null)}
              >
                <div
                  style={{
                    height: "100%",
                    padding: "40px",
                    display: "grid",
                    gridTemplateColumns: "1fr 360px",
                    gap: "40px",
                    position: "relative",
                  }}
                >
                  {/* Left: Bespoke Product Facecard / Screenshot */}
                  <div style={{ minHeight: 0, height: "100%" }}>
                    <ProjectFacecard projectId={project.id} />
                  </div>

                  {/* Right: Clean Typographic Column */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div
                        className="font-mono"
                        style={{ fontSize: "0.85rem", color: DM, marginBottom: 10 }}
                      >
                        {project.num} · {project.categoryLabel}
                      </div>
                      <h3
                        style={{
                          fontSize: "2.65rem",
                          fontWeight: 600,
                          lineHeight: 1,
                          letterSpacing: "-0.03em",
                          color: WH,
                          margin: "0 0 18px",
                        }}
                      >
                        {project.title}
                      </h3>
                      <p
                        style={{
                          fontSize: "0.98rem",
                          color: "rgba(244, 244, 246, 0.75)",
                          lineHeight: 1.55,
                          margin: "0 0 16px",
                        }}
                      >
                        {project.summary}
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 16 }}>
                        {project.metrics.slice(0, 3).map((metric) => (
                          <div
                            key={metric}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: "0.86rem",
                              color: "rgba(244, 244, 246, 0.88)",
                            }}
                          >
                            <span style={{ color: L, fontWeight: 700 }}>✓</span>
                            <span>{metric}</span>
                          </div>
                        ))}
                      </div>
                      <div
                        className="font-mono"
                        style={{ fontSize: "0.78rem", color: DM, lineHeight: 1.5 }}
                      >
                        {project.stack.slice(0, 4).join(" · ")}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      style={{
                        alignSelf: "flex-start",
                        background: WH,
                        color: BOARD,
                        fontWeight: 600,
                        fontSize: "0.95rem",
                        padding: "12px 20px",
                        borderRadius: "10px",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      Inspect Architecture →
                    </button>
                  </div>

                  {/* FigJam Handwritten Sticky Note + Curved SVG Arrow */}
                  {sticky && (
                    <div
                      style={{
                        position: "absolute",
                        top: -78,
                        right: -40,
                        pointerEvents: "none",
                        display: "flex",
                        alignItems: "flex-end",
                        gap: 8,
                      }}
                    >
                      <svg width="96" height="68" viewBox="0 0 96 68" fill="none">
                        <path
                          d="M90 14 C 52 8, 28 24, 12 54"
                          stroke="#ffe27a"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M7 42 L11 56 L24 49"
                          stroke="#ffe27a"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div
                        data-frame-note
                        style={{
                          fontFamily: "'Caveat', cursive",
                          background: "#ffe27a",
                          color: "#2b2410",
                          fontSize: "1.95rem",
                          fontWeight: 600,
                          padding: "16px 22px",
                          lineHeight: 1.1,
                          whiteSpace: "pre-line",
                          transform: `rotate(${sticky.rotate}deg)`,
                          boxShadow: "0 14px 34px -10px rgba(0,0,0,0.65)",
                          borderRadius: "3px",
                          minWidth: 220,
                        }}
                      >
                        {sticky.text}
                      </div>
                    </div>
                  )}
                </div>
              </FrameShell>
            )
          })}

          {/* ── HONORS FRAME ── */}
          <FrameShell
            frame={frames[frames.length - 2]}
            active={activeFrameId === "honors"}
            hovered={hoveredFrameId === "honors"}
            invScale={invScale}
            onSelect={() => setActiveFrameId("honors")}
            onDoubleClick={() => focusFrame(frames[frames.length - 2])}
            onHover={(v) => setHoveredFrameId(v ? "honors" : null)}
          >
            <div
              style={{
                padding: "44px 48px",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, color: L }}>
                  <AwardIcon size={22} />
                  <h2 style={{ fontSize: "2rem", fontWeight: 600, color: WH, margin: 0 }}>
                    Honors & Recognition
                  </h2>
                </div>
                <span className="font-mono" style={{ fontSize: "0.85rem", color: DM }}>
                  awards.json
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {RESUME_DATA.achievements.map((ach) => (
                  <div
                    key={ach.title}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingBottom: 16,
                      borderBottom: `1px solid ${BORDER}`,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "1.18rem", color: WH }}>
                        {ach.title}
                      </div>
                      <div className="font-mono" style={{ fontSize: "0.85rem", color: DM, marginTop: 4 }}>
                        {ach.organizer} · {ach.year}
                      </div>
                    </div>
                    <span
                      className="font-mono"
                      style={{
                        fontSize: "0.82rem",
                        color: L,
                        background: "rgba(197,248,42,0.12)",
                        padding: "6px 14px",
                        borderRadius: "8px",
                        fontWeight: 600,
                      }}
                    >
                      {ach.rank}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </FrameShell>

          {/* ── # DRIVE MODE FRAME ("Rather drive than scroll?") ── */}
          <FrameShell
            frame={frames[frames.length - 1]}
            active={activeFrameId === "drive-mode"}
            hovered={hoveredFrameId === "drive-mode"}
            invScale={invScale}
            onSelect={() => setActiveFrameId("drive-mode")}
            onDoubleClick={() => focusFrame(frames[frames.length - 1])}
            onHover={(v) => setHoveredFrameId(v ? "drive-mode" : null)}
          >
            <div
              style={{
                height: "100%",
                padding: "48px 52px",
                background:
                  "radial-gradient(58% 58% at 50% 68%, rgba(197, 248, 42, 0.14), transparent 72%), #141512",
                borderRadius: "6px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div className="font-mono" style={{ fontSize: "0.85rem", color: DM, marginBottom: 14 }}>
                  prototype / drive-mode
                </div>
                <h2
                  style={{
                    fontSize: "3rem",
                    fontWeight: 700,
                    lineHeight: 1.02,
                    letterSpacing: "-0.03em",
                    color: WH,
                    margin: "0 0 14px",
                  }}
                >
                  Rather drive
                  <br />
                  than scroll?
                </h2>
                <p style={{ fontSize: "1.02rem", color: DM, lineHeight: 1.5, maxWidth: "36ch", margin: 0 }}>
                  A small 3D world with a car. Knock over my name and park on a project to open it.
                </p>
              </div>

              {/* Stylized SVG Coupe Preview */}
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "8px 0" }}>
                <svg width="168" height="72" viewBox="0 0 168 72" fill="none">
                  <rect x="44" y="8" width="76" height="26" rx="8" fill="#17181b" stroke={L} strokeWidth="3" />
                  <rect x="14" y="28" width="140" height="24" rx="10" fill={L} />
                  <circle cx="46" cy="54" r="12" fill="#17181b" stroke="#2c2e35" strokeWidth="3" />
                  <circle cx="46" cy="54" r="4.5" fill="#9a9ca4" />
                  <circle cx="122" cy="54" r="12" fill="#17181b" stroke="#2c2e35" strokeWidth="3" />
                  <circle cx="122" cy="54" r="4.5" fill="#9a9ca4" />
                </svg>
              </div>

              <div>
                <button
                  type="button"
                  onClick={onEnterDrive}
                  style={{
                    background: WH,
                    color: BOARD,
                    fontWeight: 700,
                    fontSize: "0.98rem",
                    padding: "13px 26px",
                    borderRadius: "10px",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Start driving
                </button>
              </div>
            </div>
          </FrameShell>

          {/* ── Zoom-Invariant Touring Figma Multiplayer Cursor ── */}
          {(() => {
            const stop = CURSOR_TOUR[cursorIdx]
            return (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  transform: `translate(${stop.x}px, ${stop.y}px) scale(${invScale})`,
                  transformOrigin: "0 0",
                  transition: "transform 1.35s cubic-bezier(0.22, 1, 0.36, 1)",
                  pointerEvents: "none",
                  zIndex: 60,
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  style={{ filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.65))" }}
                >
                  <path
                    d="M1.5 1.5L6.8 15.5L9.4 9.8L15.5 7L1.5 1.5Z"
                    fill={PEER}
                    stroke={BOARD}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
                <div
                  style={{
                    marginLeft: 12,
                    marginTop: -2,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      background: PEER,
                      color: "#fff",
                      fontSize: "12px",
                      fontWeight: 700,
                      padding: "2px 9px",
                      borderRadius: "4px 10px 10px 10px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.45)",
                    }}
                  >
                    {stop.label}
                  </span>
                  <span
                    style={{
                      background: PEER,
                      color: "#fff",
                      fontSize: "13px",
                      fontWeight: 500,
                      padding: "7px 12px",
                      borderRadius: "4px 14px 14px 14px",
                      whiteSpace: "nowrap",
                      boxShadow: "0 8px 20px rgba(0,0,0,0.5)",
                    }}
                  >
                    {stop.note}
                  </span>
                </div>
              </div>
            )
          })()}
        </div>
      </div>

      {/* ── Floating Top Figma Toolbar ── */}
      <header ref={toolbarRef}
        style={{
          position: "fixed",
          top: 10,
          left: 10,
          right: 10,
          height: 50,
          background: UI,
          border: `1px solid ${BORDER}`,
          borderRadius: "12px",
          boxShadow: "0 10px 30px -12px rgba(0,0,0,0.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 8px 0 12px",
          zIndex: 50,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: "8px",
              background: WH,
              color: BOARD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "11px",
            }}
          >
            KB
          </span>
          <span style={{ fontSize: "14px", fontWeight: 600, color: WH }}>Koushik Botcha</span>
          <span style={{ color: "#4b4d55" }}>/</span>
          <span style={{ fontSize: "14px", color: DM }}>Portfolio</span>
        </div>

        {/* Center Tools: Move (V), Hand (H), Zoom, Fit (0), Follow Cursor */}
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <ToolbarBtn active={tool === "move"} onClick={() => setTool("move")} title="Move tool (V)">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M3 2L6.5 13L8.5 8.5L13 6.5L3 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </ToolbarBtn>
          <ToolbarBtn active={tool === "hand"} onClick={() => setTool("hand")} title="Hand tool (H)">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M5 7V3.5a1 1 0 0 1 2 0V7m0-4.5a1 1 0 0 1 2 0V7m0-3.5a1 1 0 0 1 2 0V8.5m0-3a1 1 0 0 1 2 0V10a4 4 0 0 1-4 4H7.5a3.5 3.5 0 0 1-3.1-1.9L3 9.5a1 1 0 0 1 1.7-1L5 9V7Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarBtn>
          <div style={{ width: 1, height: 20, background: BORDER, margin: "0 6px" }} />
          <ToolbarBtn onClick={() => zoomBy(0.84)} title="Zoom out">
            −
          </ToolbarBtn>
          <button
            type="button"
            onClick={fitOverview}
            className="font-mono"
            style={{
              width: 48,
              height: 32,
              background: "transparent",
              border: "none",
              color: WH,
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            {Math.round(cam.zoom * 100)}%
          </button>
          <ToolbarBtn onClick={() => zoomBy(1.18)} title="Zoom in">
            +
          </ToolbarBtn>
          <ToolbarBtn onClick={fitOverview} title="Fit everything (0)">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M2 5.5V2.5H5M11 2.5H14V5.5M14 10.5V13.5H11M5 13.5H2V10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarBtn>
          <div style={{ width: 1, height: 20, background: BORDER, margin: "0 6px" }} />
          <button
            type="button"
            onClick={() => setFollowCursor((f) => !f)}
            style={{
              height: 32,
              padding: "0 10px",
              borderRadius: "8px",
              border: "none",
              background: followCursor ? "rgba(197,248,42,0.16)" : "transparent",
              color: followCursor ? L : DM,
              fontSize: "12px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {followCursor ? "Following Koushik" : "Follow cursor"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            onClick={onSwitchToList}
            style={{
              background: "transparent",
              border: "none",
              color: DM,
              padding: "6px 10px",
              fontSize: "13px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            List view
          </button>
          <button
            type="button"
            onClick={onOpenResume}
            style={{
              background: L,
              color: "#06120d",
              border: "none",
              padding: "7px 14px",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 600,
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
      </header>

      {/* ── Floating Left Layers Sidebar ── */}
      <aside ref={layersRef}
        style={{
          position: "fixed",
          top: 70,
          left: 10,
          bottom: 10,
          width: 232,
          background: UI,
          border: `1px solid ${BORDER}`,
          borderRadius: "12px",
          padding: "12px 8px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 40,
          overflowY: "auto",
        }}
      >
        <div>
          <div style={{ fontSize: "12px", fontWeight: 600, color: DM, padding: "0 10px 8px" }}>
            Layers
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {frames.map((f) => {
              const active = activeFrameId === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => focusFrame(f)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    textAlign: "left",
                    padding: "6px 10px",
                    borderRadius: "7px",
                    background: active ? "rgba(197, 248, 42, 0.14)" : "transparent",
                    border: "none",
                    color: active ? WH : DM,
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ color: f.accent, fontWeight: 600 }}>#</span>
                    <span>{f.label}</span>
                  </span>
                  <kbd
                    className="font-mono"
                    style={{
                      fontSize: "11px",
                      color: "#666870",
                      background: "transparent",
                    }}
                  >
                    {f.shortcut}
                  </kbd>
                </button>
              )
            })}
          </div>

          <div style={{ fontSize: "12px", fontWeight: 600, color: DM, padding: "20px 10px 8px" }}>
            Pages
          </div>
          <button
            type="button"
            onClick={onSwitchToList}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "6px 10px",
              borderRadius: "7px",
              fontSize: "13px",
              color: DM,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <path d="M2.5 4h11M2.5 8h11M2.5 12h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span>List view</span>
          </button>
          <button
            type="button"
            onClick={onEnterDrive}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "6px 10px",
              borderRadius: "7px",
              fontSize: "13px",
              color: DM,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M3 2L10 6L3 10V2Z" fill="currentColor" />
            </svg>
            <span>Drive mode</span>
          </button>
        </div>

        <div style={{ padding: "8px 10px 0", fontSize: "11.5px", color: "#666870", lineHeight: 1.45 }}>
          Drag to pan · Ctrl + scroll to zoom · Double-click a frame to focus
        </div>
      </aside>

      {/* ── Floating Bottom-Right Minimap ── */}
      <div
        ref={minimapRef}
        data-no-pan="true"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const vp = viewportRef.current?.getBoundingClientRect()
          if (!vp) return
          const mx = (e.clientX - rect.left) / rect.width
          const my = (e.clientY - rect.top) / rect.height
          setFollowCursor(false)
          setCam((prev) => ({
            ...prev,
            x: vp.width / 2 + 100 - mx * WORLD_W * prev.zoom,
            y: vp.height / 2 - my * WORLD_H * prev.zoom,
          }))
        }}
        style={{
          position: "fixed",
          right: 10,
          bottom: 10,
          width: 210,
          aspectRatio: "16 / 9",
          background: UI,
          border: `1px solid ${BORDER}`,
          borderRadius: "10px",
          zIndex: 45,
          cursor: "pointer",
          overflow: "hidden",
        }}
      >
        {frames.map((f) => (
          <div
            key={f.id}
            style={{
              position: "absolute",
              left: `${(f.x / WORLD_W) * 100}%`,
              top: `${((f.y + 40) / WORLD_H) * 100}%`,
              width: `${(f.w / WORLD_W) * 100}%`,
              height: `${(f.h / WORLD_H) * 100}%`,
              background: activeFrameId === f.id ? f.accent : "#2a2c32",
              opacity: activeFrameId === f.id ? 0.55 : 0.7,
              borderRadius: "2px",
            }}
          />
        ))}
      </div>
    </div>
  )
}

function ToolbarBtn({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode
  active?: boolean
  onClick: () => void
  title: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={{
        width: 32,
        height: 32,
        borderRadius: "8px",
        border: "none",
        background: active ? "rgba(197, 248, 42, 0.16)" : "transparent",
        color: active ? L : DM,
        fontSize: "13px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </button>
  )
}

function FrameShell({
  frame,
  active,
  hovered,
  invScale,
  onSelect,
  onDoubleClick,
  onHover,
  children,
}: {
  frame: FrameDef
  active: boolean
  hovered: boolean
  invScale: number
  onSelect: () => void
  onDoubleClick: () => void
  onHover: (hovered: boolean) => void
  children: React.ReactNode
}) {
  const highlighted = hovered
  return (
    <div
      data-frame-id={frame.id}
      onClick={onSelect}
      onDoubleClick={onDoubleClick}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      style={{
        position: "absolute",
        left: frame.x,
        top: frame.y,
        width: frame.w,
        height: frame.h,
      }}
    >
      {/* Zoom-Invariant Frame Label */}
      <div
        className="font-mono"
        style={{
          position: "absolute",
          top: -26 * invScale,
          left: 0,
          transform: `scale(${invScale})`,
          transformOrigin: "0 100%",
          fontSize: "13px",
          color: active || hovered ? L : DM,
          whiteSpace: "nowrap",
          pointerEvents: "none",
        }}
      >
        # {frame.label}
      </div>

      {/* Soft Tinted Frame Card with Cursor-Tracking Thin Edge Spotlight */}
      <div
        className="edge-spotlight"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const scaleX = rect.width > 0 ? frame.w / rect.width : 1
          const scaleY = rect.height > 0 ? frame.h / rect.height : 1
          e.currentTarget.style.setProperty("--mx", `${(e.clientX - rect.left) * scaleX}px`)
          e.currentTarget.style.setProperty("--my", `${(e.clientY - rect.top) * scaleY}px`)
        }}
        style={{
          width: "100%",
          height: "100%",
          background: `color-mix(in oklch, ${frame.accent} 6%, #141518)`,
          borderRadius: "10px",
          boxShadow: hovered
            ? `0 0 0 ${1.5 * invScale}px ${L}, 0 40px 120px -40px rgba(0,0,0,0.85)`
            : "0 0 0 1px hsla(0,0%,100%,0.07), 0 40px 120px -40px rgba(0,0,0,0.8)",
          transition: "box-shadow 0.22s ease",
          position: "relative",
        }}
      >
        {children}
      </div>

      {/* Zoom-Invariant Dimension Pill on Hover Only */}
      {highlighted && (
        <div
          className="font-mono"
          style={{
            position: "absolute",
            bottom: -30 * invScale,
            left: "50%",
            transform: `translateX(-50%) scale(${invScale})`,
            transformOrigin: "50% 0",
            background: L,
            color: "#06120d",
            fontSize: "11px",
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: "4px",
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          {frame.w} × {frame.h}
        </div>
      )}
    </div>
  )
}
