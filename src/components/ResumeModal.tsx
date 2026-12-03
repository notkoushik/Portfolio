import React, { useEffect } from "react"
import { RESUME_DATA } from "../data/resumeData"
import {
  CloseIcon,
  MailIcon,
  PhoneIcon,
  GithubIcon,
  LinkedinIcon,
} from "./Icons"

interface ResumeModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "hidden"
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 md:p-12 bg-black/75 animate-backdrop overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="relative w-full max-w-5xl my-auto bg-gradient-to-b from-[#141414]/95 via-[#0e0e0e]/98 to-[#0a0a0a] text-[#f5f5f0] border border-white/10 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] rounded-lg p-6 sm:p-10 md:p-12 animate-modal-pop max-h-[92vh] overflow-y-auto"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {/* Top controls */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-white/5">
          <div className="flex items-center gap-3">
            <span className="font-cond text-2xl font-black text-[#c5f82a] tracking-tight">
              KB.
            </span>
            <span className="font-mono text-xs tracking-widest text-[#888888] uppercase">
              Curriculum Vitae — Official Record
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[11px] text-[#666666]">
              ESC TO CLOSE
            </span>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono tracking-wider uppercase border border-white/10 text-[#aaaaaa] hover:text-[#c5f82a] hover:border-[#c5f82a]/50 transition-colors bg-white/5 rounded-md"
            >
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full border border-white/10 bg-white/5 text-[#aaaaaa] hover:text-[#c5f82a] hover:border-[#c5f82a]/50 hover:bg-white/10 transition-all flex items-center justify-center cursor-pointer"
              aria-label="Close modal"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        </div>

        {/* Header */}
        <header className="border-b border-white/5 pb-8 mb-8 text-left">
          <h1 className="font-cond text-5xl sm:text-7xl font-black tracking-tight text-white mb-2">
            {RESUME_DATA.personal.name}
          </h1>
          <p className="font-mono text-xs sm:text-sm tracking-widest uppercase text-[#c5f82a] font-semibold">
            {RESUME_DATA.personal.headline}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-start gap-y-2.5 gap-x-5 text-xs font-mono text-[#aaaaaa]">
            <a
              href={`tel:${RESUME_DATA.personal.phone}`}
              className="flex items-center gap-1.5 hover:text-[#c5f82a] transition-colors"
            >
              <PhoneIcon size={13} style={{ color: "#c5f82a" }} />{" "}
              {RESUME_DATA.personal.phone}
            </a>
            <span>•</span>
            <a
              href={`mailto:${RESUME_DATA.personal.email}`}
              className="flex items-center gap-1.5 hover:text-[#c5f82a] transition-colors"
            >
              <MailIcon size={13} style={{ color: "#c5f82a" }} />{" "}
              {RESUME_DATA.personal.email}
            </a>
            <span>•</span>
            <a
              href={RESUME_DATA.personal.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-[#c5f82a] transition-colors"
            >
              <GithubIcon size={13} /> {RESUME_DATA.personal.githubHandle}
            </a>
            <span>•</span>
            <a
              href={RESUME_DATA.personal.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-[#c5f82a] transition-colors"
            >
              <LinkedinIcon size={13} /> {RESUME_DATA.personal.linkedinHandle}
            </a>
            <span>•</span>
            <span>📍 {RESUME_DATA.personal.location}</span>
          </div>
        </header>

        {/* Professional Summary */}
        <section className="mb-10">
          <h2 className="font-mono text-xs font-bold tracking-widest text-[#c5f82a] uppercase border-b border-white/5 pb-2.5 mb-4">
            Professional Summary
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#cccccc] max-w-4xl">
            {RESUME_DATA.personal.summary}
          </p>
        </section>

        {/* Experience */}
        <section className="mb-10">
          <h2 className="font-mono text-xs font-bold tracking-widest text-[#c5f82a] uppercase border-b border-white/5 pb-2.5 mb-5">
            Professional Experience
          </h2>
          <div className="space-y-6">
            {RESUME_DATA.experience.map((exp, idx) => (
              <div
                key={idx}
                className="p-6 bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-lg"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-cond font-bold text-xl sm:text-2xl text-white tracking-wide">
                    {exp.company}{" "}
                    <span className="font-normal text-sm text-[#888888]">
                      | {exp.role}
                    </span>
                  </h3>
                  <span className="font-mono text-xs text-[#c5f82a] font-semibold">
                    {exp.period}
                  </span>
                </div>
                <div className="font-mono text-xs text-[#777777] mb-4">
                  {exp.location}
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#bbbbbb] leading-relaxed">
                  {exp.bullets.map((b, bi) => (
                    <li key={bi} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c5f82a] mt-2 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section className="mb-10">
          <h2 className="font-mono text-xs font-bold tracking-widest text-[#c5f82a] uppercase border-b border-white/5 pb-2.5 mb-5">
            Featured Systems & Projects
          </h2>
          <div className="space-y-6">
            {RESUME_DATA.projects.map((proj) => (
              <div
                key={proj.id}
                className="p-6 bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-lg"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-cond font-bold text-xl sm:text-2xl text-white tracking-wide">
                    {proj.title}{" "}
                    <span className="font-normal text-sm text-[#888888]">
                      ({proj.subtitle})
                    </span>
                  </h3>
                  <span className="font-mono text-xs text-[#888888]">
                    {proj.year}
                  </span>
                </div>
                <div className="font-mono text-xs text-[#c5f82a] mb-3 font-medium">
                  {proj.stack.join(" · ")}
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#bbbbbb] leading-relaxed">
                  {proj.bullets.map((b, bi) => (
                    <li key={bi} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c5f82a] mt-2 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Technical Skills */}
        <section className="mb-10">
          <h2 className="font-mono text-xs font-bold tracking-widest text-[#c5f82a] uppercase border-b border-white/5 pb-2.5 mb-5">
            Technical Skills Matrix
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {RESUME_DATA.skills.map((s, idx) => (
              <div
                key={idx}
                className="p-4 bg-white/[0.02] border border-white/5 rounded-md"
              >
                <div className="font-mono font-bold text-[#c5f82a] mb-1.5 uppercase tracking-wider text-xs">
                  {s.category}
                </div>
                <div className="text-[#cccccc] leading-relaxed">
                  {s.items.join(", ")}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements */}
        <section className="mb-10">
          <h2 className="font-mono text-xs font-bold tracking-widest text-[#c5f82a] uppercase border-b border-white/5 pb-2.5 mb-5">
            Certifications & Achievements
          </h2>
          <div className="space-y-3">
            {RESUME_DATA.achievements.map((ach, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 text-xs sm:text-sm p-4 bg-white/[0.02] border border-white/5 rounded-md"
              >
                <div>
                  <span className="font-bold text-white">{ach.title}</span>
                  <span className="text-[#c5f82a] font-mono text-xs ml-2 font-semibold">
                    — {ach.rank}
                  </span>
                  <div className="text-[#888888] text-xs mt-1">
                    {ach.description}
                  </div>
                </div>
                <span className="font-mono text-xs text-[#888888] whitespace-nowrap">
                  {ach.year}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Education & Areas of Interest */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h2 className="font-mono text-xs font-bold tracking-widest text-[#c5f82a] uppercase border-b border-white/5 pb-2.5 mb-4">
              Education
            </h2>
            <div className="space-y-4 text-xs sm:text-sm">
              {RESUME_DATA.education.map((edu, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-white/[0.02] border border-white/5 rounded-md"
                >
                  <div className="font-bold text-white text-sm">
                    {edu.institution}
                  </div>
                  <div className="text-[#aaaaaa] mt-0.5">{edu.degree}</div>
                  <div className="font-mono text-xs text-[#c5f82a] mt-1.5 font-medium">
                    {edu.period} • {edu.score}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-mono text-xs font-bold tracking-widest text-[#c5f82a] uppercase border-b border-white/5 pb-2.5 mb-4">
              Areas of Interest
            </h2>
            <div className="flex flex-wrap gap-2">
              {RESUME_DATA.areasOfInterest.map((item, idx) => (
                <span
                  key={idx}
                  className="font-mono text-xs px-3 py-1.5 bg-white/5 border border-white/10 text-[#d4d4d4] rounded-md"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
