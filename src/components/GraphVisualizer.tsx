import React, { useState, useEffect, useRef } from "react"
import {
  LayersIcon,
  BoltIcon,
  ServerIcon,
  CheckIcon,
  CopyIcon,
  TerminalIcon,
  ShieldIcon,
  DatabaseIcon,
  FileCodeIcon,
} from "./Icons"

export interface ArchitectureNode {
  id: string
  stageNum: string
  label: string
  sublabel: string
  detail: string
  tech: string
  latency: string
  throughput: string
  cacheHit: string
  status: "ONLINE" | "OPTIMAL" | "ACTIVE"
  payload: Record<string, any>
}

const ARCHITECTURE_STAGES: ArchitectureNode[] = [
  {
    id: "ingress",
    stageNum: "01",
    label: "CLIENT INGRESS",
    sublabel: "HTTP/2 & WebSocket Gateway",
    detail: "Validates incoming user query & claims",
    tech: "Node.js • Express • JWT",
    latency: "2.1ms",
    throughput: "2,400 QPS",
    cacheHit: "99.1%",
    status: "OPTIMAL",
    payload: {
      endpoint: "/api/v1/reasoning/query",
      protocol: "HTTP/2",
      auth: "Bearer JWT (claims validated)",
      rate_limit: "100 req/min (0% throttled)",
    },
  },
  {
    id: "extractor",
    stageNum: "02",
    label: "CONCEPT EXTRACTOR",
    sublabel: "NER & Intent Analysis",
    detail: "Deconstructs natural language into target concepts",
    tech: "Regex Tokenizer • Entity Parser",
    latency: "7.8ms",
    throughput: "2,100 QPS",
    cacheHit: "94.6%",
    status: "OPTIMAL",
    payload: {
      extracted_entities: ["Tenant_Policy", "RBAC_Hierarchy", "DataAccessRule"],
      intent_classification: "DEPENDENCY_RESOLUTION",
      token_count: 42,
    },
  },
  {
    id: "graph_engine",
    stageNum: "03A",
    label: "KNOWLEDGE GRAPH",
    sublabel: "BFS / DFS Traversal Engine",
    detail: "Resolves entity dependencies across multi-hop edges",
    tech: "In-Memory Adjacency • Graph Traversal",
    latency: "14.2ms",
    throughput: "1,850 QPS",
    cacheHit: "97.8%",
    status: "OPTIMAL",
    payload: {
      algorithm: "Breadth-First Search (BFS)",
      max_depth: 3,
      visited_nodes: 14,
      resolved_edges: 22,
      cycle_detected: false,
      traversal_path: ["Tenant", "Roles", "Permissions", "AuditLog"],
    },
  },
  {
    id: "vector_store",
    stageNum: "03B",
    label: "DUAL-INDEX VECTOR",
    sublabel: "pgvector Semantic Search",
    detail: "Cosine similarity retrieval on high-dimensional chunks",
    tech: "PostgreSQL • pgvector • HNSW",
    latency: "19.5ms",
    throughput: "1,200 QPS",
    cacheHit: "91.2%",
    status: "OPTIMAL",
    payload: {
      index_type: "HNSW (m=16, ef_construction=64)",
      dimension: 1536,
      metric: "Cosine Distance",
      top_k: 5,
      similarity_threshold: 0.85,
    },
  },
  {
    id: "context_buffer",
    stageNum: "04",
    label: "HYBRID SYNTHESIS",
    sublabel: "Context Engineering Buffer",
    detail: "Fuses graph dependencies with semantic vector chunks",
    tech: "Token Pruning • Reranker",
    latency: "9.3ms",
    throughput: "1,600 QPS",
    cacheHit: "98.4%",
    status: "OPTIMAL",
    payload: {
      graph_context_tokens: 620,
      vector_context_tokens: 800,
      dedup_ratio: "24.5% pruned",
      final_prompt_tokens: 1420,
    },
  },
  {
    id: "llm_provider",
    stageNum: "05",
    label: "LLM INFERENCE",
    sublabel: "Multi-Provider Provider Layer",
    detail: "Dynamic fallback between Gemini 1.5 & Groq Llama-3",
    tech: "Groq Llama-3 • Gemini 1.5 Pro",
    latency: "280ms",
    throughput: "850 QPS",
    cacheHit: "88.0%",
    status: "OPTIMAL",
    payload: {
      primary_provider: "Groq (Llama-3-70b-versatile)",
      fallback_provider: "Google Gemini 1.5 Pro",
      temperature: 0.2,
      stream: true,
      time_to_first_token: "110ms",
    },
  },
]

interface GraphVisualizerProps {
  projectTitle?: string
}

export function GraphVisualizer({
  projectTitle = "Noesis AI",
}: GraphVisualizerProps) {
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode>(
    ARCHITECTURE_STAGES[2], // Default to Knowledge Graph
  )
  const [activeStageId, setActiveStageId] = useState<string | null>(null)
  const [isTraversing, setIsTraversing] = useState(false)
  const [traversalType, setTraversalType] = useState<"BFS" | "DFS">("BFS")
  const [logs, setLogs] = useState<string[]>([
    "[00:00.000] SYSTEM: Knowledge Graph topology initialized & telemetry active.",
    "[00:00.015] KERNEL: Adjacency list verified • 14 concepts loaded into memory.",
  ])
  const [copied, setCopied] = useState(false)
  const logContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight
    }
  }, [logs])

  const runTraversal = (type: "BFS" | "DFS") => {
    if (isTraversing) return
    setIsTraversing(true)
    setTraversalType(type)
    setSelectedNode(ARCHITECTURE_STAGES[0])

    const sequence = [
      {
        node: ARCHITECTURE_STAGES[0],
        log: `[00:00.012] INGRESS: Client query received -> "Resolve multi-tenant authorization policy graph"`,
      },
      {
        node: ARCHITECTURE_STAGES[1],
        log: `[00:00.028] EXTRACTOR: Concept extraction complete -> 3 entity targets identified`,
      },
      {
        node: ARCHITECTURE_STAGES[2],
        log: `[00:00.046] ${type}: Traversing knowledge graph dependencies (${type} depth=3) -> 14 nodes resolved`,
      },
      {
        node: ARCHITECTURE_STAGES[3],
        log: `[00:00.068] VECTOR: Executed dual-index cosine retrieval -> top-5 embeddings fetched (0.91 similarity)`,
      },
      {
        node: ARCHITECTURE_STAGES[4],
        log: `[00:00.089] CONTEXT: Hybrid assembly & token deduplication -> pruned 24.5% redundant tokens`,
      },
      {
        node: ARCHITECTURE_STAGES[5],
        log: `[00:00.298] SYNTHESIS: LLM stream verified • Status 200 OK • End-to-end latency: 298ms`,
      },
    ]

    setLogs((prev) => [...prev, `--- INITIATING ${type} TRAVERSAL RUN ---`])

    let index = 0
    const interval = setInterval(() => {
      if (index < sequence.length) {
        const item = sequence[index]
        setActiveStageId(item.node.id)
        setSelectedNode(item.node)
        setLogs((prev) => [...prev, item.log])
        index++
      } else {
        clearInterval(interval)
        setIsTraversing(false)
        setActiveStageId(null)
        setLogs((prev) => [
          ...prev,
          `--- ${type} PIPELINE COMPLETED [STATUS 200 OK] ---`,
        ])
      }
    }, 650)
  }

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(selectedNode.payload, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="w-full bg-[#090d09] border border-[#1e301e] rounded-sm overflow-hidden mb-8 shadow-2xl">
      {/* ── Single Unified Header & Action Toolbar ── */}
      <div className="px-5 py-3.5 bg-[#0e150e] border-b border-[#1b2b1b] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#c5f82a] animate-pulse" />
          <span className="font-mono text-xs font-bold text-white tracking-widest uppercase">
            ARCHITECTURE DATAFLOW // KNOWLEDGE GRAPH ENGINE
          </span>
          <span className="text-[10px] font-mono text-[#778877] px-2 py-0.5 bg-[#142014] border border-[#233523] rounded-xs font-semibold">
            {projectTitle}
          </span>
        </div>

        {/* Traversal Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => runTraversal("BFS")}
            disabled={isTraversing}
            className={`font-mono text-xs font-bold px-3.5 py-1.5 transition-all cursor-pointer flex items-center gap-1.5 rounded-xs ${
              isTraversing && traversalType === "BFS"
                ? "bg-[#c5f82a] text-[#0a0a0a]"
                : "bg-[#142214] text-[#c5f82a] hover:bg-[#c5f82a] hover:text-[#0a0a0a] border border-[#284028]"
            } disabled:opacity-50`}
          >
            <span>▶</span>
            <span>RUN BFS TRAVERSAL</span>
          </button>

          <button
            onClick={() => runTraversal("DFS")}
            disabled={isTraversing}
            className={`font-mono text-xs font-bold px-3.5 py-1.5 transition-all cursor-pointer flex items-center gap-1.5 rounded-xs ${
              isTraversing && traversalType === "DFS"
                ? "bg-[#c5f82a] text-[#0a0a0a]"
                : "bg-[#142214] text-[#c5f82a] hover:bg-[#c5f82a] hover:text-[#0a0a0a] border border-[#284028]"
            } disabled:opacity-50`}
          >
            <span>▶</span>
            <span>RUN DFS</span>
          </button>
        </div>
      </div>

      {/* ── High-Craft Architecture Pipeline Board ── */}
      <div className="p-4 sm:p-6 bg-[#060906] border-b border-[#1b2b1b] overflow-x-auto">
        <div className="min-w-[860px]">
          {/* 4-Stage Architectural Flow Grid */}
          <div className="grid grid-cols-12 gap-3.5 items-stretch relative">
            {/* Stage 1: Ingress (2 cols) */}
            <div className="col-span-2 flex flex-col justify-center">
              <StageCard
                node={ARCHITECTURE_STAGES[0]}
                isSelected={selectedNode.id === ARCHITECTURE_STAGES[0].id}
                isActive={activeStageId === ARCHITECTURE_STAGES[0].id}
                onClick={() => setSelectedNode(ARCHITECTURE_STAGES[0])}
                icon={<ServerIcon size={16} />}
              />
            </div>

            {/* Conduit Arrow */}
            <div className="col-span-1 flex items-center justify-center">
              <ConduitArrow isTraversing={isTraversing} />
            </div>

            {/* Stage 2: Concept Extractor (2 cols) */}
            <div className="col-span-2 flex flex-col justify-center">
              <StageCard
                node={ARCHITECTURE_STAGES[1]}
                isSelected={selectedNode.id === ARCHITECTURE_STAGES[1].id}
                isActive={activeStageId === ARCHITECTURE_STAGES[1].id}
                onClick={() => setSelectedNode(ARCHITECTURE_STAGES[1])}
                icon={<FileCodeIcon size={16} />}
              />
            </div>

            {/* Split Conduit */}
            <div className="col-span-1 flex items-center justify-center">
              <ConduitArrow isTraversing={isTraversing} isSplit />
            </div>

            {/* Stage 3: Dual Reasoning Core (Stacked 3 cols) */}
            <div className="col-span-3 flex flex-col gap-2.5 justify-center">
              {/* Top: Knowledge Graph */}
              <StageCard
                node={ARCHITECTURE_STAGES[2]}
                isSelected={selectedNode.id === ARCHITECTURE_STAGES[2].id}
                isActive={activeStageId === ARCHITECTURE_STAGES[2].id}
                onClick={() => setSelectedNode(ARCHITECTURE_STAGES[2])}
                icon={<LayersIcon size={16} />}
                highlight
              />
              {/* Bottom: Vector DB */}
              <StageCard
                node={ARCHITECTURE_STAGES[3]}
                isSelected={selectedNode.id === ARCHITECTURE_STAGES[3].id}
                isActive={activeStageId === ARCHITECTURE_STAGES[3].id}
                onClick={() => setSelectedNode(ARCHITECTURE_STAGES[3])}
                icon={<DatabaseIcon size={16} />}
              />
            </div>

            {/* Merge Conduit */}
            <div className="col-span-1 flex items-center justify-center">
              <ConduitArrow isTraversing={isTraversing} isMerge />
            </div>

            {/* Stage 4 & 5: Context Synthesis & LLM Inference (3 cols stacked) */}
            <div className="col-span-2 flex flex-col gap-2.5 justify-center">
              <StageCard
                node={ARCHITECTURE_STAGES[4]}
                isSelected={selectedNode.id === ARCHITECTURE_STAGES[4].id}
                isActive={activeStageId === ARCHITECTURE_STAGES[4].id}
                onClick={() => setSelectedNode(ARCHITECTURE_STAGES[4])}
                icon={<BoltIcon size={16} />}
              />
              <StageCard
                node={ARCHITECTURE_STAGES[5]}
                isSelected={selectedNode.id === ARCHITECTURE_STAGES[5].id}
                isActive={activeStageId === ARCHITECTURE_STAGES[5].id}
                onClick={() => setSelectedNode(ARCHITECTURE_STAGES[5])}
                icon={<ShieldIcon size={16} />}
              />
            </div>
          </div>
        </div>

        {/* Board Status Footer */}
        <div className="mt-4 pt-3 border-t border-[#142014] flex items-center justify-between text-[11px] font-mono text-[#667766]">
          <span>
            ⚡ CLICK ANY ARCHITECTURAL STAGE TO INSPECT TELEMETRY & RAW PAYLOAD
          </span>
          <span className="text-emerald-400 font-bold">● SYSTEM READY</span>
        </div>
      </div>

      {/* ── Lower Split: Node Telemetry & Kernel Execution Logs ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#1a281a] bg-[#090d09]">
        {/* Left: Active Node Telemetry Card (7 cols) */}
        <div className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[10px] text-[#c5f82a] font-bold px-2 py-0.5 bg-[#142214] border border-[#284028] rounded-xs uppercase">
                STAGE {selectedNode.stageNum} // TELEMETRY
              </span>
              <span className="font-mono text-sm font-bold text-white uppercase tracking-wider">
                {selectedNode.label}
              </span>
            </div>

            <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping" />
              STATUS: {selectedNode.status}
            </span>
          </div>

          {/* Metric Trio */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-[#0f170f] border border-[#1e2e1e] p-3 rounded-xs">
              <div className="text-[10px] font-mono text-[#778877] uppercase tracking-wider mb-1">
                P99 LATENCY
              </div>
              <div className="text-base font-mono font-bold text-[#c5f82a]">
                {selectedNode.latency}
              </div>
            </div>
            <div className="bg-[#0f170f] border border-[#1e2e1e] p-3 rounded-xs">
              <div className="text-[10px] font-mono text-[#778877] uppercase tracking-wider mb-1">
                THROUGHPUT
              </div>
              <div className="text-base font-mono font-bold text-white">
                {selectedNode.throughput}
              </div>
            </div>
            <div className="bg-[#0f170f] border border-[#1e2e1e] p-3 rounded-xs">
              <div className="text-[10px] font-mono text-[#778877] uppercase tracking-wider mb-1">
                CACHE HIT RATIO
              </div>
              <div className="text-base font-mono font-bold text-emerald-400">
                {selectedNode.cacheHit}
              </div>
            </div>
          </div>

          {/* Live Node Payload Drawer */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-[#889988] tracking-widest uppercase font-semibold">
                // RAW NODE SPECIFICATION & ACTIVE PAYLOAD
              </span>
              <button
                onClick={handleCopyPayload}
                className="text-[11px] font-mono text-[#889988] hover:text-[#c5f82a] flex items-center gap-1.5 cursor-pointer transition-colors px-2 py-0.5 border border-[#1c2a1c] hover:border-[#c5f82a] bg-[#0c120c]"
              >
                {copied ? (
                  <CheckIcon size={12} style={{ color: "#10b981" }} />
                ) : (
                  <CopyIcon size={12} />
                )}
                <span>{copied ? "COPIED" : "COPY JSON"}</span>
              </button>
            </div>

            <pre className="bg-[#050805] border border-[#192619] p-3.5 text-xs font-mono text-[#aaccaa] overflow-x-auto rounded-xs leading-relaxed max-h-[170px]">
              {JSON.stringify(selectedNode.payload, null, 2)}
            </pre>
          </div>
        </div>

        {/* Right: Kernel Execution Logs (5 cols) */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between bg-[#070b07]">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#162416]">
              <span className="text-[11px] font-mono text-[#c5f82a] font-bold tracking-widest uppercase flex items-center gap-2">
                <TerminalIcon size={13} />
                KERNEL EXECUTION LOGS
              </span>
              <button
                onClick={() =>
                  setLogs([
                    "[00:00.000] LOGS FLUSHED • READY FOR NEXT TRAVERSAL",
                  ])
                }
                className="text-[10px] font-mono text-[#667766] hover:text-[#c5f82a] cursor-pointer"
              >
                CLEAR
              </button>
            </div>

            <div
              ref={logContainerRef}
              className="font-mono text-xs text-[#779977] space-y-1.5 overflow-y-auto max-h-[220px] pr-2 scrollbar-thin"
              style={{ lineHeight: "1.5" }}
            >
              {logs.map((log, i) => (
                <div
                  key={i}
                  className={`leading-tight ${
                    log.includes("COMPLETED") || log.includes("200 OK")
                      ? "text-[#c5f82a] font-bold"
                      : log.includes("INITIATING")
                        ? "text-white font-bold"
                        : ""
                  }`}
                >
                  {log}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#142014] flex items-center justify-between text-[10px] font-mono text-[#556655]">
            <span>ENGINE: NODE.JS v20 • ESM</span>
            <span>STATUS: 0 ERRORS</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Individual Stage Card with Full Text & Proper Padding ── */
function StageCard({
  node,
  isSelected,
  isActive,
  onClick,
  icon,
  highlight = false,
}: {
  node: ArchitectureNode
  isSelected: boolean
  isActive: boolean
  onClick: () => void
  icon: React.ReactNode
  highlight?: boolean
}) {
  return (
    <div
      onClick={onClick}
      className={`p-3.5 rounded-xs border cursor-pointer transition-all duration-200 select-none relative ${
        isActive
          ? "bg-[#c5f82a] text-[#0a0a0a] scale-102 shadow-[0_0_20px_#c5f82a] border-white"
          : isSelected
            ? "bg-[#111c11] text-white border-[#c5f82a] shadow-[0_0_15px_rgba(197,248,42,0.25)]"
            : highlight
              ? "bg-[#0b120b] border-[#2a452a] hover:border-[#c5f82a]/70 text-[#ddd]"
              : "bg-[#0b100b] border-[#1d2d1d] hover:border-[#c5f82a]/60 text-[#bbb]"
      }`}
    >
      {/* Top Meta Line */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isActive || isSelected ? "bg-[#c5f82a]" : "bg-[#446644]"
            }`}
          />
          <span
            className={`font-mono text-[9px] font-bold tracking-widest ${
              isActive ? "text-[#0a0a0a]" : "text-[#c5f82a]"
            }`}
          >
            STAGE {node.stageNum}
          </span>
        </div>

        <span
          className={`font-mono text-[10px] font-semibold ${
            isActive ? "text-[#0a0a0a]" : "text-[#778877]"
          }`}
        >
          {node.latency}
        </span>
      </div>

      {/* Main Title & Subtitle */}
      <div className="flex items-start gap-2 mb-1.5">
        <div
          className={`shrink-0 mt-0.5 ${
            isActive ? "text-[#0a0a0a]" : "text-[#c5f82a]"
          }`}
        >
          {icon}
        </div>
        <div
          className={`font-mono font-bold text-xs leading-snug uppercase ${
            isActive ? "text-[#0a0a0a]" : "text-white"
          }`}
        >
          {node.label}
        </div>
      </div>

      <div
        className={`font-mono text-[10.5px] leading-tight mb-2 ${
          isActive ? "text-[#222]" : "text-[#889988]"
        }`}
      >
        {node.sublabel}
      </div>

      {/* Tech Pill */}
      <div className="pt-2 border-t border-[#182618]/70 flex items-center justify-between text-[9px] font-mono">
        <span className={isActive ? "text-[#333]" : "text-[#556655]"}>
          {node.tech}
        </span>
        <span
          className={`font-bold ${
            isActive ? "text-[#0a0a0a]" : "text-emerald-400"
          }`}
        >
          {node.throughput}
        </span>
      </div>
    </div>
  )
}

/* ── Conduit Arrow with Pulse Animation ── */
function ConduitArrow({
  isTraversing,
  isSplit,
  isMerge,
}: {
  isTraversing: boolean
  isSplit?: boolean
  isMerge?: boolean
}) {
  return (
    <div className="w-full flex items-center justify-center relative">
      <div className="h-[2px] w-full bg-[#1e301e] relative overflow-hidden">
        {isTraversing && (
          <div className="absolute inset-0 bg-[#c5f82a] animate-pulse" />
        )}
      </div>
      <span
        className={`font-mono text-xs font-bold px-1 ${
          isTraversing ? "text-[#c5f82a]" : "text-[#334833]"
        }`}
      >
        {isSplit ? "⇉" : isMerge ? "⇶" : "→"}
      </span>
    </div>
  )
}
