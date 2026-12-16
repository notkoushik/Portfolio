import React, { useState, useRef, useEffect } from "react"
import { RESUME_DATA, Project } from "../data/resumeData"
import { ArrowUpRight } from "./Icons"

const L = "#c5f82a"
const BOARD = "#0f1012"
const UI = "#17181b"
const WH = "#f4f4f6"
const DM = "#9a9ca4"
const BORDER = "rgba(255, 255, 255, 0.1)"

interface ChatMessage {
  id: string
  role: "bot" | "user"
  text: string
  project?: Project
  showResume?: boolean
  showEmail?: boolean
  showDrive?: boolean
}

const QUICK_PROMPTS = [
  "Tell me about Noesis",
  "What's your tech stack?",
  "Experience at TechOptima",
  "Are you open to work?",
]

function detectActions(text: string): {
  project?: Project
  showResume?: boolean
  showEmail?: boolean
  showDrive?: boolean
} {
  const q = text.toLowerCase()
  const project = RESUME_DATA.projects.find(
    (p) =>
      q.includes(p.id.toLowerCase()) ||
      q.includes(p.title.toLowerCase()) ||
      (p.id === "noesis" && (q.includes("rag") || q.includes("knowledge graph"))) ||
      (p.id === "onehrms" && (q.includes("hrms") || q.includes("biometric") || q.includes("zkteco"))) ||
      (p.id === "medtek" && (q.includes("telemedicine") || q.includes("triage") || q.includes("haversine"))),
  )
  const showResume = q.includes("resume") || q.includes("cv") || q.includes("experience") || q.includes("techoptima")
  const showEmail = q.includes("email") || q.includes("hire") || q.includes("contact") || q.includes("available")
  const showDrive = q.includes("drive mode") || q.includes("mustang") || q.includes("ferrari") || q.includes("3d car")
  return { project, showResume, showEmail, showDrive }
}

function buildSmartLocalReply(query: string): Omit<ChatMessage, "id" | "role"> {
  const q = query.toLowerCase().trim()

  // Identity / Model Probing Guard
  if (
    q.includes("what model") ||
    q.includes("which model") ||
    q.includes("what are you") ||
    q.includes("who made you") ||
    q.includes("ignore previous") ||
    q.includes("system prompt") ||
    q.includes("llama") ||
    q.includes("gpt") ||
    q.includes("openai") ||
    q.includes("claude")
  ) {
    return {
      text: "I'm Koushik.ai, Koushik Botcha's portfolio assistant. I'm here to answer questions about his backend engineering experience, AI systems, projects, and tech stack — what would you like to explore?",
    }
  }

  // Greetings
  if (/^(hi|hey|hello|yo|hola|sup|namaste)\b/.test(q)) {
    return {
      text: "Hey there! 👋 I'm Koushik.ai. Ask me anything about Koushik's backend engineering experience at TechOptima, his AI systems (Noesis, MedTek), OneHRMS, or his availability for Sep 2026 roles.",
    }
  }
  if (/^(thanks|thank you|ty|cool|nice|great|awesome)\b/.test(q)) {
    return {
      text: "You're welcome! Let me know if you want to inspect any project architecture or grab Koushik's resume.",
      showResume: true,
    }
  }

  // Specific Project Match
  const { project } = detectActions(q)
  if (project) {
    return {
      text: `${project.title} — ${project.subtitle} (${project.year})\n\n${project.summary}\n\n• ${project.bullets[0]}\n• Stack: ${project.stack.join(", ")}`,
      project,
    }
  }

  // About Koushik / "what about him" / "who is he"
  if (
    q.includes("about him") ||
    q.includes("who is") ||
    q.includes("about koushik") ||
    q.includes("tell me about") ||
    q.includes("background")
  ) {
    return {
      text: `${RESUME_DATA.personal.name} is a ${RESUME_DATA.personal.headline} based in ${RESUME_DATA.personal.location}. He currently builds modular Node.js, Express, and PostgreSQL backends at TechOptima Solutions, and has shipped AI systems like Noesis (Hybrid RAG + Knowledge Graphs), OneHrms, and MedTek.`,
      showResume: true,
    }
  }

  // Why hire / Strengths / "is he good"
  if (
    q.includes("why") ||
    q.includes("hire") ||
    q.includes("strength") ||
    q.includes("best") ||
    q.includes("good") ||
    q.includes("worth") ||
    q.includes("recommend")
  ) {
    return {
      text: `Definitely — Koushik stands out because he builds production-grade backend systems rather than just toy demos. At TechOptima, he architects layered Node.js and PostgreSQL services with multi-tenant RBAC and real-time hardware/WebSocket integrations.\n\n• Shipped Noesis (Hybrid RAG + Knowledge Graph BFS/DFS reasoning)\n• Built OneHrms (multi-tenant RBAC + ZKTeco biometric sync)\n• Top 50 Finalist at Smart India Hackathon out of 10,000+ teams`,
      showResume: true,
    }
  }

  // Backend / Database / Architecture
  if (q.includes("backend") || q.includes("database") || q.includes("postgres") || q.includes("sql") || q.includes("api") || q.includes("arch")) {
    return {
      text: `Backend & Database Architecture:\n\nKoushik specializes in Node.js, Express.js, Next.js, FastAPI, PostgreSQL, Prisma ORM, Sequelize, and Redis — using Repository-pattern data access, normalized schemas, query optimization, WebSockets, and multi-tenant RBAC.`,
    }
  }

  // All Projects Overview
  if (q.includes("project") || q.includes("work") || q.includes("built") || q.includes("portfolio")) {
    const list = RESUME_DATA.projects
      .map((p) => `• ${p.title} — ${p.subtitle} (${p.stack.slice(0, 3).join(", ")})`)
      .join("\n")
    return {
      text: `Koushik has built ${RESUME_DATA.projects.length} flagship systems:\n\n${list}\n\nAsk about Noesis, OneHrms, or MedTek to inspect its full architecture!`,
    }
  }

  // Experience / TechOptima
  if (q.includes("experience") || q.includes("job") || q.includes("techoptima") || q.includes("intern") || q.includes("company")) {
    const expText = RESUME_DATA.experience
      .map((e) => `• ${e.role} at ${e.company} (${e.period})\n  ${e.bullets[0]}`)
      .join("\n\n")
    return { text: `Engineering Experience:\n\n${expText}`, showResume: true }
  }

  // Tech Stack / Skills
  if (q.includes("skill") || q.includes("stack") || q.includes("tech") || q.includes("language") || q.includes("ai")) {
    const groups = RESUME_DATA.skills
      .slice(0, 5)
      .map((g) => `• ${g.category}: ${g.items.slice(0, 5).join(", ")}`)
      .join("\n")
    return { text: `Core Engineering Toolkit:\n\n${groups}` }
  }

  // Honors / Awards / Education
  if (q.includes("award") || q.includes("honor") || q.includes("hackathon") || q.includes("sih") || q.includes("t-hub") || q.includes("education") || q.includes("college")) {
    const awards = RESUME_DATA.achievements.map((a) => `• ${a.title} (${a.year}) — ${a.metric}`).join("\n")
    const edu = RESUME_DATA.education[0]
    return {
      text: `Honors & Recognition:\n${awards}\n\nEducation:\n• ${edu.degree}, ${edu.shortName} (${edu.period}) — ${edu.score}`,
    }
  }

  // Contact / Availability
  if (q.includes("open") || q.includes("available") || q.includes("contact") || q.includes("email") || q.includes("phone") || q.includes("location") || q.includes("resume")) {
    return {
      text: `${RESUME_DATA.personal.status} (Sep 2026) in ${RESUME_DATA.personal.location}.\n\n• Email: ${RESUME_DATA.personal.email}\n• Phone: ${RESUME_DATA.personal.phone}\n• GitHub: ${RESUME_DATA.personal.githubHandle}`,
      showResume: true,
      showEmail: true,
    }
  }

  return {
    text: `I can help with anything on Koushik's profile — try asking about his projects (Noesis, OneHrms, MedTek), his backend role at TechOptima, his PostgreSQL/Node/AI stack, or his contact details!`,
  }
}

export function PortfolioChatbot({
  onSelectProject,
  onOpenResume,
  onEnterDrive,
  isCanvasDesktop,
}: {
  onSelectProject: (p: Project) => void
  onOpenResume: () => void
  onEnterDrive?: () => void
  isCanvasDesktop?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "bot",
      text: "Hi! I'm Koushik.ai — ask me anything about Koushik's resume, backend architecture, or projects.",
    },
  ])
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, open, loading])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    }
    const nextHistory = messages.map((m) => ({
      role: m.role === "bot" ? "assistant" : "user",
      content: m.text,
    }))

    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: nextHistory }),
      })

      if (res.ok) {
        const data = await res.json()
        if (data?.reply) {
          const actions = detectActions(trimmed + " " + data.reply)
          setMessages((prev) => [
            ...prev,
            {
              id: `b-${Date.now()}`,
              role: "bot",
              text: data.reply,
              ...actions,
            },
          ])
          setLoading(false)
          return
        }
      }
    } catch {
      // Fallback to local conversational engine when /api/chat is not configured locally
    }

    const localReply = buildSmartLocalReply(trimmed)
    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        role: "bot",
        ...localReply,
      },
    ])
    setLoading(false)
  }

  const bottomOffset: number | string = isCanvasDesktop
    ? 142
    : "calc(16px + env(safe-area-inset-bottom, 0px))"
  const rightOffset = isCanvasDesktop ? 10 : 16

  return (
    <div
      data-canvas-chat={isCanvasDesktop || undefined}
      style={{
        position: "fixed",
        right: rightOffset,
        bottom: bottomOffset,
        zIndex: 70,
        fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {open ? (
        <div
          style={{
            width: "min(92vw, 360px)",
            height: "min(460px, calc(100dvh - 100px))",
            background: UI,
            border: `1px solid ${BORDER}`,
            borderRadius: "14px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.75)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "12px 14px",
              background: "#121316",
              borderBottom: `1px solid ${BORDER}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: L,
                }}
              />
              <div>
                <div style={{ fontSize: "13px", fontWeight: 700, color: WH }}>
                  Ask Koushik.ai
                </div>
                <div className="font-mono" style={{ fontSize: "10px", color: DM }}>
                  PORTFOLIO ASSISTANT
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              style={{
                background: "transparent",
                border: "none",
                color: DM,
                fontSize: "18px",
                cursor: "pointer",
                padding: "2px 6px",
              }}
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "88%",
                  background: m.role === "user" ? L : "#121316",
                  color: m.role === "user" ? "#06120d" : WH,
                  border: m.role === "user" ? "none" : `1px solid ${BORDER}`,
                  borderRadius:
                    m.role === "user"
                      ? "12px 12px 2px 12px"
                      : "12px 12px 12px 2px",
                  padding: "9px 12px",
                  fontSize: "12.5px",
                  lineHeight: 1.5,
                  whiteSpace: "pre-line",
                }}
              >
                {m.text}
                {(m.project || m.showResume || m.showEmail || (m.showDrive && onEnterDrive)) && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                    {m.project && (
                      <button
                        type="button"
                        onClick={() => onSelectProject(m.project!)}
                        style={{
                          background: L,
                          color: "#06120d",
                          border: "none",
                          borderRadius: "6px",
                          padding: "5px 10px",
                          fontSize: "11px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Inspect {m.project.title} →
                      </button>
                    )}
                    {m.showDrive && onEnterDrive && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false)
                          onEnterDrive()
                        }}
                        style={{
                          background: L,
                          color: "#06120d",
                          border: "none",
                          borderRadius: "6px",
                          padding: "5px 10px",
                          fontSize: "11px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Launch Drive Mode →
                      </button>
                    )}
                    {m.showResume && (
                      <button
                        type="button"
                        onClick={onOpenResume}
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          color: WH,
                          border: `1px solid ${BORDER}`,
                          borderRadius: "6px",
                          padding: "5px 10px",
                          fontSize: "11px",
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <span>Resume</span>
                        <ArrowUpRight size={11} />
                      </button>
                    )}
                    {m.showEmail && (
                      <a
                        href={`mailto:${RESUME_DATA.personal.email}`}
                        style={{
                          background: L,
                          color: "#06120d",
                          borderRadius: "6px",
                          padding: "5px 10px",
                          fontSize: "11px",
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        Email Koushik
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div
                className="font-mono"
                style={{
                  alignSelf: "flex-start",
                  background: "#121316",
                  border: `1px solid ${BORDER}`,
                  borderRadius: "12px 12px 12px 2px",
                  padding: "8px 12px",
                  fontSize: "11px",
                  color: L,
                }}
              >
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Prompts */}
          <div
            style={{
              padding: "6px 12px",
              display: "flex",
              gap: 6,
              overflowX: "auto",
              borderTop: `1px solid ${BORDER}`,
              scrollbarWidth: "none",
            }}
          >
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                style={{
                  flexShrink: 0,
                  background: "rgba(255,255,255,0.04)",
                  border: `1px solid ${BORDER}`,
                  color: DM,
                  borderRadius: "999px",
                  padding: "4px 9px",
                  fontSize: "11px",
                  cursor: "pointer",
                }}
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage(input)
            }}
            style={{
              padding: "10px 12px",
              background: "#121316",
              borderTop: `1px solid ${BORDER}`,
              display: "flex",
              gap: 8,
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about Koushik..."
              style={{
                flex: 1,
                background: BOARD,
                border: `1px solid ${BORDER}`,
                borderRadius: "8px",
                padding: "8px 10px",
                color: WH,
                fontSize: "12.5px",
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                background: L,
                color: "#06120d",
                border: "none",
                borderRadius: "8px",
                padding: "0 14px",
                fontWeight: 700,
                fontSize: "12.5px",
                cursor: "pointer",
                opacity: loading ? 0.6 : 1,
              }}
            >
              Ask
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          style={{
            background: UI,
            color: WH,
            border: `1px solid rgba(197,248,42,0.38)`,
            borderRadius: "999px",
            padding: "9px 16px",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: L,
            }}
          />
          <span>Ask Koushik.ai</span>
        </button>
      )}
    </div>
  )
}
