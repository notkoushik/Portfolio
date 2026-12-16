import React, { useEffect, useState } from "react"
import { noesisSample } from "./InteractiveFlowVisualizer"
import oneHrmsPreview from "../assets/onehrms-preview.jpg"
import noesisPreview from "../assets/noesis-preview.png"

const L = "#c5f82a"
const BK = "#0a0a0a"
const WH = "#f5f5f0"
const DM = "#888888"
const RU = "#1e1e1e"

function BrowserChrome({
  url,
  children,
}: {
  url: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        background: "#0b0b0b",
        border: `1px solid ${RU}`,
        borderRadius: "6px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Top Browser Bar */}
      <div
        style={{
          height: 24,
          background: "#131313",
          borderBottom: `1px solid ${RU}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 10px",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#333" }} />
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#333" }} />
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#333" }} />
        </div>
        <span
          className="font-mono"
          style={{
            fontSize: "0.52rem",
            color: "#666",
            letterSpacing: "0.04em",
          }}
        >
          {url}
        </span>
        <div style={{ width: 20 }} />
      </div>
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>{children}</div>
    </div>
  )
}

function NoesisFacecard({ showSample }: { showSample: boolean }) {
  const [step, setStep] = useState(-1)
  const { stages, userQuery, finalResponse, answer } = noesisSample
  const finished = step === stages.length
  const playing = step >= 0 && !finished
  const stage = stages[step]

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => setStep(step + 1), 750)
    return () => window.clearTimeout(timer)
  }, [step, playing])

  return (
    <BrowserChrome url="noesis-fawn.vercel.app">
      <img
        src={noesisPreview}
        alt="Noesis AI Knowledge Reasoning Platform live graph preview"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center top",
          display: "block",
        }}
      />
      {showSample && <div
        onDoubleClick={event => event.stopPropagation()}
        style={{ position: "absolute", inset: "auto 10px 10px", pointerEvents: "none" }}
      >
        <div
          style={{
            width: step < 0 ? "fit-content" : "100%", pointerEvents: "auto",
            background: "#131313", border: `1px solid ${RU}`, borderRadius: 8,
            padding: step < 0 ? 0 : 10,
          }}
        >
          {step >= 0 && (
            <>
              <div aria-hidden="true" style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                {stages.map((item, index) => (
                  <span key={item.id} style={{ flex: 1, height: 3, background: index === step ? L : "#414141" }} />
                ))}
              </div>
              <div className="font-mono" style={{ color: L, fontSize: 12, fontWeight: 600 }}>
                {finished ? finalResponse.title : `${stage.num} · ${stage.title}`}
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.35, margin: "4px 0 8px", color: WH }}>
                {finished ? answer : step === 0 ? userQuery.text : stage.subtitle}
              </p>
            </>
          )}
          <button
            type="button"
            aria-disabled={playing}
            onClick={() => {
              if (!playing) setStep(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? stages.length : 0)
            }}
            style={{
              color: WH, background: "#202124", border: "1px solid #454545",
              borderRadius: 7, padding: "6px 10px", fontSize: 14, fontWeight: 600,
              cursor: playing ? "default" : "pointer",
            }}
          >
            {finished ? "Replay sample query" : playing ? "Running sample…" : "Run sample query"}
          </button>
          <span role="status" className="sr-only">{finished ? `${finalResponse.title}. ${answer}` : playing ? "Sample query running" : ""}</span>
        </div>
      </div>}
    </BrowserChrome>
  )
}

function NoesisLegacyMockup() {
  return (
    <BrowserChrome url="noesis.dev">
      <div
        style={{
          height: "100%",
          padding: "10px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          background: "#0c0c0c",
        }}
      >
        {/* Workspace Header + Query Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "2px",
                background: L,
                display: "inline-block",
              }}
            />
            <span
              style={{
                fontFamily: "'Inter Tight', sans-serif",
                fontSize: "0.68rem",
                fontWeight: 700,
                color: WH,
              }}
            >
              Noesis
            </span>
          </div>
          <span
            className="font-mono"
            style={{
              fontSize: "0.5rem",
              color: L,
              background: "rgba(197,248,42,0.08)",
              border: "1px solid rgba(197,248,42,0.25)",
              padding: "2px 6px",
              borderRadius: "3px",
            }}
          >
            GEMINI / GROQ
          </span>
        </div>

        <div
          className="font-mono"
          style={{
            fontSize: "0.52rem",
            color: "#9a9a9a",
            background: "#131313",
            border: `1px solid ${RU}`,
            padding: "5px 8px",
            borderRadius: "4px",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          &gt; Resolve concept dependencies for Hybrid RAG...
        </div>

        {/* Split: BFS/DFS Knowledge Graph + Context Assembly */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "1.15fr 0.85fr",
            gap: 8,
            minHeight: 0,
          }}
        >
          {/* Clean Geometric Node Graph */}
          <div
            style={{
              background: "#101010",
              border: `1px solid ${RU}`,
              borderRadius: "4px",
              padding: 6,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <span className="font-mono" style={{ fontSize: "0.48rem", color: DM }}>
              GRAPH // BFS-DFS
            </span>
            <svg viewBox="0 0 140 88" width="100%" height="100%" style={{ overflow: "visible" }}>
              {/* Hairline Edges */}
              <line x1="24" y1="44" x2="66" y2="20" stroke="#2c2c2c" strokeWidth="1.2" />
              <line x1="24" y1="44" x2="66" y2="68" stroke={L} strokeWidth="1.4" />
              <line x1="66" y1="20" x2="114" y2="44" stroke="#2c2c2c" strokeWidth="1.2" />
              <line x1="66" y1="68" x2="114" y2="44" stroke={L} strokeWidth="1.4" />

              {/* Nodes */}
              <circle cx="24" cy="44" r="7" fill="#181818" stroke={WH} strokeWidth="1.2" />
              <circle cx="66" cy="20" r="6" fill="#181818" stroke="#555" strokeWidth="1.2" />
              <circle cx="66" cy="68" r="7" fill="#162008" stroke={L} strokeWidth="1.5" />
              <circle cx="114" cy="44" r="8" fill={L} />

              <text x="24" y="61" textAnchor="middle" fill="#888" fontSize="7" fontFamily="Fira Code, monospace">
                Query
              </text>
              <text x="66" y="10" textAnchor="middle" fill="#666" fontSize="6.5" fontFamily="Fira Code, monospace">
                Vector
              </text>
              <text x="66" y="84" textAnchor="middle" fill={L} fontSize="6.5" fontFamily="Fira Code, monospace">
                BFS Hop
              </text>
              <text x="114" y="62" textAnchor="middle" fill={WH} fontSize="7" fontFamily="Fira Code, monospace">
                LLM
              </text>
            </svg>
          </div>

          {/* Context Assembly Budget */}
          <div
            style={{
              background: "#101010",
              border: `1px solid ${RU}`,
              borderRadius: "4px",
              padding: "7px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <span className="font-mono" style={{ fontSize: "0.48rem", color: DM }}>
              CONTEXT
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div>
                <div
                  className="font-mono"
                  style={{ fontSize: "0.48rem", color: WH, marginBottom: 2 }}
                >
                  Tokens: 1,420
                </div>
                <div style={{ height: 4, background: "#1d1d1d", borderRadius: 2 }}>
                  <div style={{ width: "68%", height: "100%", background: L, borderRadius: 2 }} />
                </div>
              </div>
              <div>
                <div
                  className="font-mono"
                  style={{ fontSize: "0.48rem", color: "#999", marginBottom: 2 }}
                >
                  Depth: 3 hops
                </div>
                <div style={{ height: 4, background: "#1d1d1d", borderRadius: 2 }}>
                  <div style={{ width: "84%", height: "100%", background: "#666", borderRadius: 2 }} />
                </div>
              </div>
            </div>
            <div
              className="font-mono"
              style={{
                fontSize: "0.5rem",
                color: L,
                borderTop: `1px solid ${RU}`,
                paddingTop: 4,
              }}
            >
              94% precision
            </div>
          </div>
        </div>
      </div>
    </BrowserChrome>
  )
}

function OneHrmsFacecard() {
  return (
    <BrowserChrome url="onehrms.techoptima.in">
      <img
        src={oneHrmsPreview}
        alt="OneHRMS by TechOptima workspace preview"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "88% center",
          display: "block",
        }}
      />
    </BrowserChrome>
  )
}

function MedTekFacecard() {
  return (
    <BrowserChrome url="medtek.care">
      <div
        style={{
          height: "100%",
          padding: "10px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          background: "#0c0c0c",
        }}
      >
        {/* Clinical Console Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: "'Inter Tight', sans-serif",
              fontSize: "0.68rem",
              fontWeight: 700,
              color: WH,
            }}
          >
            MedTek Dispatch
          </span>
          <span
            className="font-mono"
            style={{
              fontSize: "0.48rem",
              color: "#34d399",
              background: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.28)",
              padding: "2px 6px",
              borderRadius: "999px",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: "#34d399",
              }}
            />
            LIVE
          </span>
        </div>

        {/* Split: Gemini Triage Card + Haversine Geo Map */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "0.9fr 1.1fr",
            gap: 8,
            minHeight: 0,
          }}
        >
          {/* Left: Triage Intake */}
          <div
            style={{
              background: "#101010",
              border: `1px solid ${RU}`,
              borderRadius: "4px",
              padding: 7,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="font-mono" style={{ fontSize: "0.48rem", color: DM }}>
                TRIAGE
              </span>
              <span
                className="font-mono"
                style={{
                  fontSize: "0.46rem",
                  fontWeight: 700,
                  color: BK,
                  background: "#fbbf24",
                  padding: "1px 5px",
                  borderRadius: "2px",
                }}
              >
                P1 · URGENT
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontSize: "0.6rem", fontWeight: 600, color: WH }}>
                Acute Chest Pain
              </div>
              <div className="font-mono" style={{ fontSize: "0.48rem", color: "#888" }}>
                HR 112 · SpO2 94%
              </div>
            </div>

            <div
              className="font-mono"
              style={{
                fontSize: "0.48rem",
                color: L,
                borderTop: `1px solid ${RU}`,
                paddingTop: 4,
              }}
            >
              Gemini AI Verified
            </div>
          </div>

          {/* Right: Minimal Vector Haversine Map */}
          <div
            style={{
              background: "#101010",
              border: `1px solid ${RU}`,
              borderRadius: "4px",
              padding: 6,
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <svg viewBox="0 0 130 82" width="100%" height="100%">
              {/* Subtle Street Grid */}
              <line x1="0" y1="22" x2="130" y2="22" stroke="#1b1b1b" strokeWidth="1" />
              <line x1="0" y1="54" x2="130" y2="54" stroke="#1b1b1b" strokeWidth="1" />
              <line x1="36" y1="0" x2="36" y2="82" stroke="#1b1b1b" strokeWidth="1" />
              <line x1="92" y1="0" x2="92" y2="82" stroke="#1b1b1b" strokeWidth="1" />

              {/* Haversine Dashed Route */}
              <path
                d="M 26 60 Q 64 20 102 26"
                fill="none"
                stroke={L}
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />

              {/* Origin (Ambulance) & Destination (Hospital) */}
              <circle cx="26" cy="60" r="5" fill={L} />
              <circle cx="26" cy="60" r="10" fill="none" stroke={L} strokeOpacity="0.3" />
              <rect x="97" y="21" width="10" height="10" rx="2" fill={WH} />
              <text x="102" y="28.5" textAnchor="middle" fill={BK} fontSize="7" fontWeight="700">
                H
              </text>
            </svg>
            <div
              className="font-mono"
              style={{
                fontSize: "0.48rem",
                color: WH,
                display: "flex",
                justifyContent: "space-between",
                borderTop: `1px solid ${RU}`,
                paddingTop: 4,
              }}
            >
              <span>1.8 km</span>
              <span style={{ color: L }}>ETA 4m · WS</span>
            </div>
          </div>
        </div>
      </div>
    </BrowserChrome>
  )
}

function CrmFacecard() {
  return (
    <BrowserChrome url="crm.techoptima.in">
      <div
        style={{
          height: "100%",
          padding: "10px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          background: "#0c0c0c",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          <span style={{ fontFamily: "'Inter Tight', sans-serif", fontSize: "0.68rem", fontWeight: 700, color: WH }}>
            Enterprise CRM
          </span>
          <span
            className="font-mono"
            style={{
              fontSize: "0.5rem",
              color: L,
              background: "rgba(197,248,42,0.08)",
              border: "1px solid rgba(197,248,42,0.25)",
              padding: "2px 6px",
              borderRadius: "3px",
            }}
          >
            97 ENDPOINTS
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, flex: 1 }}>
          {[
            { label: "PG SCHEMA", value: "24 Tables · 41 Idx" },
            { label: "TEST SUITE", value: "45 Vitest + E2E" },
            { label: "STORAGE", value: "AWS S3 Presigned" },
            { label: "TELEPHONY", value: "Exotel Webhooks" },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: "#131417",
                border: "1px solid #23252c",
                borderRadius: "5px",
                padding: "7px 8px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: 3,
              }}
            >
              <span className="font-mono" style={{ fontSize: "0.45rem", color: DM }}>
                {stat.label}
              </span>
              <span className="font-mono" style={{ fontSize: "0.56rem", color: WH, fontWeight: 600 }}>
                {stat.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </BrowserChrome>
  )
}

export function ProjectFacecard({ projectId, showSample = true }: { projectId: string; showSample?: boolean }) {
  if (projectId === "noesis") return <NoesisFacecard showSample={showSample} />
  if (projectId === "onehrms") return <OneHrmsFacecard />
  if (projectId === "crm") return <CrmFacecard />
  return <MedTekFacecard />
}
