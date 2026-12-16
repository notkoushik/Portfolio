import React, { useState, useEffect, useRef, Suspense } from "react"
import { RESUME_DATA, Project } from "./data/resumeData"
import portraitImg from "./assets/portrait-custom.png"
import { ResumeModal } from "./components/ResumeModal"
import { ArchitectureModal } from "./components/ArchitectureModal"
import { ProjectFacecard } from "./components/ProjectFacecards"
import { LiquidCursor } from "./components/LiquidCursor"
import { StudioPortrait } from "./components/StudioPortrait"
import { CanvasPortfolio } from "./components/CanvasPortfolio"
import { MobileCanvasView } from "./components/MobileCanvasView"
import { PortfolioChatbot } from "./components/PortfolioChatbot"

const DriveMode = React.lazy(() =>
  import("./components/DriveMode").then((m) => ({ default: m.DriveMode })),
)
import {
  MailIcon,
  PhoneIcon,
  GithubIcon,
  LinkedinIcon,
  CopyIcon,
  CheckIcon,
  ArrowUpRight,
  TerminalIcon,
  AwardIcon,
  GraduationCapIcon,
} from "./components/Icons"

/* ── Palette Tokens (Dark Brutalist default from Figma Make) ── */
const L = "#c5f82a" // Neon Lime
const BK = "#0a0a0a" // Pure Black
const WH = "#f5f5f0" // Crisp White
const DM = "#888888" // Dim Muted
const RU = "#1e1e1e" // Subtle Rule Border
const BG_CARD = "#121212"

function trackEdge(e: React.MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`)
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`)
}

/* ── Section Label ── */
function Label({ n, text }: { n: string; text: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        marginBottom: "2.5rem",
      }}
    >
      <span
        className="font-mono"
        style={{
          fontSize: "0.62rem",
          color: L,
          letterSpacing: "0.14em",
          fontWeight: 600,
        }}
      >
        {n}
      </span>
      <div style={{ height: 1, width: 36, background: RU }} />
      <span
        className="font-mono"
        style={{
          fontSize: "0.62rem",
          color: DM,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
        }}
      >
        {text}
      </span>
    </div>
  )
}

/* ══════════════════════════════════════════════════ NAV */
function Nav({
  onOpenResume,
  onSwitchToCanvas,
}: {
  onOpenResume: () => void
  onSwitchToCanvas?: () => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30)
    window.addEventListener("scroll", fn, { passive: true })
    return () => window.removeEventListener("scroll", fn)
  }, [])

  const links = ["Work", "Experience", "About", "Skills", "Honors", "Contact"]

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 300,
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 clamp(1.25rem, 5vw, 4rem)",
        background: scrolled ? "rgba(10,10,10,0.95)" : "rgba(10,10,10,0.8)",
        backdropFilter: "blur(8px)",
        borderBottom: `1px solid ${scrolled ? RU : "transparent"}`,
        transition: "background 0.3s, border-color 0.3s",
      }}
    >
      {/* Brand Monogram: koushik.git */}
      <a
        href="#"
        className="font-cond flex items-center gap-1.5 group"
        style={{
          fontSize: "1.65rem",
          fontWeight: 900,
          color: WH,
          textDecoration: "none",
          letterSpacing: "-0.01em",
        }}
      >
        <span
          className="font-mono text-xs px-2 py-0.5 rounded-xs bg-[#121c12] border border-[#233823] text-[#c5f82a] font-bold group-hover:border-[#c5f82a] transition-colors"
          style={{ letterSpacing: "0.05em" }}
        >
          ⑂
        </span>
        <span>KOUSHIK</span>
        <span
          className="font-mono font-bold"
          style={{ color: L, fontSize: "1.2rem", letterSpacing: "-0.02em" }}
        >
          .git
        </span>
      </a>

      {/* Desktop Links */}
      <div
        className="hidden lg:flex"
        style={{ alignItems: "center", gap: "1.25rem", whiteSpace: "nowrap" }}
      >
        {links.map((l) => (
          <a
            key={l}
            href={`#${l.toLowerCase()}`}
            className="font-mono"
            style={{
              fontSize: "0.68rem",
              letterSpacing: "0.16em",
              color: DM,
              textDecoration: "none",
              textTransform: "uppercase",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => {
              ;(e.currentTarget as HTMLElement).style.color = WH
            }}
            onMouseLeave={(e) => {
              ;(e.currentTarget as HTMLElement).style.color = DM
            }}
          >
            {l}
          </a>
        ))}

        {onSwitchToCanvas && (
          <button
            onClick={onSwitchToCanvas}
            className="font-mono"
            style={{
              fontSize: "0.65rem",
              letterSpacing: "0.12em",
              color: WH,
              border: `1px solid ${RU}`,
              padding: "6px 12px",
              background: "#141414",
              cursor: "pointer",
            }}
          >
            ⊞ Canvas view
          </button>
        )}

        <button
          onClick={onOpenResume}
          className="font-mono"
          style={{
            fontSize: "0.68rem",
            letterSpacing: "0.14em",
            color: L,
            textDecoration: "none",
            border: `1px solid ${RU}`,
            padding: "6px 14px",
            background: "transparent",
            cursor: "pointer",
            transition: "border-color 0.2s, background 0.2s",
          }}
          onMouseEnter={(e) => {
            ;(e.currentTarget as HTMLElement).style.borderColor = L
            ;(e.currentTarget as HTMLElement).style.background =
              "rgba(197,248,42,0.06)"
          }}
          onMouseLeave={(e) => {
            ;(e.currentTarget as HTMLElement).style.borderColor = RU
            ;(e.currentTarget as HTMLElement).style.background = "transparent"
          }}
        >
          Resume / CV ↗
        </button>

        <a
          href="#contact"
          style={{
            fontFamily: "DM Sans, sans-serif",
            fontWeight: 700,
            fontSize: "0.8rem",
            background: L,
            color: BK,
            padding: "8px 22px",
            textDecoration: "none",
            transition: "background 0.2s, transform 0.15s",
          }}
          onMouseEnter={(e) => {
            ;(e.currentTarget as HTMLElement).style.background = "#d8ff4d"
          }}
          onMouseLeave={(e) => {
            ;(e.currentTarget as HTMLElement).style.background = L
          }}
        >
          Hire me
        </a>
      </div>

      {/* Mobile Toggle */}
      <button
        className="flex lg:hidden"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          flexDirection: "column",
          gap: 5,
          padding: 6,
        }}
      >
        <span
          style={{
            display: "block",
            width: 24,
            height: 2,
            background: WH,
            transition: "all 0.3s",
            transform: open ? "rotate(45deg) translate(5px,5px)" : "none",
          }}
        />
        <span
          style={{
            display: "block",
            width: 24,
            height: 2,
            background: WH,
            opacity: open ? 0 : 1,
          }}
        />
        <span
          style={{
            display: "block",
            width: 24,
            height: 2,
            background: WH,
            transition: "all 0.3s",
            transform: open ? "rotate(-45deg) translate(5px,-5px)" : "none",
          }}
        />
      </button>

      {/* Mobile Drawer */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: 64,
            left: 0,
            right: 0,
            background: BK,
            borderTop: `1px solid ${RU}`,
            borderBottom: `1px solid ${RU}`,
            padding: "1.5rem clamp(1.25rem, 5vw, 4rem)",
          }}
        >
          {links.map((l) => (
            <a
              key={l}
              href={`#${l.toLowerCase()}`}
              onClick={() => setOpen(false)}
              className="font-cond"
              style={{
                display: "block",
                fontSize: "1.8rem",
                fontWeight: 700,
                color: WH,
                textDecoration: "none",
                padding: "0.6rem 0",
                borderBottom: `1px solid ${RU}`,
              }}
            >
              {l}
            </a>
          ))}
          <div style={{ display: "flex", gap: "1rem", marginTop: "1.25rem" }}>
            <button
              onClick={() => {
                setOpen(false)
                onOpenResume()
              }}
              className="font-mono"
              style={{
                flex: 1,
                padding: "10px 0",
                border: `1px solid ${L}`,
                color: L,
                background: "transparent",
                fontSize: "0.75rem",
                fontWeight: 600,
              }}
            >
              Resume / CV ↗
            </button>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              style={{
                flex: 1,
                textAlign: "center",
                padding: "10px 0",
                background: L,
                color: BK,
                fontWeight: 700,
                fontSize: "0.75rem",
                textDecoration: "none",
              }}
            >
              Hire me
            </a>
          </div>
        </div>
      )}
    </nav>
  )
}

/* ══════════════════════════════════════════════════ HERO */
function Hero({ onOpenResume }: { onOpenResume: () => void }) {
  const [copied, setCopied] = useState(false)
  const [cloned, setCloned] = useState(false)

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(RESUME_DATA.personal.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCopyClone = () => {
    navigator.clipboard.writeText(
      "git clone https://github.com/notkoushik/koushik.git",
    )
    setCloned(true)
    setTimeout(() => setCloned(false), 2000)
  }

  return (
    <section className="list-hero"
      style={{
        borderBottom: `1px solid ${RU}`,
      }}
    >
      {/* Top Headline Section */}
      <div className="list-hero-heading"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          maxWidth: 1400,
          margin: "0 auto",
          width: "100%",
        }}
      >
        {/* Git Command Capsule Badge */}
        <div
          style={{
            marginBottom: "1.25rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "6px 14px",
              background: "#0c130c",
              border: "1px solid #1e331e",
              borderRadius: "9999px",
              fontSize: "0.72rem",
            }}
            className="font-mono text-[#bbccbb]"
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: L,
                display: "inline-block",
              }}
              className="animate-pulse"
            />
            <span style={{ color: L, fontWeight: 700 }}>⑂ main</span>
            <span style={{ color: "#3a4d3a" }}>•</span>
            <span style={{ color: "#d5dfd5" }}>
              $ git clone https://github.com/notkoushik/koushik.git
            </span>
            <button
              onClick={handleCopyClone}
              style={{
                background: "none",
                border: "none",
                color: cloned ? "#10b981" : "#778877",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                padding: "0 2px",
              }}
              title="Copy git clone command"
            >
              {cloned ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            </button>
          </div>
        </div>

        {/* Giant Condensed Headline with preferred fonts */}
        <div>
          <h1
            className="font-cond"
            style={{
              fontSize: "clamp(4.5rem, 13.5vw, 15rem)",
              fontWeight: 900,
              lineHeight: 0.88,
              letterSpacing: "-0.02em",
              color: WH,
            }}
          >
            KOUSHIK
            <br />
            BOTCHA
            <span
              className="font-mono font-bold"
              style={{
                color: L,
                fontSize: "clamp(2.5rem, 6.5vw, 6.5rem)",
                verticalAlign: "baseline",
                letterSpacing: "-0.03em",
              }}
            >
              .git
            </span>
          </h1>
        </div>

        {/* Subtitle Bar with Lime Accent */}
        <div
          style={{
            marginTop: "2rem",
            display: "flex",
            alignItems: "center",
            gap: "1.25rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ height: 2, width: 44, background: L, flexShrink: 0 }} />
          <span
            className="font-mono"
            style={{
              fontSize: "0.72rem",
              color: DM,
              letterSpacing: "0.18em",
              fontWeight: 600,
            }}
          >
            BACKEND SOFTWARE ENGINEER
          </span>
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: RU,
              flexShrink: 0,
            }}
          />
          <span
            className="font-mono"
            style={{
              fontSize: "0.72rem",
              color: DM,
              letterSpacing: "0.18em",
              fontWeight: 600,
            }}
          >
            AI SYSTEMS ARCHITECT
          </span>
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: RU,
              flexShrink: 0,
            }}
          />
          <span
            className="font-mono"
            style={{
              fontSize: "0.72rem",
              color: L,
              letterSpacing: "0.18em",
              fontWeight: 600,
            }}
          >
            HYDERABAD, TELANGANA
          </span>
        </div>
      </div>

      {/* Middle Grid: Bio Narrative & Editorial Photo */}
      <div className="list-hero-middle"
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          width: "100%",

          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
          gap: "2.5rem",
          alignItems: "center",
        }}
      >
        <div className="list-hero-bio">
          <p
            style={{
              fontSize: "1.05rem",
              lineHeight: 1.8,
              color: "#9e9e9e",
              maxWidth: 480,
              marginBottom: "2.5rem",
            }}
          >
            {RESUME_DATA.personal.summary}
          </p>

          {/* Action CTAs */}
          <div
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <a
              href="#work"
              style={{
                fontWeight: 700,
                fontSize: "0.85rem",
                textDecoration: "none",
                background: L,
                color: BK,
                padding: "12px 28px",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLElement).style.background = "#d8ff4d"
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLElement).style.background = L
              }}
            >
              View work →
            </a>

            <button
              onClick={onOpenResume}
              style={{
                fontWeight: 600,
                fontSize: "0.85rem",
                border: `1px solid ${RU}`,
                color: WH,
                padding: "12px 24px",
                background: "transparent",
                cursor: "pointer",
                transition: "border-color 0.2s, background 0.2s",
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLElement).style.borderColor = L
                ;(e.currentTarget as HTMLElement).style.background =
                  "rgba(197,248,42,0.06)"
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLElement).style.borderColor = RU
                ;(e.currentTarget as HTMLElement).style.background =
                  "transparent"
              }}
            >
              Curriculum Vitae ↗
            </button>

            <a
              href="#contact"
              style={{
                fontWeight: 600,
                fontSize: "0.85rem",
                textDecoration: "none",
                border: `1px solid ${RU}`,
                color: DM,
                padding: "12px 24px",
                transition: "border-color 0.2s, color 0.2s",
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLElement).style.borderColor = "#555"
                ;(e.currentTarget as HTMLElement).style.color = WH
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLElement).style.borderColor = RU
                ;(e.currentTarget as HTMLElement).style.color = DM
              }}
            >
              Get in touch
            </a>
          </div>

          {/* Contact Fast-Pills */}
          <div
            style={{
              marginTop: "2rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
              alignItems: "center",
            }}
          >
            <button
              onClick={handleCopyEmail}
              className="font-mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.65rem",
                background: "#141414",
                border: `1px solid ${RU}`,
                color: WH,
                padding: "6px 12px",
                cursor: "pointer",
              }}
              title="Click to copy email"
            >
              <MailIcon size={13} style={{ color: L }} />
              <span>{RESUME_DATA.personal.email}</span>
              {copied ? (
                <CheckIcon size={12} style={{ color: "#10b981" }} />
              ) : (
                <CopyIcon size={12} style={{ color: DM }} />
              )}
            </button>

            <a
              href={`tel:${RESUME_DATA.personal.phone}`}
              className="font-mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.65rem",
                background: "#141414",
                border: `1px solid ${RU}`,
                color: DM,
                padding: "6px 12px",
                textDecoration: "none",
              }}
            >
              <PhoneIcon size={13} style={{ color: L }} />
              <span>{RESUME_DATA.personal.phone}</span>
            </a>

            <a
              href={RESUME_DATA.personal.github}
              target="_blank"
              rel="noreferrer"
              className="font-mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.65rem",
                background: "#141414",
                border: `1px solid ${RU}`,
                color: DM,
                padding: "6px 12px",
                textDecoration: "none",
              }}
            >
              <GithubIcon size={13} />
              <span>notkoushik</span>
            </a>

            <a
              href={RESUME_DATA.personal.linkedin}
              target="_blank"
              rel="noreferrer"
              className="font-mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.65rem",
                background: "#141414",
                border: `1px solid ${RU}`,
                color: DM,
                padding: "6px 12px",
                textDecoration: "none",
              }}
            >
              <LinkedinIcon size={13} />
              <span>koushik-botcha</span>
            </a>
          </div>
        </div>

        {/* Clean Studio Portrait with Lime Frame Accents */}
        <div
          className="list-portrait mx-auto sm:mx-0"
          style={{
            position: "relative",
            alignSelf: "center",
            justifySelf: "end",
            width: "clamp(260px, 34vw, 440px)",
            maxWidth: "100%",
          }}
        >
          <StudioPortrait src={portraitImg} alt="Koushik Botcha" showStatusBar />
        </div>
      </div>

      {/* Stats Bar */}
      <div
        style={{
          borderTop: `1px solid ${RU}`,
          maxWidth: 1400,
          margin: "0 auto",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          }}
        >
          {RESUME_DATA.stats.map((s, i, arr) => (
            <div
              key={s.label}
              style={{
                padding: "1.4rem clamp(1.25rem, 5vw, 4rem)",
                borderRight: i < arr.length - 1 ? `1px solid ${RU}` : "none",
              }}
            >
              <div
                className="font-cond"
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 900,
                  color: WH,
                  lineHeight: 1,
                }}
              >
                {s.value}
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: "0.62rem",
                  color: DM,
                  letterSpacing: "0.14em",
                  marginTop: 6,
                  fontWeight: 500,
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Marquee Ticker with Lime Dots */}
      <div
        style={{
          borderTop: `1px solid ${RU}`,
          padding: "1rem 0",
          overflow: "hidden",
          background: "#0e0e0e",
        }}
      >
        <div className="marquee" style={{ gap: "3rem" }}>
          {[...RESUME_DATA.ticker, ...RESUME_DATA.ticker].map((t, i) => (
            <span
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "3rem",
                flexShrink: 0,
              }}
            >
              <span
                className="font-mono"
                style={{
                  fontSize: "0.68rem",
                  color: "#555",
                  letterSpacing: "0.2em",
                  fontWeight: 600,
                }}
              >
                {t.toUpperCase()}
              </span>
              <span
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: "50%",
                  background: L,
                  flexShrink: 0,
                }}
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════ WORK */
function ProjectRow({
  p,
  onSelect,
}: {
  p: Project
  onSelect: (p: Project) => void
}) {
  const [hov, setHov] = useState(false)

  return (
    <article
      className="list-project-row"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        borderBottom: `1px solid ${hov ? L : RU}`,
        background: hov ? L : "transparent",
        transition: "background 0.25s, border-color 0.25s",
        cursor: "pointer",
        display: "grid",
        alignItems: "start",
        maxWidth: 1400,
        margin: "0 auto",
        width: "100%",
      }}
    >
      {/* Number */}
      <div
        className="font-cond"
        style={{
          fontSize: "1.2rem",
          fontWeight: 800,
          color: hov ? BK : L,
          letterSpacing: "0.08em",
          paddingTop: "0.4rem",
          transition: "color 0.25s",
        }}
      >
        {p.num}
      </div>

      {/* Info */}
      <div>
        <h3
          className="font-cond"
          style={{
            fontSize: "clamp(2.4rem, 5vw, 4.8rem)",
            fontWeight: 900,
            lineHeight: 1.0,
            letterSpacing: "-0.02em",
            color: hov ? BK : WH,
            transition: "color 0.25s",
            marginBottom: "0.4rem",
          }}
        >
          {p.title}
        </h3>

        <div
          className="font-mono"
          style={{
            fontSize: "0.68rem",
            color: hov ? "rgba(0,0,0,0.65)" : DM,
            letterSpacing: "0.14em",
            marginBottom: "0.9rem",
            fontWeight: 600,
            transition: "color 0.25s",
          }}
        >
          {p.subtitle.toUpperCase()}
        </div>

        <p
          style={{
            fontSize: "0.92rem",
            lineHeight: 1.75,
            color: hov ? "rgba(0,0,0,0.75)" : "#777",
            maxWidth: 640,
            transition: "color 0.25s",
          }}
        >
          {p.summary}
        </p>

        {/* Bullets preview */}
        <ul
          style={{ marginTop: "0.8rem", paddingLeft: "1.1rem", maxWidth: 640 }}
        >
          {p.bullets.slice(0, 2).map((b, bi) => (
            <li
              key={bi}
              style={{
                fontSize: "0.82rem",
                lineHeight: 1.6,
                color: hov ? "rgba(0,0,0,0.85)" : "#888",
                marginBottom: 4,
              }}
            >
              {b}
            </li>
          ))}
        </ul>

        {/* Stack Tags */}
        <div
          style={{
            marginTop: "1.25rem",
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          {p.stack.map((tag) => (
            <span
              key={tag}
              className="font-mono"
              style={{
                fontSize: "0.62rem",
                letterSpacing: "0.08em",
                padding: "4px 10px",
                border: `1px solid ${hov ? "rgba(0,0,0,0.3)" : "#2a2a2a"}`,
                color: hov ? BK : "#999",
                background: hov ? "rgba(0,0,0,0.05)" : "#141414",
                transition: "all 0.25s",
              }}
            >
              {tag}
            </span>
          ))}

          {p.id === "noesis" && (
            <span
              className="font-mono text-[10px] px-2.5 py-1 rounded-xs inline-flex items-center gap-1.5"
              style={{
                color: hov ? BK : L,
                borderColor: hov ? "rgba(0,0,0,0.4)" : "#2e4a2e",
                background: hov ? "rgba(0,0,0,0.08)" : "#122012",
                borderWidth: 1,
                borderStyle: "solid",
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: hov ? BK : L,
                  display: "inline-block",
                }}
                className="animate-pulse"
              />
              <span>INTERACTIVE BFS/DFS GRAPH</span>
            </span>
          )}
        </div>
      </div>

      {/* Year & Action */}
      <div
        style={{
          textAlign: "right",
          display: "flex",
          gap: "1.5rem",
        }}
      >
        <span
          className="font-mono"
          style={{
            fontSize: "0.68rem",
            color: hov ? BK : DM,
            letterSpacing: "0.14em",
            fontWeight: 600,
            transition: "color 0.25s",
          }}
        >
          {p.year}
        </span>

        <button
          type="button"
          className="list-project-action"
          onClick={() => onSelect(p)}
          aria-label={`Inspect ${p.title} architecture`}
          style={{
            fontFamily: "DM Sans, sans-serif",
            fontWeight: 700,
            fontSize: "0.85rem",
            color: hov ? BK : L,
            transition: "color 0.25s",
          }}
        >
          {p.id === "noesis" ? "⚡ Launch Graph Spec →" : "Inspect Spec →"}
        </button>
      </div>
    </article>
  )
}

function Work({ onSelectProject }: { onSelectProject: (p: Project) => void }) {
  return (
    <section id="work" style={{ borderBottom: `1px solid ${RU}` }}>
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "clamp(3rem, 6vh, 5rem) clamp(1.25rem, 5vw, 4rem) 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <Label n="01" text="SELECTED WORK & ARCHITECTURE" />
          <h2
            className="font-cond"
            style={{
              fontSize: "clamp(2.8rem, 6vw, 5.5rem)",
              fontWeight: 900,
              color: WH,
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}
          >
            Engineered systems.
          </h2>
        </div>
        <span
          className="font-mono"
          style={{ fontSize: "0.65rem", color: DM, letterSpacing: "0.14em" }}
        >
          {RESUME_DATA.projects.length} PROJECTS
        </span>
      </div>

      <div className="list-projects" style={{ "--count": RESUME_DATA.projects.length } as React.CSSProperties}>
        {RESUME_DATA.projects.map((p, index) => (
          <React.Fragment key={p.id}>
            <figure className="list-project-preview" aria-label={`${p.title} preview`}>
              <div className="list-project-media">
                <ProjectFacecard projectId={p.id} showSample={false} />
              </div>
              <figcaption className="font-mono"><span>{p.num} / {String(RESUME_DATA.projects.length).padStart(2, "0")}</span>{p.title}</figcaption>
            </figure>
            <div className="list-project-entry" style={{ "--row": index + 1 } as React.CSSProperties}>
              <ProjectRow p={p} onSelect={onSelectProject} />
            </div>
          </React.Fragment>
        ))}
      </div>
    </section>
  )
}

function ListShowcase({ onOpenResume, onSelectProject }: {
  onOpenResume: () => void
  onSelectProject: (project: Project) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
    const scene = root.current!
    const hero = scene.querySelector<HTMLElement>(".list-intro > section")!
    const work = scene.querySelector<HTMLElement>("#work")!
    const entries = Array.from(scene.querySelectorAll<HTMLElement>(".list-project-entry"))
    const previews = Array.from(scene.querySelectorAll<HTMLElement>(".list-project-preview"))
    const wide = matchMedia("(min-width: 960px) and (prefers-reduced-motion: no-preference)")
    const motion = matchMedia("(prefers-reduced-motion: no-preference)")
    let frame = 0
    const clamp = (value: number) => Math.max(0, Math.min(1, value))

    function update() {
      frame = 0
      if (!motion.matches) return
      const height = window.innerHeight
      const bounds = work.getBoundingClientRect()
      if (bounds.bottom < 0) return
      const cover = clamp((height - bounds.top) / height)
      hero.style.setProperty("--cover", String(cover))
      if (!wide.matches) return
      // Read positions together, then reveal each incoming preview across a short scroll distance.
      const tops = entries.map(entry => entry.getBoundingClientRect().top)
      previews.forEach((preview, index) => {
        const reveal = index === 0 ? 1 : clamp((height * 0.59 - tops[index]) / (height * 0.20))
        preview.style.setProperty("--hidden-edge", `${(1 - reveal) * 100}%`)
      })
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(() => {
      scene.style.setProperty("--hero-height", `${hero.offsetHeight}px`)
      schedule()
    })
    resize.observe(hero)
    resize.observe(work)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    wide.addEventListener("change", schedule)
    motion.addEventListener("change", schedule)
    update()
    return () => {
      resize.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      wide.removeEventListener("change", schedule)
      motion.removeEventListener("change", schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div className="list-showcase" ref={root}>
      <div className="list-intro"><Hero onOpenResume={onOpenResume} /></div>
      <Work onSelectProject={onSelectProject} />
    </div>
  )
}

/* ══════════════════════════════════════════════════ EXPERIENCE */
function Experience() {
  return (
    <section id="experience" style={{ borderBottom: `1px solid ${RU}` }}>
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "clamp(3rem, 8vh, 7rem) clamp(1.25rem, 5vw, 4rem)",
        }}
      >
        <Label n="02" text="PROFESSIONAL EXPERIENCE" />

        <h2
          className="font-cond"
          style={{
            fontSize: "clamp(2.5rem, 5vw, 5rem)",
            fontWeight: 900,
            color: WH,
            letterSpacing: "-0.02em",
            lineHeight: 1,
            marginBottom: "3rem",
          }}
        >
          Production track record.
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {RESUME_DATA.experience.map((exp, idx) => (
            <div
              key={idx}
              className="edge-spotlight"
              onMouseMove={trackEdge}
              style={{
                background: BG_CARD,
                border: `1px solid ${RU}`,
                padding: "clamp(1.5rem, 3vw, 2.5rem)",
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
                gap: "2rem",
              }}
            >
              {/* Left Details */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    marginBottom: "0.5rem",
                  }}
                >
                  <span
                    className="font-mono"
                    style={{
                      fontSize: "0.65rem",
                      color: L,
                      letterSpacing: "0.12em",
                      fontWeight: 600,
                    }}
                  >
                    {exp.period}
                  </span>
                  {exp.isCurrent && (
                    <span
                      className="font-mono"
                      style={{
                        fontSize: "0.55rem",
                        background: "rgba(197,248,42,0.1)",
                        color: L,
                        border: `1px solid ${L}`,
                        padding: "2px 8px",
                        letterSpacing: "0.1em",
                      }}
                    >
                      CURRENT
                    </span>
                  )}
                </div>

                <div
                  className="font-cond"
                  style={{
                    fontSize: "2rem",
                    fontWeight: 800,
                    color: WH,
                    lineHeight: 1.1,
                  }}
                >
                  {exp.company}
                </div>

                <div
                  style={{
                    fontSize: "1rem",
                    color: DM,
                    fontWeight: 500,
                    marginTop: "0.4rem",
                  }}
                >
                  {exp.role}
                </div>

                <div
                  className="font-mono"
                  style={{
                    fontSize: "0.65rem",
                    color: "#666",
                    marginTop: "0.75rem",
                  }}
                >
                  📍 {exp.location}
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    marginTop: "1.25rem",
                  }}
                >
                  {exp.skills.map((s) => (
                    <span
                      key={s}
                      className="font-mono"
                      style={{
                        fontSize: "0.6rem",
                        color: DM,
                        background: "#1c1c1c",
                        border: `1px solid ${RU}`,
                        padding: "4px 8px",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Bullets */}
              <div>
                <ul
                  style={{
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.85rem",
                  }}
                >
                  {exp.bullets.map((b, bi) => (
                    <li
                      key={bi}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "0.75rem",
                        fontSize: "0.88rem",
                        lineHeight: 1.7,
                        color: "#bbb",
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          background: L,
                          marginTop: 8,
                          flexShrink: 0,
                        }}
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════ ABOUT */
function About({ onOpenResume }: { onOpenResume: () => void }) {
  return (
    <section id="about" style={{ borderBottom: `1px solid ${RU}` }}>
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "clamp(3rem, 8vh, 7rem) clamp(1.25rem, 5vw, 4rem)",
        }}
      >
        <Label n="03" text="ABOUT & FOUNDATION" />

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
            gap: "4rem",
            alignItems: "start",
          }}
        >
          {/* Photo Column */}
          <div style={{ position: "relative" }}>
            <div
              style={{
                position: "relative",
                display: "inline-block",
                width: "100%",
                maxWidth: 420,
              }}
            >
              <img
                src={portraitImg}
                alt="Koushik Botcha"
                style={{
                  width: "100%",
                  display: "block",
                  filter: "grayscale(100%) contrast(115%)",
                  border: `1px solid ${RU}`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: L,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: "30%",
                  height: 4,
                  background: L,
                  opacity: 0.5,
                }}
              />

              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  background: BK,
                  padding: "1rem 1.25rem",
                  borderTop: `2px solid ${L}`,
                }}
              >
                <div
                  className="font-cond"
                  style={{
                    fontWeight: 900,
                    fontSize: "1.4rem",
                    color: WH,
                    lineHeight: 1,
                  }}
                >
                  KOUSHIK BOTCHA
                </div>
                <div
                  className="font-mono"
                  style={{
                    fontSize: "0.6rem",
                    color: DM,
                    letterSpacing: "0.14em",
                    marginTop: 4,
                  }}
                >
                  HYDERABAD, TELANGANA • REMOTE & ONSITE
                </div>
              </div>
            </div>
          </div>

          {/* Text Column */}
          <div>
            <h2
              className="font-cond"
              style={{
                fontSize: "clamp(2rem, 4vw, 3.5rem)",
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                color: WH,
                marginBottom: "1.75rem",
              }}
            >
              Building scalable
              <br />
              backends and
              <br />
              <span style={{ color: L }}>AI reasoning systems.</span>
            </h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                fontSize: "0.95rem",
                lineHeight: 1.8,
                color: "#888",
                marginBottom: "2.5rem",
              }}
            >
              <p>
                Backend Software Engineer specializing in scalable API
                architecture, relational database design, and AI systems
                integration. I focus on designing layered, repository-pattern
                backends with Node.js, Express.js, and PostgreSQL.
              </p>
              <p>
                In my recent work, I've architected retrieval-augmented
                generation (RAG) pipelines enhanced by knowledge-graph context
                engineering, multi-tenant platforms with granular RBAC, and
                real-time WebSocket dispatch systems.
              </p>
            </div>

            {/* Academic Credentials */}
            <div
              style={{
                borderTop: `1px solid ${RU}`,
                paddingTop: "1.5rem",
                marginBottom: "2rem",
              }}
            >
              <div
                className="font-mono"
                style={{
                  fontSize: "0.62rem",
                  color: L,
                  letterSpacing: "0.16em",
                  marginBottom: "1rem",
                  textTransform: "uppercase",
                }}
              >
                Education & Scholarship
              </div>
              {RESUME_DATA.education.map((edu, i) => (
                <div
                  key={i}
                  style={{
                    padding: "0.75rem 0",
                    borderBottom: `1px solid ${RU}`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        color: WH,
                      }}
                    >
                      {edu.institution}
                    </div>
                    <span
                      className="font-mono"
                      style={{ fontSize: "0.65rem", color: L }}
                    >
                      {edu.score}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: DM, marginTop: 2 }}>
                    {edu.degree}
                  </div>
                  <div
                    className="font-mono"
                    style={{ fontSize: "0.6rem", color: "#555", marginTop: 3 }}
                  >
                    {edu.period} • {edu.location}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Links */}
            <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
              <button
                onClick={onOpenResume}
                className="font-mono"
                style={{
                  fontSize: "0.65rem",
                  letterSpacing: "0.14em",
                  color: L,
                  textDecoration: "none",
                  borderBottom: `1px solid ${L}`,
                  paddingBottom: 4,
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                Curriculum Vitae ↗
              </button>

              <a
                href={RESUME_DATA.personal.github}
                target="_blank"
                rel="noreferrer"
                className="font-mono"
                style={{
                  fontSize: "0.65rem",
                  letterSpacing: "0.14em",
                  color: DM,
                  textDecoration: "none",
                  borderBottom: `1px solid #333`,
                  paddingBottom: 4,
                  transition: "color 0.2s",
                }}
                onMouseEnter={(e) => {
                  ;(e.currentTarget as HTMLElement).style.color = WH
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLElement).style.color = DM
                }}
              >
                GitHub ↗
              </a>

              <a
                href={RESUME_DATA.personal.linkedin}
                target="_blank"
                rel="noreferrer"
                className="font-mono"
                style={{
                  fontSize: "0.65rem",
                  letterSpacing: "0.14em",
                  color: DM,
                  textDecoration: "none",
                  borderBottom: `1px solid #333`,
                  paddingBottom: 4,
                  transition: "color 0.2s",
                }}
                onMouseEnter={(e) => {
                  ;(e.currentTarget as HTMLElement).style.color = WH
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLElement).style.color = DM
                }}
              >
                LinkedIn ↗
              </a>
            </div>

            {/* Quote Banner */}
            <div
              style={{
                marginTop: "2.5rem",
                borderLeft: `3px solid ${L}`,
                paddingLeft: "1.25rem",
              }}
            >
              <blockquote
                style={{
                  fontStyle: "italic",
                  fontSize: "0.95rem",
                  lineHeight: 1.7,
                  color: "#999",
                  marginBottom: "0.5rem",
                }}
              >
                "Clean architecture separates the core business domain from
                external volatility — making systems truly testable,
                maintainable, and swap-ready."
              </blockquote>
              <div
                className="font-mono"
                style={{
                  fontSize: "0.6rem",
                  letterSpacing: "0.14em",
                  color: DM,
                }}
              >
                ENGINEERING CORE PHILOSOPHY
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════ SKILLS */
function Skills() {
  const [search, setSearch] = useState("")
  const [activeCat, setActiveCat] = useState("All")

  const categories = ["All", ...RESUME_DATA.skills.map((s) => s.category)]

  const filteredGroups = RESUME_DATA.skills
    .filter((g) => activeCat === "All" || g.category === activeCat)
    .map((g) => {
      if (!search.trim()) return g
      return {
        ...g,
        items: g.items.filter((item) =>
          item.toLowerCase().includes(search.toLowerCase()),
        ),
      }
    })
    .filter((g) => g.items.length > 0)

  return (
    <section id="skills" style={{ borderBottom: `1px solid ${RU}` }}>
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "clamp(3rem, 8vh, 7rem) clamp(1.25rem, 5vw, 4rem)",
        }}
      >
        <Label n="04" text="SKILLS & ARCHITECTURAL DISCIPLINES" />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          <div>
            <h2
              className="font-cond"
              style={{
                fontSize: "clamp(2.5rem, 6vw, 5rem)",
                fontWeight: 900,
                color: WH,
                letterSpacing: "-0.02em",
                lineHeight: 1,
              }}
            >
              The stack.
            </h2>
          </div>

          {/* Search box */}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skill (e.g. PostgreSQL, RAG)..."
            className="font-mono"
            style={{
              background: "#121212",
              border: `1px solid ${RU}`,
              color: WH,
              padding: "8px 16px",
              fontSize: "0.75rem",
              width: "clamp(200px, 25vw, 300px)",
              outline: "none",
            }}
          />
        </div>

        {/* Category Filters */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            flexWrap: "wrap",
            marginBottom: "2rem",
          }}
        >
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              className="font-mono"
              style={{
                fontSize: "0.62rem",
                letterSpacing: "0.12em",
                padding: "5px 12px",
                background: activeCat === c ? L : "#141414",
                color: activeCat === c ? BK : DM,
                border: `1px solid ${activeCat === c ? L : RU}`,
                cursor: "pointer",
                transition: "all 0.2s",
                fontWeight: 600,
              }}
            >
              {c.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Skills Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(100%, 340px), 1fr))",
            gap: 1,
            background: RU,
            border: `1px solid ${RU}`,
          }}
        >
          {filteredGroups.map((group) => (
            <div
              key={group.category}
              style={{ background: BK, padding: "2rem" }}
            >
              <div
                className="font-mono"
                style={{
                  fontSize: "0.65rem",
                  color: L,
                  letterSpacing: "0.2em",
                  marginBottom: "0.75rem",
                  fontWeight: 700,
                }}
              >
                {group.category.toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: "0.78rem",
                  color: "#666",
                  marginBottom: "1.25rem",
                }}
              >
                {group.description}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                {group.items.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.35rem 0",
                    }}
                  >
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        background: L,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: "0.88rem",
                        color: WH,
                        fontWeight: 500,
                      }}
                    >
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════ HONORS */
function Honors() {
  return (
    <section id="honors" style={{ borderBottom: `1px solid ${RU}` }}>
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "clamp(3rem, 8vh, 7rem) clamp(1.25rem, 5vw, 4rem)",
        }}
      >
        <Label n="05" text="HONORS & AWARDS" />

        <h2
          className="font-cond"
          style={{
            fontSize: "clamp(2.5rem, 6vw, 5rem)",
            fontWeight: 900,
            color: WH,
            letterSpacing: "-0.02em",
            lineHeight: 1,
            marginBottom: "3rem",
          }}
        >
          Competitive achievements.
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
            gap: "1.5rem",
          }}
        >
          {RESUME_DATA.achievements.map((item, idx) => (
            <div
              key={idx}
              className="edge-spotlight"
              onMouseMove={trackEdge}
              style={{
                background: BG_CARD,
                border: `1px solid ${RU}`,
                padding: "2rem",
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
                    alignItems: "center",
                    marginBottom: "1rem",
                    borderBottom: `1px solid ${RU}`,
                    paddingBottom: "0.75rem",
                  }}
                >
                  <span
                    className="font-mono"
                    style={{ fontSize: "0.65rem", color: L, fontWeight: 700 }}
                  >
                    {item.rank.toUpperCase()}
                  </span>
                  <span
                    className="font-mono"
                    style={{ fontSize: "0.65rem", color: DM }}
                  >
                    {item.year}
                  </span>
                </div>

                <div
                  className="font-cond"
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: 800,
                    color: WH,
                    marginBottom: "0.4rem",
                  }}
                >
                  {item.title}
                </div>

                <div
                  className="font-mono"
                  style={{
                    fontSize: "0.68rem",
                    color: DM,
                    marginBottom: "1rem",
                  }}
                >
                  {item.organizer}
                </div>

                <p
                  style={{
                    fontSize: "0.88rem",
                    lineHeight: 1.7,
                    color: "#a0a0a0",
                  }}
                >
                  {item.description}
                </p>
              </div>

              <div
                style={{
                  marginTop: "1.5rem",
                  paddingTop: "1rem",
                  borderTop: `1px solid ${RU}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  className="font-mono"
                  style={{
                    fontSize: "0.6rem",
                    color: DM,
                    letterSpacing: "0.12em",
                  }}
                >
                  OFFICIAL METRIC
                </span>
                <span
                  className="font-mono"
                  style={{ fontSize: "0.65rem", color: L, fontWeight: 700 }}
                >
                  {item.metric}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════ CONTACT */
function Contact() {
  const [copied, setCopied] = useState(false)
  const [senderName, setSenderName] = useState("")
  const [senderTopic, setSenderTopic] = useState("Full-Time Backend Role")
  const [senderMsg, setSenderMsg] = useState("")

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(RESUME_DATA.personal.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSendDispatch = (e: React.FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent(
      `[Inquiry: ${senderTopic}] from ${senderName || "Recruiter"}`,
    )
    const body = encodeURIComponent(
      `Hello Koushik,\n\n${senderMsg || "I reviewed your portfolio and would like to connect."}\n\nBest regards,\n${senderName || "Colleague"}`,
    )
    window.location.href = `mailto:${RESUME_DATA.personal.email}?subject=${subject}&body=${body}`
  }

  return (
    <section id="contact">
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          padding: "clamp(3rem, 8vh, 7rem) clamp(1.25rem, 5vw, 4rem)",
        }}
      >
        <Label n="06" text="CONTACT & INQUIRIES" />

        {/* Giant Email Headline with Lime Hover */}
        <div style={{ marginBottom: "3.5rem" }}>
          <a
            href={`mailto:${RESUME_DATA.personal.email}`}
            className="list-contact-title font-cond"
            style={{
              display: "block",
              fontSize: "clamp(2.4rem, 6.5vw, 6.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.02em",
              lineHeight: 1.0,
              color: WH,
              textDecoration: "none",
              transition: "color 0.2s",
              wordBreak: "break-all",
            }}
            onMouseEnter={(e) => {
              ;(e.currentTarget as HTMLElement).style.color = L
            }}
            onMouseLeave={(e) => {
              ;(e.currentTarget as HTMLElement).style.color = WH
            }}
          >
            {RESUME_DATA.personal.email}
          </a>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
            gap: "3.5rem",
            borderTop: `1px solid ${RU}`,
            paddingTop: "3rem",
          }}
        >
          {/* Left: Message Dispatch Form */}
          <div>
            <div
              className="font-mono"
              style={{
                fontSize: "0.68rem",
                color: L,
                letterSpacing: "0.14em",
                marginBottom: "1.25rem",
                fontWeight: 600,
              }}
            >
              TRANSMIT A DIRECT INQUIRY
            </div>

            <form
              onSubmit={handleSendDispatch}
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Your Name or Company..."
                className="font-mono"
                style={{
                  background: "#121212",
                  border: `1px solid ${RU}`,
                  color: WH,
                  padding: "12px 16px",
                  fontSize: "0.8rem",
                  outline: "none",
                }}
              />

              <select
                value={senderTopic}
                onChange={(e) => setSenderTopic(e.target.value)}
                className="font-mono"
                style={{
                  background: "#121212",
                  border: `1px solid ${RU}`,
                  color: WH,
                  padding: "12px 16px",
                  fontSize: "0.8rem",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="Full-Time Backend Role">
                  Full-Time Backend Role
                </option>
                <option value="AI / RAG Systems Project">
                  AI / RAG Systems Architecture
                </option>
                <option value="Technical Consulting">
                  Technical Consulting
                </option>
                <option value="General Conversation">
                  General Conversation
                </option>
              </select>

              <textarea
                rows={4}
                value={senderMsg}
                onChange={(e) => setSenderMsg(e.target.value)}
                placeholder="Message context or opportunity details..."
                style={{
                  background: "#121212",
                  border: `1px solid ${RU}`,
                  color: WH,
                  padding: "12px 16px",
                  fontSize: "0.85rem",
                  outline: "none",
                  resize: "none",
                  fontFamily: "DM Sans, sans-serif",
                }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 4,
                }}
              >
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="font-mono"
                  style={{
                    fontSize: "0.65rem",
                    background: "transparent",
                    border: `1px solid ${RU}`,
                    color: DM,
                    padding: "8px 14px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {copied ? (
                    <CheckIcon size={12} style={{ color: "#10b981" }} />
                  ) : (
                    <CopyIcon size={12} />
                  )}
                  <span>{copied ? "Copied" : "Copy Email"}</span>
                </button>

                <button
                  type="submit"
                  style={{
                    background: L,
                    color: BK,
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    padding: "10px 24px",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Send Email →
                </button>
              </div>
            </form>
          </div>

          {/* Right: Verified Channels */}
          <div>
            <div
              className="font-mono"
              style={{
                fontSize: "0.68rem",
                color: L,
                letterSpacing: "0.14em",
                marginBottom: "1.25rem",
                fontWeight: 600,
              }}
            >
              VERIFIED CHANNELS
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              {[
                {
                  label: "Mobile / Phone",
                  val: RESUME_DATA.personal.phone,
                  href: `tel:${RESUME_DATA.personal.phone}`,
                },
                {
                  label: "GitHub",
                  val: RESUME_DATA.personal.githubHandle,
                  href: RESUME_DATA.personal.github,
                },
                {
                  label: "LinkedIn",
                  val: RESUME_DATA.personal.linkedinHandle,
                  href: RESUME_DATA.personal.linkedin,
                },
                {
                  label: "Primary Location",
                  val: RESUME_DATA.personal.location,
                  href: "#",
                },
              ].map((c, i, arr) => (
                <a
                  key={c.label}
                  href={c.href}
                  target={c.href.startsWith("http") ? "_blank" : undefined}
                  rel={c.href.startsWith("http") ? "noreferrer" : undefined}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "1.25rem 0",
                    borderBottom:
                      i === arr.length - 1 ? "none" : `1px solid ${RU}`,
                    textDecoration: "none",
                    transition: "all 0.2s",
                  }}
                >
                  <div>
                    <div
                      className="font-mono"
                      style={{
                        fontSize: "0.6rem",
                        color: DM,
                        letterSpacing: "0.14em",
                        marginBottom: 4,
                      }}
                    >
                      {c.label.toUpperCase()}
                    </div>
                    <div
                      style={{
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        color: WH,
                      }}
                    >
                      {c.val}
                    </div>
                  </div>
                  <span style={{ color: L, fontSize: "1.2rem" }}>→</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            borderTop: `1px solid ${RU}`,
            marginTop: "4rem",
            paddingTop: "1.75rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1.25rem",
              flexWrap: "wrap",
            }}
          >
            <span
              className="font-mono"
              style={{
                fontSize: "0.65rem",
                color: "#777",
                letterSpacing: "0.12em",
              }}
            >
              © 2026{" "}
              <span style={{ color: L, fontWeight: 700 }}>koushik.git</span> •
              BACKEND SOFTWARE ENGINEER
            </span>
          </div>
          <span
            className="font-mono"
            style={{
              fontSize: "0.62rem",
              color: "#555",
              letterSpacing: "0.12em",
            }}
          >
            KOUSHIK BOTCHA.git • SYSTEM ARCHITECT
          </span>
        </div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════ APP */
export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 1024 : false,
  )
  const [viewMode, setViewMode] = useState<"canvas" | "list" | "drive">("canvas")

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 1024)
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])

  return (
    <div
      style={{
        background: BK,
        color: WH,
        minHeight: "100vh",
        overflowX: viewMode === "list" ? "clip" : "hidden",
      }}
    >
      {viewMode === "drive" ? (
        <Suspense
          fallback={
            <div
              className="font-mono"
              style={{
                position: "fixed",
                inset: 0,
                background: "#0f1012",
                color: L,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.85rem",
                letterSpacing: "0.1em",
              }}
            >
              LOADING 3D GARAGE...
            </div>
          }
        >
          <DriveMode
            onExitToCanvas={() => setViewMode("canvas")}
            onOpenResume={() => setResumeOpen(true)}
            onSelectProject={(p) => setSelectedProject(p)}
          />
        </Suspense>
      ) : viewMode === "canvas" ? (
        isCompact ? (
          <MobileCanvasView
            onOpenResume={() => setResumeOpen(true)}
            onSelectProject={(p) => setSelectedProject(p)}
            onEnterDrive={() => setViewMode("drive")}
            onSwitchToList={() => setViewMode("list")}
          />
        ) : (
          <CanvasPortfolio
            onOpenResume={() => setResumeOpen(true)}
            onSelectProject={(p) => setSelectedProject(p)}
            onSwitchToList={() => setViewMode("list")}
            onEnterDrive={() => setViewMode("drive")}
          />
        )
      ) : (
        <>
          <Nav
            onOpenResume={() => setResumeOpen(true)}
            onSwitchToCanvas={() => setViewMode("canvas")}
          />
          <main className="list-view" style={{ paddingTop: 64 }}>
            <ListShowcase onOpenResume={() => setResumeOpen(true)} onSelectProject={setSelectedProject} />
            <Experience />
            <About onOpenResume={() => setResumeOpen(true)} />
            <Skills />
            <Honors />
            <Contact />
            {!selectedProject && !resumeOpen && <LiquidCursor />}
          </main>
        </>
      )}

      {/* Resume-Trained Portfolio Assistant */}
      {viewMode !== "drive" && (
        <PortfolioChatbot
          onSelectProject={(p) => setSelectedProject(p)}
          onOpenResume={() => setResumeOpen(true)}
          onEnterDrive={() => setViewMode("drive")}
          isCanvasDesktop={viewMode === "canvas" && !isCompact}
        />
      )}

      {/* Official Curriculum Vitae Modal */}
      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />

      {/* Architecture Spec Modal */}
      <ArchitectureModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  )
}
