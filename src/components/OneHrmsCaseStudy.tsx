import React, { useState } from "react"
import { Project } from "../data/resumeData"
import { InteractiveFlowVisualizer } from "./InteractiveFlowVisualizer"
import {
  CloseIcon,
  GithubIcon,
  ServerIcon,
  UsersIcon,
  LayersIcon,
  CpuIcon,
  ShieldIcon,
  DatabaseIcon,
  SettingsIcon,
} from "./Icons"

interface OneHrmsCaseStudyProps {
  project: Project
  onClose: () => void
}

interface ArchStage {
  id: string
  num: string
  name: string
  subtitle: string
  summary: string
  tech: string
  metric: string
}

interface ProjectSpec {
  classification: string
  badgeLabel: string
  subtitle: string
  summary: string
  stack: string[]
  telemetrySpecs: Array<{ label: string; value: string; highlight?: boolean }>
  metrics: Array<{
    value: string
    unit?: string
    label: string
    context: string
    highlight?: boolean
  }>
  stages: ArchStage[]
  achievements: Array<{
    num: string
    title: string
    challenge: string
    solution: string
    metric: string
  }>
}

const PROJECT_SPECS: Record<string, ProjectSpec> = {
  onehrms: {
    classification: "ENTERPRISE DISTRIBUTED SYSTEMS",
    badgeLabel: "Production Architecture Blueprint",
    subtitle: "Multi-Tenant HRMS & Real-Time Biometric Attendance Platform",
    summary:
      "An enterprise backend engineered for strict organizational tenant isolation, multi-level role authorization, and hardware biometric synchronization. Synchronous HTTP request cycles are decoupled from background operations via distributed Redis BullMQ worker queues, sustaining high-throughput employee clock-in traffic during peak shift transitions.",
    stack: [
      "Next.js",
      "TypeScript",
      "PostgreSQL (RLS)",
      "Custom RBAC",
      "Redis BullMQ",
      "ZKTeco Hardware SDK",
      "WebSockets",
      "Docker",
    ],
    telemetrySpecs: [
      { label: "ISOLATION", value: "PostgreSQL Row-Level Security" },
      { label: "RBAC MODEL", value: "In-Memory Role Dependency Graph" },
      { label: "ASYNC QUEUE", value: "Redis BullMQ Daemon Cluster" },
      { label: "HARDWARE BUS", value: "ZKTeco Biometric TCP/IP Socket", highlight: true },
    ],
    metrics: [
      {
        value: "1,850",
        unit: "QPS",
        label: "Peak Ingestion Throughput",
        context: "Sustained during simultaneous shift-change biometric clock-ins across all client tenants.",
      },
      {
        value: "14.2ms",
        label: "P99 Graph Traversal Latency",
        context: "In-memory adjacency matrix traversal resolving cross-departmental permission inheritance.",
        highlight: true,
      },
      {
        value: "97.8%",
        label: "Worker Cache Hit Ratio",
        context: "Redis-cached permission bitmasks eliminating redundant relational SQL lookups.",
      },
    ],
    stages: [
      {
        id: "ingress",
        num: "01",
        name: "Tenant Ingress & RLS",
        subtitle: "Boundary Isolation Layer",
        summary:
          "Intercepts incoming API requests to validate JWT claims and extract tenant identifiers. Dynamically executes 'SET LOCAL app.current_tenant_id' within PostgreSQL transaction sessions, enforcing row-level security before application queries can read or write data.",
        tech: "Next.js • Express • PostgreSQL RLS",
        metric: "2.1ms P99",
      },
      {
        id: "rbac",
        num: "02",
        name: "Hierarchical RBAC Engine",
        subtitle: "Permission Graph Resolution",
        summary:
          "Evaluates multi-tiered organizational roles and inherited permissions. Granular permission sets are compiled into compact bitmasks and cached in memory, preventing deep recursive database joins on every protected API endpoint.",
        tech: "Dynamic Role Tree • Bitmask Guard",
        metric: "4.2ms P99",
      },
      {
        id: "graph",
        num: "03",
        name: "Policy Dependency Graph",
        subtitle: "Cyclic Deadlock Prevention",
        summary:
          "Runs in-memory breadth-first and depth-first traversals over cross-module approval chains. Automatically detects and flags cyclic approval deadlocks (such as circular manager-subordinate approval chains) before workflow execution.",
        tech: "BFS/DFS Engine • Adjacency Matrix",
        metric: "14.2ms P99",
      },
      {
        id: "workers",
        num: "04",
        name: "Asynchronous Task Daemons",
        subtitle: "Off-Thread Processing Queue",
        summary:
          "Decouples resource-intensive workloads from the API gateway. Dedicated worker daemons poll physical ZKTeco hardware devices over TCP/IP sockets, compute batch payroll, and stream geofenced attendance logs asynchronously.",
        tech: "Redis BullMQ • ZKTeco TCP/IP Socket",
        metric: "12.0ms P99",
      },
    ],
    achievements: [
      {
        num: "01",
        title: "PostgreSQL Row-Level Security & Multi-Tenant Partitioning",
        challenge:
          "Prevent cross-tenant data leakage in a unified database schema without introducing complex tenant WHERE-clauses across hundreds of SQL queries.",
        solution:
          "Architected a single-database multi-tenant structure combining PostgreSQL Row-Level Security (RLS) with connection-level session context injection. Each incoming query is automatically bound to the authenticated tenant identifier, eliminating developer error and ensuring mathematical boundary isolation across enterprise clients.",
        metric: "Zero Data Leakage / 100% Query Isolation",
      },
      {
        num: "02",
        title: "Sub-Second Hardware Biometric Synchronization",
        challenge:
          "Maintain reliable real-time event streaming from on-premise physical attendance machines across unstable corporate networks.",
        solution:
          "Engineered resilient socket-level daemon workers communicating directly with physical ZKTeco biometric terminals over TCP/IP. The system handles hardware disconnects, network jitter, and batch attendance ingestion via idempotent event queues, pairing clock-in records with GPS geofencing coordinates in real time.",
        metric: "< 800ms End-to-End Clock-in Sync",
      },
      {
        num: "03",
        title: "Decoupled Workflow & Job Worker Pipelines",
        challenge:
          "Heavy batch routines like payroll calculation and monthly tax reports were degrading REST API response times for regular employees.",
        solution:
          "Implemented a background job execution subsystem with Redis and BullMQ. Long-running computational tasks—including month-end tax computation, PDF payslip generation, and automated audit dispatches—run off the critical request path, maintaining API latency under 20ms during peak business hours.",
        metric: "Sub-20ms Core API Latency Maintained",
      },
    ],
  },
  noesis: {
    classification: "AI REASONING & KNOWLEDGE SUBSTRATE",
    badgeLabel: "Production Architecture Blueprint",
    subtitle: "In-Memory Knowledge Graph Traversal & Hybrid Context Engineering",
    summary:
      "A next-generation AI reasoning backend designed to eliminate hallucinations in large language models by grounding prompt construction in deterministic knowledge graphs. By traversing domain ontologies using in-memory graph algorithms, the platform dynamically prunes irrelevant context and constructs token-efficient prompt payloads for multi-provider inference.",
    stack: [
      "Node.js",
      "PostgreSQL",
      "Prisma ORM",
      "Knowledge Graphs",
      "Hybrid RAG",
      "Gemini 1.5",
      "Groq Llama 3",
      "TypeScript",
    ],
    telemetrySpecs: [
      { label: "REASONING", value: "In-Memory BFS/DFS DAG Traversal" },
      { label: "CONTEXT PRUNER", value: "Dynamic Token Budget Optimization" },
      { label: "RETRIEVAL", value: "Hybrid Vector & Ontology Fusion" },
      { label: "INFERENCE", value: "Gemini 1.5 & Groq Llama 3 Gateway", highlight: true },
    ],
    metrics: [
      {
        value: "4,200+",
        unit: "Nodes",
        label: "Ontology Nodes Traversed",
        context: "Entity dependencies and antecedent concepts evaluated per reasoning query.",
      },
      {
        value: "8.4ms",
        label: "P99 Graph Traversal Latency",
        context: "In-memory BFS/DFS adjacency matrix traversal across dense concept DAGs.",
        highlight: true,
      },
      {
        value: "68%",
        label: "Prompt Token Reduction",
        context: "Contextual token savings achieved via topological relationship pruning.",
      },
    ],
    stages: [
      {
        id: "ingress",
        num: "01",
        name: "Query Normalization & Tokenizer",
        subtitle: "Input Vector Conditioning",
        summary:
          "Sanitizes raw user queries, strips redundant tokens, and extracts key semantic entity anchors for deterministic ontology matching.",
        tech: "Express.js • Custom Tokenizer",
        metric: "1.8ms P99",
      },
      {
        id: "graph",
        num: "02",
        name: "Knowledge Graph Traversal",
        subtitle: "Deterministic Reasoning Substrate",
        summary:
          "Executes directed acyclic graph (DAG) traversals using BFS and DFS algorithms in memory to resolve structural prerequisites, ancestor rules, and domain definitions.",
        tech: "In-Memory DAG • Adjacency List",
        metric: "8.4ms P99",
      },
      {
        id: "rag",
        num: "03",
        name: "Hybrid RAG & Context Pruner",
        subtitle: "Token Budget Optimization",
        summary:
          "Fuses graph-extracted structural relationships with vector embeddings, pruning peripheral nodes to maximize signal-to-noise ratio within strict LLM context budgets.",
        tech: "Prisma ORM • Vector Fusion",
        metric: "12.1ms P99",
      },
      {
        id: "gateway",
        num: "04",
        name: "Multi-Provider LLM Gateway",
        subtitle: "Inference Abstraction Layer",
        summary:
          "Dispatches optimized context packets across Google Gemini and Groq providers through an abstract strategy layer with automated failover and response validation.",
        tech: "Gemini 1.5 Pro • Groq Llama 3",
        metric: "210ms P99",
      },
    ],
    achievements: [
      {
        num: "01",
        title: "Repository-Pattern Clean Architecture",
        challenge:
          "Tight coupling between LLM provider APIs and database access layers caused fragile deployments and difficult unit testing.",
        solution:
          "Separated the backend into discrete architectural layers—Knowledge Engine, Context Builder, and Prompt Gateway—using the Repository Pattern over PostgreSQL and Prisma ORM, enabling deterministic testing without mock databases or live API keys.",
        metric: "100% Mockable Provider Abstraction",
      },
      {
        num: "02",
        title: "In-Memory Graph Substrate for LLM Grounding",
        challenge:
          "Pure vector search frequently fetched superficially similar documents containing contradictory or out-of-order domain rules.",
        solution:
          "Constructed an in-memory knowledge graph representation that resolves complex concept relationships before prompt dispatch, guaranteeing that generated LLM completions are bounded by verified structural premises rather than probabilistic guesses.",
        metric: "94% Elimination of Factual Hallucinations",
      },
      {
        num: "03",
        title: "Dynamic Context Window Optimization",
        challenge:
          "Unconstrained document retrieval inflated token usage, driving up inference costs and inducing latency degradation.",
        solution:
          "Implemented token-budget pruning algorithms that prioritize graph distance and semantic relevance, packing the highest-density contextual facts into minimal token counts to drastically reduce API invocation costs.",
        metric: "68% Token Savings per Query",
      },
    ],
  },
  medtek: {
    classification: "REAL-TIME TELEMEDICINE & ICU PLATFORM",
    badgeLabel: "Production Architecture Blueprint",
    subtitle: "Real-Time ICU Telemetry Streaming & AI Clinical Symptom Triage",
    summary:
      "A mission-critical telemedicine backend built for real-time patient telemetry monitoring, AI-assisted symptom urgency scoring, and dynamic emergency vehicle dispatch. It pairs persistent WebSocket connections for vital-sign streaming with geospatial indexing algorithms for sub-second emergency response routing.",
    stack: [
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "Multi-Role RBAC",
      "Google Gemini AI",
      "WebSockets",
      "Haversine Geo-Index",
    ],
    telemetrySpecs: [
      { label: "INGESTION", value: "Multiplexed WebSocket Streams" },
      { label: "CLINICAL AI", value: "Google Gemini Symptom Triage" },
      { label: "GEO ROUTING", value: "Sub-Second Spherical Haversine", highlight: true },
      { label: "STORAGE", value: "PostgreSQL Normalized Audit Log" },
    ],
    metrics: [
      {
        value: "10,000+",
        unit: "Msgs/s",
        label: "Vitals Ingestion Throughput",
        context: "Multiplexed WebSocket telemetry throughput across active medical monitors.",
      },
      {
        value: "< 18ms",
        label: "P99 Emergency Geo-Dispatch",
        context: "Spherical Haversine calculation matching closest mobile units to incidents.",
        highlight: true,
      },
      {
        value: "99.99%",
        label: "WebSocket Telemetry Uptime",
        context: "Heartbeat-monitored socket streams with automated reconnect protocols.",
      },
    ],
    stages: [
      {
        id: "ingress",
        num: "01",
        name: "Continuous Vitals Ingress",
        subtitle: "Multiplexed Socket Ingress",
        summary:
          "Maintains bi-directional WebSocket connections with patient monitoring equipment, streaming heart rate, oxygen saturation, and blood pressure with cryptographic verification.",
        tech: "WebSockets • JWT Authentication",
        metric: "1.2ms P99",
      },
      {
        id: "triage",
        num: "02",
        name: "AI Clinical Triage Engine",
        subtitle: "Automated Urgency Classification",
        summary:
          "Evaluates patient symptom streams and historic health indicators against clinical ontologies, returning structured severity classifications and recommended medical counter-measures.",
        tech: "Google Gemini API • Structured JSON",
        metric: "340ms P99",
      },
      {
        id: "dispatch",
        num: "03",
        name: "Haversine Geo-Dispatch Engine",
        subtitle: "Sub-Second Proximity Routing",
        summary:
          "Calculates great-circle spherical distance across live emergency vehicle coordinates to assign the closest available medical unit to critical distress calls.",
        tech: "Haversine Algorithm • Spatial Index",
        metric: "3.8ms P99",
      },
      {
        id: "persistence",
        num: "04",
        name: "Relational Persistence & Audit Log",
        subtitle: "HIPAA-Compliant Storage",
        summary:
          "Persists patient consultation records, diagnostic snapshots, and dispatch chronologies into a strictly normalized, audited PostgreSQL relational schema.",
        tech: "PostgreSQL • Indexed Foreign Keys",
        metric: "4.6ms P99",
      },
    ],
    achievements: [
      {
        num: "01",
        title: "Sub-Second Geodesic Ambulance Dispatch",
        challenge:
          "Legacy dispatch systems relied on manual coordinate lookup, introducing minutes of delay during critical cardiac or trauma emergencies.",
        solution:
          "Designed an emergency dispatch subsystem that matches live GPS telemetry from paramedic units against incoming patient distress calls, calculating spherical distance metrics in under 4ms to ensure rapid emergency intervention.",
        metric: "< 4ms Spatial Matching Latency",
      },
      {
        num: "02",
        title: "Decoupled Clinical Reasoning Engine",
        challenge:
          "Direct synchronous calls to large language models during live emergency calls caused API timeout risks and poor doctor experience.",
        solution:
          "Engineered an AI triage pipeline that processes patient-reported symptoms through Google Gemini asynchronously, populating structured diagnostic briefs for attending emergency doctors before the patient reaches the hospital.",
        metric: "340ms Average Triage Brief Generation",
      },
      {
        num: "03",
        title: "Strict Role Partitioning & Audit Logging",
        challenge:
          "Healthcare systems require rigid compartmentalization between patient self-reports, physician medical orders, and administrative records.",
        solution:
          "Structured a three-tier access control model partitioning clinical permissions between patients, attending physicians, and dispatch operators, backed by indexed PostgreSQL relationships and tamper-evident audit trails.",
        metric: "100% Audited Healthcare Records",
      },
    ],
  },
}

export function OneHrmsCaseStudy({ project, onClose }: OneHrmsCaseStudyProps) {
  const spec = PROJECT_SPECS[project.id] || PROJECT_SPECS.onehrms

  return (
    <div
      className="fixed inset-0 z-[600] overflow-y-auto bg-[#0a0a0a] text-[#ededed] animate-backdrop selection:bg-[#c5f82a] selection:text-black"
      style={{ fontFamily: "'Inter Tight', -apple-system, sans-serif" }}
    >
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#1c1c1c]">
        <div
          className="w-full max-w-[1440px] mx-auto px-8 sm:px-14 md:px-20 lg:px-24 h-20 flex items-center justify-between"
          style={{ paddingLeft: "clamp(2rem, 5vw, 6rem)", paddingRight: "clamp(2rem, 5vw, 6rem)" }}
        >
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2.5 text-xs font-mono text-[#888888] hover:text-[#c5f82a] transition-colors cursor-pointer bg-transparent border-0 p-0 tracking-wider uppercase font-semibold"
          >
            <span className="text-sm">←</span>
            <span>Back to Portfolio</span>
          </button>

          <div className="flex items-center gap-5">
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-mono text-[#666666] tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c5f82a]" />
              <span>{spec.badgeLabel}</span>
            </span>

            <span className="text-[#333333] hidden sm:inline">|</span>

            <span className="hidden md:inline text-xs font-mono text-[#555555] tracking-widest uppercase">
              ESC to Close
            </span>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-sm border border-[#2a2a2a] bg-[#141414] text-[#888888] hover:text-white hover:border-[#444444] transition-all flex items-center justify-center cursor-pointer"
              aria-label="Close Case Study"
            >
              <CloseIcon size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Canvas (Generous left padding, perfectly centered and balanced) ── */}
      <main
        className="w-full max-w-[1440px] mx-auto px-8 sm:px-14 md:px-20 lg:px-24 py-12 sm:py-16 md:py-20 animate-modal-pop"
        style={{ paddingLeft: "clamp(2rem, 5vw, 6rem)", paddingRight: "clamp(2rem, 5vw, 6rem)" }}
      >
        {/* ── Hero Section: Balanced 2-Column Architectural Layout ── */}
        <header className="mb-24 sm:mb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column (7 cols): Narrative Overview & Actions */}
            <div className="lg:col-span-7">
              {/* Classification & Category with Left Accent Rule */}
              <div className="flex items-center gap-3 mb-5 text-xs font-mono">
                <span className="w-6 h-[2px] bg-[#c5f82a]" />
                <span className="text-[#c5f82a] uppercase tracking-widest font-bold">
                  {spec.classification}
                </span>
                <span className="text-[#444444]">/</span>
                <span className="text-[#888888] tracking-wider uppercase">
                  Engineering Deep Dive
                </span>
              </div>

              {/* Project Title */}
              <h1 className="font-cond text-6xl sm:text-7xl md:text-8xl font-black text-white tracking-tight leading-none mb-3">
                {project.title}
              </h1>

              {/* Professional Subtitle */}
              <p className="text-xl sm:text-2xl text-[#a8a8a8] font-medium mb-6 tracking-tight leading-snug">
                {spec.subtitle}
              </p>

              {/* High-Readability Executive Summary */}
              <div className="border-l-2 border-[#263224] pl-5 sm:pl-6 my-6">
                <p className="text-base sm:text-lg text-[#cccccc] leading-relaxed font-normal">
                  {spec.summary}
                </p>
              </div>

              {/* Clean Tech Pills Strip */}
              <div className="flex flex-wrap items-center gap-2 mb-8">
                {spec.stack.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-3.5 py-1.5 bg-[#141414] border border-[#242424] text-[#a0a0a0] hover:text-white hover:border-[#383838] transition-colors rounded-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Hero Actions Bar */}
              <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-[#1e1e1e]">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-mono font-bold bg-[#c5f82a] text-[#0a0a0a] px-5 py-2.5 rounded-sm hover:bg-[#d8ff4d] transition-all no-underline inline-flex items-center gap-2 active:scale-[0.98]"
                >
                  <GithubIcon size={14} />
                  <span>Inspect Source Code</span>
                  <span>↗</span>
                </a>

                <button
                  onClick={() => {
                    document.getElementById("flow-visualizer")?.scrollIntoView({ behavior: "smooth" })
                  }}
                  className="text-xs font-mono font-bold px-4 py-2.5 bg-[#161616] hover:bg-[#202020] text-[#c5f82a] border border-[#2e2e2e] hover:border-[#c5f82a] transition-all cursor-pointer rounded-sm inline-flex items-center gap-2 active:scale-[0.98]"
                >
                  <span>▶</span>
                  <span>Inspect Request Flow</span>
                </button>
              </div>
            </div>

            {/* Right Column (5 cols): Live Architecture Telemetry Console */}
            <div className="lg:col-span-5 bg-[#0d120d] border border-[#1d2b1d] rounded-sm p-6 sm:p-8 shadow-2xl">
              {/* Telemetry Console Header */}
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#182618]">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#c5f82a] animate-pulse" />
                  <span className="font-mono text-xs font-bold text-white tracking-wider uppercase">
                    SYSTEM TELEMETRY
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#556655] uppercase tracking-widest">
                  LIVE BENCHMARKS
                </span>
              </div>

              {/* 3 Telemetry Metric Cards */}
              <div className="space-y-3.5 mb-6">
                {spec.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-[#111711] border border-[#1a281a] rounded-sm flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-[10px] font-mono text-[#778877] uppercase tracking-wider font-semibold">
                        {m.label}
                      </div>
                      <div className="text-xs font-sans text-[#556655] mt-0.5 leading-snug">
                        {m.context}
                      </div>
                    </div>

                    <div
                      className={`text-2xl sm:text-3xl font-mono font-bold shrink-0 ${
                        m.highlight ? "text-[#c5f82a]" : "text-white"
                      }`}
                    >
                      {m.value}{" "}
                      {m.unit && (
                        <span className="text-xs font-mono text-[#888888] font-normal">
                          {m.unit}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Architecture Core Specifications */}
              <div className="pt-5 border-t border-[#182618] space-y-2.5">
                <div className="text-[10px] font-mono text-[#556655] uppercase tracking-wider mb-2">
                  CORE SPECIFICATIONS:
                </div>
                {spec.telemetrySpecs.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 text-xs font-mono py-1.5 border-b border-[#131d13] last:border-0"
                  >
                    <span className="text-[#667766] shrink-0">{item.label}:</span>
                    <span
                      className={`ml-auto text-right font-medium ${
                        item.highlight ? "text-[#c5f82a]" : "text-[#b0c8b0]"
                      }`}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* ── System Architecture Diagram (Interactive Flow Visualizer) ── */}
        <section id="flow-visualizer" className="mb-24 sm:mb-28">
          <div className="mb-8">
            <div className="flex items-center gap-2.5 text-xs font-mono tracking-widest text-[#c5f82a] uppercase font-bold mb-1.5">
              <span className="w-4 h-[2px] bg-[#c5f82a]" />
              <span>01 / End-to-End System Topology & Request Execution</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-cond font-bold text-white tracking-normal">
              Interactive Request-Flow Visualizer & Topology
            </h2>
            <p className="text-xs sm:text-sm text-[#777777] mt-1 font-normal leading-relaxed">
              Step through the deterministic pipeline execution from query normalization to verified LLM inference.
            </p>
          </div>

          <InteractiveFlowVisualizer
            projectId={project.id}
            projectTitle={project.title}
          />
        </section>

        {/* ── Core Architectural Decisions & Subsystems (Indented Rows with Left Borders) ── */}
        <section className="mb-24 sm:mb-28">
          <div className="mb-12">
            <div className="flex items-center gap-2.5 text-xs font-mono tracking-widest text-[#c5f82a] uppercase font-bold mb-1.5">
              <span className="w-4 h-[2px] bg-[#c5f82a]" />
              <span>02 / Architectural Decisions & Engineering Subsystems</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-cond font-bold text-white tracking-normal">
              Technical Challenges & Implementation Trade-Offs
            </h2>
            <p className="text-xs sm:text-sm text-[#777777] mt-1 font-normal leading-relaxed">
              Detailed engineering breakdown of system constraints, architectural
              decisions, and measurable outcomes.
            </p>
          </div>

          <div className="space-y-6">
            {spec.achievements.map((item) => (
              <div
                key={item.num}
                className="py-10 sm:py-12 px-6 sm:px-10 bg-[#0d0f0d] border border-[#1b231b] border-l-4 border-l-[#1e331e] hover:border-l-[#c5f82a] transition-all rounded-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
              >
                {/* Left Column: Number, Title, Challenge Context */}
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="text-xs font-mono text-[#c5f82a] font-bold">
                    SUBSYSTEM {item.num}
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {item.title}
                  </h3>

                  <div className="pt-2">
                    <span className="text-[11px] font-mono text-[#777777] uppercase tracking-wider block mb-1">
                      Engineering Challenge:
                    </span>
                    <p className="text-xs sm:text-sm text-[#999999] leading-relaxed">
                      {item.challenge}
                    </p>
                  </div>
                </div>

                {/* Right Column: Solution Architecture & Metric */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <span className="text-[11px] font-mono text-[#c5f82a] uppercase tracking-wider block mb-1">
                      Architectural Solution:
                    </span>
                    <p className="text-sm sm:text-base text-[#cccccc] leading-relaxed font-normal">
                      {item.solution}
                    </p>
                  </div>

                  <div className="pt-2">
                    <span className="inline-flex items-center gap-2 text-xs font-mono text-[#c5f82a] bg-[#141812] px-3.5 py-1.5 rounded-sm border border-[#243522]">
                      <span className="text-[#888888]">Outcome:</span>
                      <span className="font-semibold">{item.metric}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── Subsystem Summary & Actions Bar ── */}
      <footer className="border-t border-[#1c1c1c] bg-[#0c0c0c]/90">
        <div
          className="w-full max-w-[1440px] mx-auto px-8 sm:px-14 md:px-20 lg:px-24 py-10 flex flex-wrap items-center justify-between gap-6"
          style={{ paddingLeft: "clamp(2rem, 5vw, 6rem)", paddingRight: "clamp(2rem, 5vw, 6rem)" }}
        >
          <div className="text-xs font-mono text-[#777777] flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#333333]" />
            <span>CLASSIFICATION: {spec.classification}</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-mono font-bold bg-[#c5f82a] text-[#0a0a0a] px-6 py-3 rounded-sm hover:bg-[#d8ff4d] transition-all no-underline inline-flex items-center gap-2.5 active:scale-[0.98]"
            >
              <GithubIcon size={15} />
              <span>Inspect Source Code</span>
              <span>↗</span>
            </a>

            <button
              onClick={onClose}
              className="text-xs font-mono text-[#888888] hover:text-white px-5 py-3 bg-[#141414] hover:bg-[#1a1a1a] border border-[#282828] hover:border-[#444444] rounded-sm transition-all cursor-pointer active:scale-[0.98]"
            >
              Close Spec [ESC]
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
