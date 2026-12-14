import React, { useState, useEffect } from "react"
import { Project } from "../data/resumeData"
import { GraphVisualizer } from "./GraphVisualizer"
import { OneHrmsCaseStudy } from "./OneHrmsCaseStudy"
import {
  CloseIcon,
  TerminalIcon,
  SparklesIcon,
  GithubIcon,
  ArrowUpRight,
  BoxIcon,
  UsersIcon,
  ShieldIcon,
  BoltIcon,
  ChevronRightIcon,
  ServerIcon,
  FileCodeIcon,
  LayersIcon,
  DatabaseIcon,
  SettingsIcon,
} from "./Icons"

interface ArchitectureModalProps {
  project: Project | null
  onClose: () => void
}

// Project specific metadata matching the design in Image 1
const PROJECT_BLUEPRINTS: Record<string, {
  projectType: string
  stats: Array<{
    icon: React.ComponentType<{ size?: number; className?: string }>
    title: string
    sub: string
  }>
  steps: Array<{
    icon: React.ComponentType<{ size?: number; className?: string }>
    title: string
  }>
  modules: Array<{
    icon: React.ComponentType<{ size?: number; className?: string }>
    name: string
  }>
}> = {
  onehrms: {
    projectType: "Enterprise Solution",
    stats: [
      { icon: UsersIcon, title: "Multi-Tenant", sub: "Scalable Architecture" },
      { icon: ShieldIcon, title: "Secure", sub: "Role Based Access" },
      { icon: BoltIcon, title: "Real-time", sub: "Biometric Sync" },
    ],
    steps: [
      { icon: ServerIcon, title: "API Guard Middleware" },
      { icon: UsersIcon, title: "Tenant Context" },
      { icon: FileCodeIcon, title: "Policy Engine" },
      { icon: DatabaseIcon, title: "Redis Worker Queue (Biometric / Payroll)" },
    ],
    modules: [
      { icon: UsersIcon, name: "Granular Custom RBAC" },
      { icon: DatabaseIcon, name: "Biometric ZKTeco Sync" },
      { icon: SettingsIcon, name: "Decoupled Worker Queue" },
    ],
  },
  noesis: {
    projectType: "AI Reasoning Engine",
    stats: [
      { icon: LayersIcon, title: "Knowledge Graph", sub: "BFS/DFS Reasoning" },
      { icon: ShieldIcon, title: "Hybrid RAG", sub: "Semantic Context" },
      { icon: BoltIcon, title: "Multi-LLM", sub: "Gemini & Groq Swap" },
    ],
    steps: [
      { icon: ServerIcon, title: "Knowledge Engine" },
      { icon: LayersIcon, title: "Graph Traversal (BFS/DFS)" },
      { icon: FileCodeIcon, title: "Context Engineering" },
      { icon: DatabaseIcon, title: "Multi-Provider Layer (Gemini / Groq)" },
    ],
    modules: [
      { icon: LayersIcon, name: "BFS/DFS Concept Resolution" },
      { icon: DatabaseIcon, name: "Token-Efficient Context Assembly" },
      { icon: SettingsIcon, name: "Multi-Provider Abstraction" },
    ],
  },
  medtek: {
    projectType: "Healthcare AI Platform",
    stats: [
      { icon: UsersIcon, title: "Multi-Role", sub: "Patient Doctor Admin" },
      { icon: ShieldIcon, title: "AI Triage", sub: "Google Gemini" },
      { icon: BoltIcon, title: "Real-time", sub: "Haversine GPS Stream" },
    ],
    steps: [
      { icon: ServerIcon, title: "Patient Triage Gateway" },
      { icon: FileCodeIcon, title: "Gemini AI Inference" },
      { icon: LayersIcon, title: "Haversine Geo-Dispatch" },
      { icon: DatabaseIcon, title: "Real-time WebSocket Stream" },
    ],
    modules: [
      { icon: UsersIcon, name: "Multi-Role RBAC" },
      { icon: FileCodeIcon, name: "Gemini Symptom Triage" },
      { icon: SettingsIcon, name: "Sub-second GPS Dispatch" },
    ],
  },
  crm: {
    projectType: "Full-Stack Enterprise CRM",
    stats: [
      { icon: ServerIcon, title: "97 Endpoints", sub: "21 Modular TS Services" },
      { icon: DatabaseIcon, title: "24 PG Tables", sub: "41 Indexes + AWS S3" },
      { icon: ShieldIcon, title: "45 Test Suites", sub: "31 Vitest + 14 E2E" },
    ],
    steps: [
      { icon: ShieldIcon, title: "Helmet + JWT + Rate Gate" },
      { icon: ServerIcon, title: "97 Modular Express Routes" },
      { icon: DatabaseIcon, title: "PostgreSQL (24 Tables) + S3" },
      { icon: FileCodeIcon, title: "Exotel Webhooks & CI Suite" },
    ],
    modules: [
      { icon: ServerIcon, name: "97 REST Endpoints" },
      { icon: DatabaseIcon, name: "24 PG Tables / 41 Indexes" },
      { icon: SettingsIcon, name: "45 Vitest & Playwright Suites" },
    ],
  },
}

export function ArchitectureModal({
  project,
  onClose,
}: ArchitectureModalProps) {
  const [viewMode, setViewMode] = useState<"interactive" | "overview">(
    "interactive",
  )

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (project) {
      window.addEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "hidden"
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [project, onClose])

  if (!project) return null

  return <OneHrmsCaseStudy project={project} onClose={onClose} />

  const blueprint = PROJECT_BLUEPRINTS[project.id] || {
    stats: [
      { icon: UsersIcon, title: "Scalable", sub: "High-Throughput" },
      { icon: ShieldIcon, title: "Secure", sub: "Granular Access" },
      { icon: BoltIcon, title: "Performant", sub: "Decoupled Pipeline" },
    ],
    steps: [
      { icon: ServerIcon, title: "API Gateway / Middleware" },
      { icon: UsersIcon, title: "Core Domain Engine" },
      { icon: FileCodeIcon, title: "Logic & Policy Engine" },
      { icon: DatabaseIcon, title: "Database & Worker Queue" },
    ],
    modules: [
      { icon: UsersIcon, name: project.metrics[0] || "Core Architecture" },
      { icon: DatabaseIcon, name: project.metrics[1] || "Data Ingestion" },
      { icon: SettingsIcon, name: project.metrics[2] || "Worker Queue" },
    ],
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 p-3 sm:p-6 md:p-10 flex justify-center items-start animate-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* Main Blueprint Modal Container matching Image 1 */}
      <div
        className="relative w-full max-w-6xl my-4 sm:my-8 bg-[#070908] text-[#f5f5f0] border border-[#1a261a] matrix-grid shadow-[0_30px_100px_rgba(0,0,0,0.95)] rounded-sm p-6 sm:p-8 md:p-10 animate-modal-pop"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between pb-5 mb-8 border-b border-[#162216]">
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c5f82a] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#c5f82a]"></span>
            </span>
            <span className="font-mono text-xs font-bold text-[#c5f82a] tracking-[0.2em] uppercase">
              SYSTEM ARCHITECTURE SPECIFICATION
            </span>
            <span className="font-mono text-xs text-[#556655]">
              // {project.num}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline font-mono text-[11px] text-[#667766] tracking-wider">
              ESC TO CLOSE
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-sm border border-[#223322] bg-[#0d140d] text-[#88aa88] hover:text-[#c5f82a] hover:border-[#c5f82a] transition-all flex items-center justify-center cursor-pointer"
              aria-label="Close modal"
            >
              <CloseIcon size={15} />
            </button>
          </div>
        </div>

        {/* Hero 2-Column Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10">
          {/* Left Hero Column */}
          <div className="lg:col-span-7">
            <div className="inline-block mb-3">
              <span className="px-3 py-1 bg-[#101910] border border-[#233b23] text-[#c5f82a] font-mono text-[11px] tracking-widest uppercase rounded-full font-semibold">
                {project.categoryLabel}
              </span>
            </div>

            <h2 className="font-cond text-5xl sm:text-7xl font-black text-white tracking-tight leading-none mb-2">
              {project.title}
            </h2>

            <p className="text-base sm:text-lg text-[#889988] font-normal mb-4">
              — {project.subtitle}
            </p>

            <p className="text-sm sm:text-base text-[#bbccbb] leading-relaxed max-w-2xl mb-6">
              {project.summary}
            </p>

            {/* Tech Badges */}
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[11px] px-3 py-1 bg-[#0d140d] border border-[#1e2e1e] text-[#c5f82a] rounded-sm hover:border-[#c5f82a] transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Right Meta Card Column */}
          <div className="lg:col-span-5 bg-[#0a0f0a] border border-[#1b2b1b] rounded-sm p-5 sm:p-6 shadow-md">
            {/* Project Type Box */}
            <div className="flex items-center gap-4 pb-5 mb-5 border-b border-[#182618]">
              <div className="w-12 h-12 rounded-sm bg-[#121c12] border border-[#223822] flex items-center justify-center text-[#c5f82a] shrink-0">
                <BoxIcon size={22} />
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-[#667766] tracking-widest block font-medium">
                  PROJECT TYPE
                </span>
                <span className="font-mono text-sm sm:text-base font-bold text-[#c5f82a]">
                  {blueprint.projectType}
                </span>
              </div>
            </div>

            {/* 3 Stats Row */}
            <div className="grid grid-cols-3 divide-x divide-[#182618] text-center">
              {blueprint.stats.map((s, idx) => {
                const StatIcon = s.icon
                return (
                  <div
                    key={idx}
                    className={idx === 0 ? "pr-2" : idx === 1 ? "px-2" : "pl-2"}
                  >
                    <div className="flex justify-center text-[#c5f82a] mb-2">
                      <StatIcon size={18} />
                    </div>
                    <div className="font-sans font-bold text-xs sm:text-sm text-white">
                      {s.title}
                    </div>
                    <div className="font-mono text-[9px] sm:text-[10px] text-[#667766] mt-0.5 leading-tight">
                      {s.sub}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Section 1: Pipeline Dataflow Topology & Live Knowledge Graph */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#c5f82a] tracking-widest uppercase">
              <TerminalIcon size={14} />
              <span>PIPELINE DATAFLOW & SYSTEM TOPOLOGY</span>
            </div>

            {/* Mode Toggle Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode("interactive")}
                className={`font-mono text-[11px] px-3 py-1.5 rounded-xs border transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "interactive"
                    ? "bg-[#c5f82a] text-[#0a0a0a] font-bold border-[#c5f82a] shadow-[0_0_12px_rgba(197,248,42,0.3)]"
                    : "bg-[#101710] text-[#778877] border-[#223322] hover:text-[#c5f82a]"
                }`}
              >
                <span>⚡</span>
                <span>INTERACTIVE TOPOLOGY & RUNNER</span>
              </button>

              <button
                onClick={() => setViewMode("overview")}
                className={`font-mono text-[11px] px-3 py-1.5 rounded-xs border transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === "overview"
                    ? "bg-[#c5f82a] text-[#0a0a0a] font-bold border-[#c5f82a] shadow-[0_0_12px_rgba(197,248,42,0.3)]"
                    : "bg-[#101710] text-[#778877] border-[#223322] hover:text-[#c5f82a]"
                }`}
              >
                <span>📋</span>
                <span>STEP SPECIFICATIONS</span>
              </button>
            </div>
          </div>

          {viewMode === "interactive" ? (
            <GraphVisualizer projectTitle={project.title} />
          ) : (
            /* 4 Connected Cards Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
              {blueprint.steps.map((step, idx) => {
                const StepIcon = step.icon
                return (
                  <div
                    key={idx}
                    className="flex flex-col justify-between p-4 bg-[#090d09] border border-[#1d2d1d] hover:border-[#c5f82a]/70 transition-all rounded-sm group relative"
                  >
                    <div>
                      {/* Top Row with Icon, Step Number and Arrow */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 rounded-sm bg-[#101710] border border-[#233823] flex items-center justify-center text-[#c5f82a] group-hover:border-[#c5f82a] transition-colors shrink-0">
                          <StepIcon size={18} />
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-[#c5f82a] tracking-widest">
                            STEP 0{idx + 1}
                          </span>
                          {idx < blueprint.steps.length - 1 && (
                            <span className="hidden lg:inline text-[#445544] font-mono text-xs group-hover:text-[#c5f82a] transition-colors">
                              →
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Step Title */}
                      <div className="font-mono text-xs font-bold text-[#f5f5f0] leading-snug">
                        {step.title}
                      </div>
                    </div>

                    {/* Bottom Architecture Bar */}
                    <div className="mt-4 pt-2.5 border-t border-[#141e14] flex items-center justify-between text-[10px] font-mono">
                      <span className="text-[#556655] tracking-wider uppercase">
                        ARCHITECTURE
                      </span>
                      <span className="text-emerald-400 font-semibold tracking-wider uppercase">
                        OPTIMIZED
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Section 2: Core Architectural Innovations */}
        <div className="mb-10">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#c5f82a] tracking-widest uppercase mb-4">
            <SparklesIcon size={14} />
            <span>CORE ARCHITECTURAL INNOVATIONS</span>
          </div>

          <div className="space-y-2.5">
            {project.bullets.map((bullet, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 p-4 sm:p-5 bg-[#090d09] border border-[#1b2b1b] hover:border-[#2a422a] hover:bg-[#0c140c] transition-all rounded-sm group"
              >
                <div className="flex items-start gap-4">
                  <span className="font-cond font-black text-2xl sm:text-3xl text-[#c5f82a] shrink-0 leading-none">
                    0{i + 1}
                  </span>
                  <p className="text-xs sm:text-sm text-[#ccdacc] leading-relaxed pt-0.5">
                    {bullet}
                  </p>
                </div>

                <div className="text-[#3b4f3b] group-hover:text-[#c5f82a] transition-colors shrink-0">
                  <ChevronRightIcon size={18} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Subsystem Specifications */}
        <div className="mb-10">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#c5f82a] tracking-widest uppercase mb-4">
            <LayersIcon size={14} />
            <span>SUBSYSTEM SPECIFICATIONS</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {blueprint.modules.map((m, idx) => {
              const ModIcon = m.icon
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-[#090d09] border border-[#1b2b1b] hover:border-[#c5f82a]/50 rounded-sm group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-sm bg-[#101710] border border-[#233823] flex items-center justify-center text-[#c5f82a] group-hover:border-[#c5f82a] transition-colors shrink-0">
                      <ModIcon size={18} />
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase text-[#667766] tracking-widest font-semibold">
                        MODULE 0{idx + 1}
                      </span>
                      <span className="font-sans font-bold text-xs sm:text-sm text-white">
                        {m.name}
                      </span>
                    </div>
                  </div>

                  <div className="text-[#3b4f3b] group-hover:text-[#c5f82a] transition-colors">
                    <ChevronRightIcon size={16} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Bottom Footer Bar */}
        <div className="pt-6 border-t border-[#162216] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[#667766]">
            <GithubIcon size={14} />
            <span>Repository Architecture Verified</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2.5 border border-[#223322] bg-[#0c140c] text-[#88aa88] hover:text-white hover:border-[#385238] text-xs font-mono font-semibold uppercase tracking-wider transition-colors rounded-sm cursor-pointer"
            >
              Close
            </button>

            <a
              href={project.githubUrl || "https://github.com/notkoushik"}
              target="_blank"
              rel="noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#c5f82a] text-[#0a0a0a] font-bold font-mono text-xs tracking-wider uppercase hover:bg-[#d8ff4d] hover:shadow-[0_0_20px_rgba(197,248,42,0.4)] transition-all rounded-sm shadow-md cursor-pointer"
            >
              <span>INSPECT ON GITHUB</span>
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
