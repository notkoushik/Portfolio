import React, { useState } from "react"

const L = "#c5f82a"
const BK = "#0a0a0a"
const WH = "#f5f5f0"
const RU = "#1e1e1e"

export function StudioPortrait({
  src,
  alt = "Koushik Botcha",
  showStatusBar = false,
}: {
  src: string
  alt?: string
  showStatusBar?: boolean
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: "100%",
      }}
    >
      {/* Top Frame Metadata Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: BK,
          borderTop: `1px solid ${hovered ? L : RU}`,
          borderLeft: `1px solid ${hovered ? L : RU}`,
          borderRight: `1px solid ${hovered ? L : RU}`,
          borderBottom: "none",
          padding: "0.38rem 0.6rem",
          transition: "border-color 0.3s ease",
        }}
      >
        <span
          className="font-mono"
          style={{
            fontSize: "0.54rem",
            color: hovered ? L : "#888",
            letterSpacing: "0.12em",
            transition: "color 0.3s ease",
          }}
        >
          PORTRAIT // KB_01
        </span>
        <span
          className="font-mono"
          style={{
            fontSize: "0.52rem",
            color: "#666",
            letterSpacing: "0.08em",
          }}
        >
          {hovered ? "COLOR" : "MONO"}
        </span>
      </div>

      {/* Portrait Image Frame */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          border: `1px solid ${hovered ? L : RU}`,
          background: BK,
          transition: "border-color 0.3s ease",
        }}
      >
        <img
          src={src}
          alt={alt}
          style={{
            width: "100%",
            aspectRatio: "3 / 4",
            objectFit: "cover",
            objectPosition: "66% 22%",
            display: "block",
            filter: hovered
              ? "grayscale(0%) contrast(104%) brightness(1)"
              : "grayscale(100%) contrast(114%) brightness(0.94)",
            transform: hovered ? "scale(1.02)" : "scale(1)",
            transition:
              "filter 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
        {/* Subtle bottom vignette so shoulders blend into dark frame */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "linear-gradient(to top, rgba(10,10,10,0.55) 0%, rgba(10,10,10,0) 28%)",
          }}
        />
      </div>

      {/* Signature Lime Corner Accents */}
      <div
        style={{
          position: "absolute",
          top: 28,
          right: -5,
          width: 22,
          height: 22,
          background: L,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: showStatusBar ? 40 : -5,
          left: -5,
          width: 16,
          height: 16,
          background: L,
          opacity: 0.7,
          pointerEvents: "none",
        }}
      />

      {showStatusBar && (
        <div
          style={{
            background: BK,
            border: `1px solid ${RU}`,
            borderTop: `2px solid ${L}`,
            padding: "0.7rem 0.95rem",
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#10b981",
              flexShrink: 0,
            }}
          />
          <span
            className="font-mono"
            style={{
              fontSize: "0.6rem",
              color: WH,
              letterSpacing: "0.14em",
              fontWeight: 600,
            }}
          >
            OPEN TO WORK — SEP 2026
          </span>
        </div>
      )}
    </div>
  )
}
