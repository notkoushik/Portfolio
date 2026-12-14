import React, { useEffect, useRef, useState } from "react"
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

const L = "#c5f82a"
const PEER = "#ff6a3d"
const BOARD = "#0f1012"
const UI = "#17181b"
const WH = "#f4f4f6"
const DM = "#9a9ca4"
const BORDER = "rgba(255, 255, 255, 0.08)"

const SECTIONS = [
  { id: "m-intro", label: "Intro", accent: L },
  { id: "m-work", label: "Work", accent: "#a99cf0" },
  { id: "m-experience", label: "Experience", accent: "#ff6a3d" },
  { id: "m-toolkit", label: "Toolkit", accent: "#9d7dff" },
  { id: "m-honors", label: "Honors", accent: "#fbbf24" },
  { id: "m-contact", label: "Contact", accent: "#3fd99a" },
  { id: "m-drive", label: "Drive mode", accent: L },
]

export function MobileCanvasView({
  onOpenResume,
  onSelectProject,
  onEnterDrive,
  onSwitchToList,
}: {
  onOpenResume: () => void
  onSelectProject: (p: Project) => void
  onEnterDrive: () => void
  onSwitchToList?: () => void
}) {
  const [activeId, setActiveId] = useState("m-intro")
  const [copiedEmail, setCopiedEmail] = useState(false)
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    )
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: "-120px 0px -55% 0px", threshold: 0.01 },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    pillRefs.current[activeId]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    })
  }, [activeId])

  const scrollToSection = (id: string) => {
    setActiveId(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(RESUME_DATA.personal.email)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: BOARD,
        backgroundImage:
          "radial-gradient(circle at 1px 1px, hsla(0, 0%, 100%, 0.08) 1px, transparent 1.4px)",
        backgroundSize: "24px 24px",
        color: WH,
        fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        overflowX: "hidden",
        paddingBottom: "calc(88px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {/* ── Sticky Floating Mobile Header + Horizontal Layer Strip ── */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          padding: "10px 12px 8px",
          background: "linear-gradient(to bottom, rgba(15,16,18,0.96) 75%, rgba(15,16,18,0))",
          backdropFilter: "blur(10px)",
        }}
      >
        <header
          style={{
            height: 48,
            background: UI,
            border: `1px solid ${BORDER}`,
            borderRadius: "12px",
            padding: "0 8px 0 10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 10px 28px -10px rgba(0,0,0,0.65)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: "7px",
                background: WH,
                color: BOARD,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "10px",
              }}
            >
              KB
            </span>
            <span style={{ fontSize: "13px", fontWeight: 600, color: WH }}>
              Koushik Botcha
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              onClick={onEnterDrive}
              style={{
                background: "rgba(255,255,255,0.06)",
                border: `1px solid ${BORDER}`,
                color: WH,
                padding: "6px 10px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: 500,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                <path d="M3 2L10 6L3 10V2Z" fill={L} />
              </svg>
              <span>Drive</span>
            </button>
            <button
              type="button"
              onClick={onOpenResume}
              style={{
                background: L,
                color: "#06120d",
                border: "none",
                padding: "6px 11px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <span>Resume</span>
              <ArrowUpRight size={12} />
            </button>
          </div>
        </header>

        {/* Horizontal Scrollable Layer Pill Strip */}
        <div
          style={{
            display: "flex",
            gap: 6,
            overflowX: "auto",
            padding: "8px 2px 2px",
            scrollbarWidth: "none",
          }}
        >
          {SECTIONS.map((s) => {
            const active = activeId === s.id
            return (
              <button
                key={s.id}
                ref={(el) => {
                  pillRefs.current[s.id] = el
                }}
                type="button"
                onClick={() => scrollToSection(s.id)}
                style={{
                  flexShrink: 0,
                  padding: "5px 10px",
                  borderRadius: "999px",
                  border: `1px solid ${active ? "rgba(197,248,42,0.4)" : BORDER}`,
                  background: active ? "rgba(197,248,42,0.14)" : UI,
                  color: active ? WH : DM,
                  fontSize: "12px",
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span style={{ color: s.accent, fontWeight: 700 }}>#</span>
                <span>{s.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Single-Column Framed Mobile Stack ── */}
      <main
        style={{
          maxWidth: 680,
          margin: "0 auto",
          padding: "8px 14px 0",
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        {/* ── # Intro Frame ── */}
        <section id="m-intro" style={{ scrollMarginTop: 110 }}>
          <MobileFrameLabel text="# Intro" />
          <div
            style={{
              background: `color-mix(in oklch, ${L} 5%, #141518)`,
              border: `1px solid ${BORDER}`,
              borderRadius: "10px",
              padding: "24px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                className="font-mono"
                style={{
                  fontSize: "11px",
                  color: L,
                  background: "rgba(197,248,42,0.1)",
                  padding: "3px 8px",
                  borderRadius: "999px",
                }}
              >
                ● OPEN SEP 2026
              </span>
              <span style={{ fontSize: "13px", color: DM }}>Hyderabad, India</span>
            </div>

            <h1
              className="font-cond"
              style={{
                fontSize: "clamp(54px, 15vw, 76px)",
                fontWeight: 800,
                lineHeight: 0.88,
                letterSpacing: "-0.04em",
                color: WH,
                margin: 0,
              }}
            >
              Koushik
              <br />
              Botcha<span style={{ color: L }}>.git</span>
            </h1>

            <p style={{ fontSize: "16px", lineHeight: 1.5, color: "rgba(244,244,246,0.84)", margin: 0 }}>
              Backend Software Engineer & AI Systems Architect building Node.js & PostgreSQL backends, multi-tenant platforms, and knowledge-graph RAG pipelines.
            </p>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => scrollToSection("m-work")}
                style={{
                  flex: "1 1 140px",
                  background: WH,
                  color: BOARD,
                  fontWeight: 600,
                  fontSize: "14px",
                  padding: "12px 18px",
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
                  flex: "1 1 120px",
                  background: "transparent",
                  color: WH,
                  fontWeight: 500,
                  fontSize: "14px",
                  padding: "12px 18px",
                  borderRadius: "10px",
                  border: `1px solid ${BORDER}`,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <span>Resume</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* ── Selected Work ── */}
        <section id="m-work" style={{ scrollMarginTop: 110, display: "flex", flexDirection: "column", gap: 22 }}>
          <h2
            style={{
              fontSize: "34px",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              margin: "4px 0 0",
              color: WH,
            }}
          >
            Selected work
          </h2>

          {RESUME_DATA.projects.map((project) => (
            <div key={project.id}>
              <MobileFrameLabel text={`# ${project.title}`} />
              <div
                style={{
                  background: "#141518",
                  border: `1px solid ${BORDER}`,
                  borderRadius: "10px",
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                }}
              >
                <div style={{ aspectRatio: "16 / 10", width: "100%" }}>
                  <ProjectFacecard projectId={project.id} />
                </div>

                <div>
                  <div className="font-mono" style={{ fontSize: "11px", color: DM, marginBottom: 4 }}>
                    {project.num} · {project.categoryLabel}
                  </div>
                  <h3 style={{ fontSize: "26px", fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 8px" }}>
                    {project.title}
                  </h3>
                  <p style={{ fontSize: "14px", color: "rgba(244,244,246,0.75)", lineHeight: 1.55, margin: "0 0 12px" }}>
                    {project.summary}
                  </p>
                  <div className="font-mono" style={{ fontSize: "11px", color: DM, marginBottom: 14 }}>
                    {project.stack.slice(0, 4).join(" · ")}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    style={{
                      width: "100%",
                      background: WH,
                      color: BOARD,
                      fontWeight: 600,
                      fontSize: "14px",
                      padding: "11px 16px",
                      borderRadius: "9px",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    Inspect Architecture →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* ── # Experience ── */}
        <section id="m-experience" style={{ scrollMarginTop: 110 }}>
          <MobileFrameLabel text="# Experience" />
          <div
            style={{
              background: `color-mix(in oklch, ${PEER} 5%, #141518)`,
              border: `1px solid ${BORDER}`,
              borderRadius: "10px",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `1px solid ${BORDER}`, paddingBottom: 12 }}>
              <h2 style={{ fontSize: "24px", fontWeight: 600, margin: 0 }}>Changelog</h2>
              <span className="font-mono" style={{ fontSize: "11px", color: DM }}>experience.md</span>
            </div>
            {RESUME_DATA.experience.map((exp, idx) => (
              <div key={idx} style={{ display: "flex", gap: 12 }}>
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: exp.isCurrent ? L : "#52525b",
                    marginTop: 6,
                    flexShrink: 0,
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: "16px", color: WH }}>{exp.role}</div>
                  <div className="font-mono" style={{ fontSize: "12px", color: DM, marginBottom: 6 }}>
                    {exp.company} · {exp.period}
                  </div>
                  <p style={{ fontSize: "14px", color: "rgba(244,244,246,0.72)", lineHeight: 1.5, margin: 0 }}>
                    {exp.bullets[0]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── # Toolkit ── */}
        <section id="m-toolkit" style={{ scrollMarginTop: 110 }}>
          <MobileFrameLabel text="# Toolkit" />
          <div
            style={{
              background: "color-mix(in oklch, #9d7dff 5%, #141518)",
              border: `1px solid ${BORDER}`,
              borderRadius: "10px",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `1px solid ${BORDER}`, paddingBottom: 12 }}>
              <h2 style={{ fontSize: "24px", fontWeight: 600, margin: 0 }}>Toolkit</h2>
              <span className="font-mono" style={{ fontSize: "11px", color: DM }}>components / skills</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
              {RESUME_DATA.skills.slice(0, 4).map((group) => (
                <div
                  key={group.category}
                  style={{
                    border: "1.5px dashed #9d7dff",
                    borderRadius: "8px",
                    padding: "12px",
                    background: "rgba(157, 125, 255, 0.03)",
                  }}
                >
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "#b8a0ff", marginBottom: 8 }}>
                    ◇ {group.category}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {group.items.slice(0, 6).map((item) => (
                      <span
                        key={item}
                        style={{
                          fontSize: "12px",
                          padding: "4px 9px",
                          borderRadius: "6px",
                          background: "rgba(255,255,255,0.05)",
                          border: `1px solid ${BORDER}`,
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
        </section>

        {/* ── # Honors ── */}
        <section id="m-honors" style={{ scrollMarginTop: 110 }}>
          <MobileFrameLabel text="# Honors" />
          <div
            style={{
              background: "#141518",
              border: `1px solid ${BORDER}`,
              borderRadius: "10px",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: L }}>
              <AwardIcon size={18} />
              <h2 style={{ fontSize: "22px", fontWeight: 600, color: WH, margin: 0 }}>
                Honors & Recognition
              </h2>
            </div>
            {RESUME_DATA.achievements.map((ach) => (
              <div
                key={ach.title}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  paddingBottom: 12,
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: "14px", color: WH }}>{ach.title}</div>
                  <div className="font-mono" style={{ fontSize: "11px", color: DM }}>
                    {ach.organizer} · {ach.year}
                  </div>
                </div>
                <span
                  className="font-mono"
                  style={{
                    fontSize: "11px",
                    color: L,
                    background: "rgba(197,248,42,0.12)",
                    padding: "4px 8px",
                    borderRadius: "6px",
                    flexShrink: 0,
                  }}
                >
                  {ach.rank}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── # Contact ── */}
        <section id="m-contact" style={{ scrollMarginTop: 110 }}>
          <MobileFrameLabel text="# Contact" />
          <div
            style={{
              background: "color-mix(in oklch, #3fd99a 5%, #141518)",
              border: `1px solid ${BORDER}`,
              borderRadius: "10px",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <h2 style={{ fontSize: "24px", fontWeight: 600, margin: 0 }}>Contact</h2>
            <p style={{ fontSize: "14px", color: DM, margin: "0 0 4px" }}>
              Open to Backend & AI Systems Engineering roles starting Sep 2026.
            </p>
            <button
              type="button"
              onClick={handleCopyEmail}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderRadius: "9px",
                background: "rgba(255,255,255,0.04)",
                border: `1px solid ${copiedEmail ? L : BORDER}`,
                color: WH,
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MailIcon size={15} />
                <span>{RESUME_DATA.personal.email}</span>
              </span>
              {copiedEmail ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
            </button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <a
                href={RESUME_DATA.personal.github}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  borderRadius: "9px",
                  background: "rgba(255,255,255,0.04)",
                  border: `1px solid ${BORDER}`,
                  color: WH,
                  fontSize: "13px",
                  textDecoration: "none",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <GithubIcon size={15} />
                  <span>GitHub</span>
                </span>
                <ArrowUpRight size={14} />
              </a>
              <a
                href={RESUME_DATA.personal.linkedin}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  borderRadius: "9px",
                  background: "rgba(255,255,255,0.04)",
                  border: `1px solid ${BORDER}`,
                  color: WH,
                  fontSize: "13px",
                  textDecoration: "none",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <LinkedinIcon size={15} />
                  <span>LinkedIn</span>
                </span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </section>

        {/* ── # Drive mode Card ── */}
        <section id="m-drive" style={{ scrollMarginTop: 110 }}>
          <MobileFrameLabel text="# Drive mode" />
          <div
            style={{
              background:
                "radial-gradient(60% 60% at 50% 68%, rgba(197, 248, 42, 0.14), transparent 72%), #141512",
              border: `1px solid ${BORDER}`,
              borderRadius: "10px",
              padding: "24px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div className="font-mono" style={{ fontSize: "11px", color: DM }}>
              prototype / drive-mode
            </div>
            <h2 style={{ fontSize: "28px", fontWeight: 700, lineHeight: 1.05, margin: 0 }}>
              Rather drive than scroll?
            </h2>
            <p style={{ fontSize: "14px", color: DM, margin: 0 }}>
              A small 3D world with touch pedals. Knock over my name and park on a project to open it.
            </p>
            <button
              type="button"
              onClick={onEnterDrive}
              style={{
                alignSelf: "flex-start",
                background: WH,
                color: BOARD,
                fontWeight: 700,
                fontSize: "14px",
                padding: "12px 22px",
                borderRadius: "9px",
                border: "none",
                cursor: "pointer",
              }}
            >
              Start driving
            </button>
          </div>
        </section>

        {onSwitchToList && (
          <button
            type="button"
            onClick={onSwitchToList}
            className="font-mono"
            style={{
              alignSelf: "center",
              background: "transparent",
              border: "none",
              color: DM,
              fontSize: "12px",
              textDecoration: "underline",
              cursor: "pointer",
              padding: "8px 0",
            }}
          >
            Switch to classic brutalist list
          </button>
        )}
      </main>
    </div>
  )
}

function MobileFrameLabel({ text }: { text: string }) {
  return (
    <div
      className="font-mono"
      style={{
        fontSize: "11px",
        color: DM,
        marginBottom: 6,
        letterSpacing: "0.04em",
      }}
    >
      {text}
    </div>
  )
}
