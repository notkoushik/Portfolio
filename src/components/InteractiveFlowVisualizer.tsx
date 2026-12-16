import React, { useState, useEffect, useId, useRef } from "react"
import {
  CheckIcon,
  TerminalIcon,
  FileTextIcon,
  FileCheckIcon,
  TargetIcon,
  BuildingIcon,
  NetworkGraphIcon,
  CpuChipIcon,
  DatabaseIcon,
  ShieldIcon,
  UsersIcon,
  SettingsIcon,
  ServerIcon,
} from "./Icons"

export interface FlowStage {
  id: string
  num: string
  title: string
  subtitle: string
  metric: string
  input: string
  process: string
  output: string
  payload: {
    type: string
    content: string
    meta: string
  }
}

interface InteractiveFlowVisualizerProps {
  projectId: string
  projectTitle: string
}

interface StageMicroNodes {
  stage1: Array<{
    label: string
    icon: "file" | "graph" | "target" | "server" | "shield" | "check" | "settings"
  }>
  stage2: {
    top: { label: string; icon: "building" | "server" | "file" }
    left: { label: string; icon: "users" | "settings" | "graph" }
    right: { label: string; icon: "shield" | "target" | "check" }
    center: { label: string; icon: "graph" | "cpu" }
  }
  stage3: {
    top: { label: string; icon: "database" | "server" | "file" }
    bottom: { label: string; icon: "graph" | "settings" | "shield" }
    fusion: { label: string; icon: "file" | "target" | "check" }
  }
  stage4: {
    inputs: [string, string, string]
    chipLabel: string
    chipSub: string
  }
}

interface BoardData {
  userQuery: {
    title: string
    text: string
  }
  stages: FlowStage[]
  microNodes: StageMicroNodes
  finalResponse: {
    title: string
    text: string
  }
  stores: Array<{
    name: string
    sub: string
    iconType: "doc" | "vector" | "graph" | "policy"
  }>
  logs: Array<{ stageIndex: number; text: string }>
}

const noesisAnswer = "RBAC strictly limits tenant access to isolated partition org_0x9f. User holds SecOps_Admin with verified ReadWrite privileges."

const BOARDS: Record<string, BoardData> = {
  noesis: {
    userQuery: {
      title: "USER QUERY",
      text: '"how does RBAC affect tenant access?"',
    },
    microNodes: {
      stage1: [
        { label: "Tokenizer", icon: "file" },
        { label: "Entity Extractor", icon: "graph" },
        { label: "Intent Classifier", icon: "target" },
      ],
      stage2: {
        top: { label: "Tenant Context", icon: "building" },
        left: { label: "Roles (SecOps)", icon: "users" },
        right: { label: "Permissions (RW)", icon: "shield" },
        center: { label: "Knowledge Graph", icon: "graph" },
      },
      stage3: {
        top: { label: "Vector Search", icon: "database" },
        bottom: { label: "Graph Retrieval", icon: "graph" },
        fusion: { label: "Context Fusion", icon: "file" },
      },
      stage4: {
        inputs: ["Context Assembly", "Policies & Rules", "Safety Checks"],
        chipLabel: "LLM",
        chipSub: "Llama 3 / Gemini",
      },
    },
    stages: [
      {
        id: "normalization",
        num: "01",
        title: "QUERY NORMALIZATION",
        subtitle: "Parse, tokenize and extract entities",
        metric: "1.8ms",
        input: "Raw User Query String",
        process: "Deterministic Tokenizer & Stopword Pruner",
        output: "Normalized Semantic Anchor Array",
        payload: {
          type: "RAW QUERY STRING ➔ SANITIZED TOKENS",
          content: 'Input: "how does RBAC affect tenant access in isolated environments?"\nParsed Anchors: ["Tenant_Policy", "RBAC_Hierarchy", "DataAccessRule"]',
          meta: "Encoding: UTF-8 • Intent: POLICY_QUERY • Stopwords Pruned: 4",
        },
      },
      {
        id: "traversal",
        num: "02",
        title: "DAG TRAVERSAL",
        subtitle: "Graph search and context retrieval",
        metric: "8.4ms",
        input: "Semantic Anchor Array",
        process: "Adjacency Matrix Graph Traversal",
        output: "Topological Dependency Subgraph",
        payload: {
          type: "ENTITY TOKENS & TRAVERSAL PATH",
          content: "ROOT[Tenant_Context: 0x9f] \n  └── RELATION[BelongsTo] ➔ NODE[Roles: SecOps_Admin] \n        └── PERM[HasScope] ➔ NODE[Permissions: Data_ReadWrite] \n              └── INVARIANT[Gate] ➔ SINK[Audit_Policy: STRICT_RLS]",
          meta: "Algorithm: In-Memory BFS • Visited: 14 nodes • Traversal Depth: 3 • Cycles: 0",
        },
      },
      {
        id: "rag",
        num: "03",
        title: "HYBRID RAG",
        subtitle: "Vector + graph search and rank context",
        metric: "32ms",
        input: "Dependency Subgraph + Dense Vectors",
        process: "Cosine Similarity & Context Pruning",
        output: "Pruned Context Payload",
        payload: {
          type: "PRUNED CONTEXT PAYLOAD",
          content: "Context Budget: 620 / 2048 tokens (-68% savings)\nBound Invariant: StrictTenantIsolation = True\nResolved Scope: ReadWrite[Granted], Delegation[Denied]\nVector Alignment: 0.91 Cosine Confidence",
          meta: "Vector Store: pgvector HNSW • Raw Tokens: 1,980 ➔ Pruned Tokens: 620 • Budget OK",
        },
      },
      {
        id: "gateway",
        num: "04",
        title: "LLM GATEWAY",
        subtitle: "Validate context and generate response",
        metric: "110ms",
        input: "Pruned Context + System Instruction",
        process: "Multi-Provider Strategy & Validation",
        output: "Validated Completion",
        payload: {
          type: "VALIDATED COMPLETION",
          content: `HTTP/2 200 OK [stream: complete]\nProvider: Groq Llama-3-70b-versatile (Fallback: Gemini 1.5 Pro)\nResult: "${noesisAnswer}"`,
          meta: "TTFT: 110ms • Total Latency: 210ms • Tokens Out: 142 • Grounding: 100%",
        },
      },
    ],
    finalResponse: {
      title: "FINAL RESPONSE",
      text: "Context-aware completion with citations",
    },
    stores: [
      { name: "DOCUMENT STORE", sub: "Notes, books, manuals", iconType: "doc" },
      { name: "VECTOR DB", sub: "Embeddings & chunks", iconType: "vector" },
      { name: "GRAPH DB", sub: "Concepts & relations", iconType: "graph" },
      { name: "POLICY STORE", sub: "Access control & safety rules", iconType: "policy" },
    ],
    logs: [
      { stageIndex: 0, text: "[00:00.040] INGRESS: Client request received -> parsing raw UTF-8 query string" },
      { stageIndex: 0, text: "[00:00.220] TOKENIZER: Regex pass complete • 8 semantic tokens isolated • 4 stopwords pruned" },
      { stageIndex: 1, text: "[00:02.500] GRAPH_DAG: In-memory BFS initialized at root node [Tenant_0x9f]" },
      { stageIndex: 1, text: "[00:03.200] ADJACENCY: Traversed 14 concept nodes • Depth=3 • Acyclic check: PASS" },
      { stageIndex: 2, text: "[00:05.100] HYBRID_RAG: Querying pgvector HNSW cosine index (Top-5 chunks fetched)" },
      { stageIndex: 2, text: "[00:06.000] PRUNER: Topological deduplication reduced context burn by 68% (620 tokens)" },
      { stageIndex: 3, text: "[00:07.500] GATEWAY: Dispatching context payload to Groq Llama-3-70b accelerator" },
      { stageIndex: 3, text: "[00:08.600] SYNTHESIS: Stream verified • 110ms TTFT • Status 200 OK • Hallucination: 0.0%" },
    ],
  },
  onehrms: {
    userQuery: {
      title: "USER QUERY",
      text: 'POST /attendance/punch {"emp_id": 88419}',
    },
    microNodes: {
      stage1: [
        { label: "HTTP Guard", icon: "server" },
        { label: "RLS Tenant Injector", icon: "shield" },
        { label: "JWT Decryptor", icon: "check" },
      ],
      stage2: {
        top: { label: "Enterprise Org", icon: "building" },
        left: { label: "Shift & Dept", icon: "users" },
        right: { label: "Auth Bitmask", icon: "shield" },
        center: { label: "RBAC Graph", icon: "graph" },
      },
      stage3: {
        top: { label: "Redis Cache", icon: "database" },
        bottom: { label: "Worker Stream", icon: "settings" },
        fusion: { label: "Job Dispatch", icon: "file" },
      },
      stage4: {
        inputs: ["Attendance Payload", "Biometric Hash", "GPS Radius (4.2m)"],
        chipLabel: "ZKTeco",
        chipSub: "TCP Socket Daemon",
      },
    },
    stages: [
      {
        id: "ingress",
        num: "01",
        title: "TENANT INGRESS & RLS",
        subtitle: "Validate JWT and inject RLS context",
        metric: "0.9ms",
        input: "Enterprise HTTP Request + JWT",
        process: "JWT Validation & SET LOCAL session_context",
        output: "Isolated Tenant Connection Context",
        payload: {
          type: "TENANT SESSION INJECTION",
          content: 'SET LOCAL app.current_tenant_id = "tenant_enterprise_01k9";\nSELECT * FROM employee_attendance WHERE clock_in >= CURRENT_DATE;',
          meta: "Protocol: HTTP/2 • Auth: Verified RS256 • Tenant Partition: Active",
        },
      },
      {
        id: "rbac",
        num: "02",
        title: "RBAC GRAPH RESOLUTION",
        subtitle: "In-memory authority & scope walk",
        metric: "14.2ms",
        input: "Isolated Tenant Connection",
        process: "Adjacency Matrix Role Inheritance Walk",
        output: "Computed Permission Bitmask",
        payload: {
          type: "INHERITED PERMISSION BITMASK",
          content: "Role[Regional_Manager]\n  ├── Inherits: [Shift_Supervisor] ➔ Permissions: [ClockIn_Override, Geofence_Bypass]\n  └── Inherits: [Biometric_Auditor] ➔ Permissions: [Ledger_Read, Audit_Export]",
          meta: "Bitmask: 0b1101001 • Cache Hit: 97.8% • In-Memory Latency: 14.2ms",
        },
      },
      {
        id: "queue",
        num: "03",
        title: "BULLMQ ASYNC QUEUE",
        subtitle: "Decouple writes from REST API",
        metric: "4.1ms",
        input: "Validated Attendance Events",
        process: "Distributed Redis Queue Ingestion",
        output: "Acknowledged Worker Job IDs",
        payload: {
          type: "ASYNC JOB WORKER PACKET",
          content: 'BullMQ.add("ATTENDANCE_PUNCH_SYNC", {\n  employee_id: 88419,\n  device_serial: "ZKT-88301",\n  geo_coordinates: [37.7749, -122.4194],\n  timestamp: "2026-09-27T22:15:00Z"\n}, { attempts: 3, backoff: { type: "exponential", delay: 1000 } });',
          meta: "Queue: Redis BullMQ Cluster • Retries: 3 • Concurrency: 16 Workers",
        },
      },
      {
        id: "hardware",
        num: "04",
        title: "HARDWARE BUS",
        subtitle: "TCP socket daemon & geofence sync",
        metric: "740ms",
        input: "Queued Attendance Job Packet",
        process: "TCP/IP Socket Sync & GPS Geofence Check",
        output: "Committed Attendance Ledger",
        payload: {
          type: "COMMITTED LEDGER TRANSACTION",
          content: "ZKTeco.Terminal[SN_88301] ➔ TCP/IP Packet Verified\nBiometric Template Hash: SHA256[0x4d91c...]\nGeofence Status: INSIDE_FACILITY_RADIUS (Delta: 4.2m)\nLedger Status: COMMITTED (Record #99104)",
          meta: "Socket: TCP/IP Persistent • Protocol: ZKEM v5.2 • Sync Latency: 740ms",
        },
      },
    ],
    finalResponse: {
      title: "FINAL RESPONSE",
      text: "Committed shift attendance ledger",
    },
    stores: [
      { name: "POSTGRES RLS", sub: "Tenant partitioned tables", iconType: "doc" },
      { name: "REDIS CACHE", sub: "Permission bitmask cache", iconType: "vector" },
      { name: "JOB QUEUE DB", sub: "BullMQ worker state", iconType: "graph" },
      { name: "AUDIT STORE", sub: "Immutable punch ledger", iconType: "policy" },
    ],
    logs: [
      { stageIndex: 0, text: "[00:00.020] INGRESS: Client clock-in request received over HTTP/2" },
      { stageIndex: 0, text: "[00:00.110] RLS: Injected SET LOCAL session context -> isolated tenant partition" },
      { stageIndex: 1, text: "[00:02.300] RBAC: In-memory adjacency walk resolved Regional_Manager role" },
      { stageIndex: 1, text: "[00:03.100] BITMASK: Assembled permission bitmask (97.8% Redis cache hit ratio)" },
      { stageIndex: 2, text: "[00:05.000] QUEUE: Decoupling synchronous REST API -> dispatching BullMQ job packet" },
      { stageIndex: 2, text: "[00:06.100] WORKER: Redis cluster accepted attendance job with exponential backoff" },
      { stageIndex: 3, text: "[00:07.400] HARDWARE: Transmitting TCP/IP socket frame to ZKTeco biometric clock" },
      { stageIndex: 3, text: "[00:08.500] SYNC_COMPLETE: Biometric hash & GPS geofence verified • Status 200 OK" },
    ],
  },
  medtek: {
    userQuery: {
      title: "USER QUERY",
      text: "DICOM Series CT_Chest_01 [512x512x64]",
    },
    microNodes: {
      stage1: [
        { label: "DICOM Stream", icon: "file" },
        { label: "PHI Sanitizer", icon: "shield" },
        { label: "Voxel Normalizer", icon: "settings" },
      ],
      stage2: {
        top: { label: "Patient CT Scan", icon: "building" },
        left: { label: "Thorax Carina", icon: "users" },
        right: { label: "Lesion Bounds", icon: "shield" },
        center: { label: "Anatomy DAG", icon: "graph" },
      },
      stage3: {
        top: { label: "PubMedBERT Store", icon: "database" },
        bottom: { label: "Fleischner Rules", icon: "file" },
        fusion: { label: "Clinical Fusion", icon: "target" },
      },
      stage4: {
        inputs: ["Finding Context", "Diagnostic Schema", "RSA-2048 Cert"],
        chipLabel: "FHIR R4",
        chipSub: "HL7 Gateway",
      },
    },
    stages: [
      {
        id: "dicom",
        num: "01",
        title: "DICOM INGRESS GATEWAY",
        subtitle: "16-bit CT/MRI stream normalization",
        metric: "12ms",
        input: "Raw DICOM CT/MRI File Stream",
        process: "Metadata Sanitization & Intensity Normalization",
        output: "Normalized 3D Spatial Tensor Array",
        payload: {
          type: "DICOM HEADER & PIXEL BUFFER",
          content: 'DICOM_Series[Modality: CT, Slices: 64, Depth: 16-bit]\nWindowCenter: 40 HU, WindowWidth: 400 HU\nPHI Sanitization: COMPLIANT (Zero patient identifiers retained)',
          meta: "Compression: Lossless JPEG • BitDepth: 16-bit • Voxel Spacing: 1.0mm³",
        },
      },
      {
        id: "tensor",
        num: "02",
        title: "ANATOMY DAG SEARCH",
        subtitle: "Topological anatomical feature search",
        metric: "18.6ms",
        input: "Normalized 3D Spatial Tensor Array",
        process: "Topological Spatial Feature Extraction",
        output: "Bounding Region Coordinates",
        payload: {
          type: "ANATOMICAL GRAPH NODES",
          content: "ROOT[Anatomy: Thorax]\n  └── ORGAN[Right_Lung] ➔ SEGMENT[Lower_Lobe_V]\n        └── LESION_CANDIDATE[Nodule_3A: [x:142, y:280, z:34]]\n              └── BOUNDS: Diameter=8.2mm, Spiculation=Mild",
          meta: "Graph: Anatomical Ontology • Anchor Confidence: 99.4% • Depth: 3",
        },
      },
      {
        id: "rag",
        num: "03",
        title: "CLINICAL RAG & CORROBORATION",
        subtitle: "PubMedBERT & Fleischner alignment",
        metric: "28.4ms",
        input: "Feature Activation Maps + Clinical Vector Store",
        process: "Cross-Attention Cosine Alignment",
        output: "Pruned Diagnostic Evidence Context",
        payload: {
          type: "CLINICAL EVIDENCE ALIGNMENT",
          content: "Finding: Sub-solid nodule (8.2mm) in Right Lower Lobe\nCorroboration: Fleischner Society 2017 Guidelines [Category: High Risk]\nLiterature Match: PubMedBERT cosine score 0.94\nRecommended Action: 3-6 month follow-up CT scan",
          meta: "Vector Index: PubMedBERT • Cosine Match: 0.94 • Clinical Noise Pruned: 74%",
        },
      },
      {
        id: "gateway",
        num: "04",
        title: "FHIR DIAGNOSTIC GATEWAY",
        subtitle: "Deterministic HL7 R4 serialization",
        metric: "320ms",
        input: "Verified Finding Context + Radiologist Schema",
        process: "Deterministic FHIR Resource Serialization",
        output: "Signed Diagnostic Report",
        payload: {
          type: "SIGNED FHIR DIAGNOSTIC RESOURCE",
          content: '{\n  "resourceType": "DiagnosticReport",\n  "status": "final",\n  "category": [{ "coding": [{ "code": "RAD", "display": "Radiology" }] }],\n  "conclusion": "8.2mm subsolid pulmonary nodule right lower lobe. Recommend Fleischner guideline follow-up.",\n  "verified": true\n}',
          meta: "Standard: HL7 FHIR R4 • Digital Signature: RSA-SHA256 • Verified: 100%",
        },
      },
    ],
    finalResponse: {
      title: "FINAL RESPONSE",
      text: "HL7 FHIR R4 signed diagnostic record",
    },
    stores: [
      { name: "PACS ARCHIVE", sub: "16-bit CT/MRI volumetric arrays", iconType: "doc" },
      { name: "LITERATURE VECTOR", sub: "PubMedBERT embeddings", iconType: "vector" },
      { name: "PATHOLOGY DAG", sub: "Clinical Fleischner mesh", iconType: "graph" },
      { name: "EHR AUDIT STORE", sub: "HIPAA compliant record ledger", iconType: "policy" },
    ],
    logs: [
      { stageIndex: 0, text: "[00:00.030] DICOM: Ingress 16-bit CT scan stream (512x512x64 voxels)" },
      { stageIndex: 0, text: "[00:00.140] SANITIZER: PHI removed • Hounsfield unit windowing calibrated" },
      { stageIndex: 1, text: "[00:02.400] ANATOMY_DAG: Spatial graph search localized thoracic landmark carina" },
      { stageIndex: 1, text: "[00:03.200] NODULE: Detected 8.2mm subsolid lesion in Right Lower Lobe V" },
      { stageIndex: 2, text: "[00:05.100] RAG_LIT: PubMedBERT cross-attention matched clinical literature (0.94)" },
      { stageIndex: 2, text: "[00:06.300] GUIDELINE: Fleischner Society 2017 high-risk criteria attached" },
      { stageIndex: 3, text: "[00:07.800] FHIR_GEN: Serializing DiagnosticReport HL7 R4 resource JSON" },
      { stageIndex: 3, text: "[00:08.900] SIGN_DISPATCH: RSA-2048 cryptographic signature affixed • Status 200 OK" },
    ],
  },
  crm: {
    userQuery: {
      title: "USER QUERY",
      text: "POST /api/leads/stage • Deal stage transition + Exotel sync",
    },
    microNodes: {
      stage1: [
        { label: "Helmet Gate", icon: "shield" },
        { label: "JWT Auth", icon: "check" },
        { label: "Rate Limiter", icon: "settings" },
      ],
      stage2: {
        top: { label: "Express App", icon: "server" },
        left: { label: "RBAC Guard", icon: "shield" },
        right: { label: "OpenAPI Spec", icon: "file" },
        center: { label: "97 REST Routes", icon: "cpu" },
      },
      stage3: {
        top: { label: "PostgreSQL (24)", icon: "database" },
        bottom: { label: "AWS S3 Presigned", icon: "file" },
        fusion: { label: "Stage History", icon: "target" },
      },
      stage4: {
        inputs: ["Exotel Call Sync", "Excel Export", "45 Test Suites"],
        chipLabel: "200 OK",
        chipSub: "Audit + Webhook",
      },
    },
    stages: [
      {
        id: "crm-gate",
        num: "01",
        title: "SECURITY & RATE GATE",
        subtitle: "Helmet, JWT, bcrypt & express-rate-limit",
        metric: "3.2ms",
        input: "HTTPS Request + HttpOnly JWT Cookie",
        process: "Helmet Headers, Token Verification & Rate-Limit Quota",
        output: "Authenticated Actor Context",
        payload: {
          type: "SECURITY CONTEXT PAYLOAD",
          content: '{\n  "actor": "sales_lead",\n  "role": "MANAGER",\n  "rateLimitRemaining": 98\n}',
          meta: "Auth: JWT + bcrypt • Guard: express-rate-limit • Headers: Helmet",
        },
      },
      {
        id: "crm-router",
        num: "02",
        title: "MODULAR EXPRESS ROUTER",
        subtitle: "97 REST endpoints across 21 TypeScript services",
        metric: "6.4ms",
        input: "Authenticated Actor Context + Stage Payload",
        process: "RBAC Scope Check & Stage Transition Validation",
        output: "Validated Domain Command",
        payload: {
          type: "DOMAIN ROUTE DISPATCH",
          content: 'ROUTE: POST /api/leads/stage\nService: stageAutoMove.ts (1 of 21 TS modules)\nOpenAPI Spec: Verified via swagger-ui-express',
          meta: "Endpoints: 97 • Docs: Swagger/OpenAPI • Status: Validated",
        },
      },
      {
        id: "crm-pg",
        num: "03",
        title: "POSTGRESQL & S3 LAYER",
        subtitle: "24 normalized tables, 41 indexes & S3 presigned URLs",
        metric: "14.1ms",
        input: "Validated Domain Command",
        process: "Indexed Foreign-Key Transaction & S3 Presigned Dispatch",
        output: "Committed Stage & Document Record",
        payload: {
          type: "RELATIONAL + S3 TRANSACTION",
          content: 'BEGIN;\n  UPDATE leads SET stage = \'QUALIFIED\';\n  INSERT INTO company_stage_history ...;\nCOMMIT; -- S3 Presigned URL (15m TTL)',
          meta: "Schema: 24 Tables • Indexes: 41 • Storage: AWS S3 Presigned",
        },
      },
      {
        id: "crm-ci",
        num: "04",
        title: "TELEPHONY & CI GATE",
        subtitle: "Exotel call webhooks + 45 Vitest/Playwright suites",
        metric: "22.0ms",
        input: "Committed Stage Record + Call Event",
        process: "Exotel Call-Log Sync & Automated Contract Verification",
        output: "Verified Response & Activity Log",
        payload: {
          type: "TELEPHONY & CI VERIFICATION",
          content: '{\n  "exotelSync": "ok",\n  "vitestSuites": 31,\n  "playwrightE2ESpecs": 14,\n  "dockerTestDb": "isolated"\n}',
          meta: "Tests: 45 Suites Passing • Webhooks: Exotel • Export: ExcelJS",
        },
      },
    ],
    finalResponse: {
      title: "FINAL RESPONSE",
      text: "200 OK • Stage updated & Exotel synced",
    },
    stores: [
      { name: "POSTGRESQL", sub: "24 tables · 41 indexes", iconType: "graph" },
      { name: "AWS S3", sub: "Presigned doc storage", iconType: "doc" },
      { name: "EXOTEL API", sub: "Telephony call webhooks", iconType: "vector" },
      { name: "TEST SUITE", sub: "31 Vitest + 14 E2E", iconType: "policy" },
    ],
    logs: [
      { stageIndex: 0, text: "[00:00.003] GATE: Helmet headers + JWT verified for role=MANAGER" },
      { stageIndex: 1, text: "[00:00.010] ROUTER: Matched POST /api/leads/stage across 97 REST routes" },
      { stageIndex: 2, text: "[00:00.024] PG_TX: Updated deal stage & company_stage_history (41 indexes)" },
      { stageIndex: 3, text: "[00:00.046] VERIFY: Exotel call log synced • 45 test suites green" },
    ],
  },
}

export const noesisSample = { ...BOARDS.noesis, answer: noesisAnswer }

function renderNodeIcon(iconName: string, size = 16, className = "text-[#c5f82a]") {
  switch (iconName) {
    case "file":
      return <FileTextIcon size={size} className={className} />
    case "check":
      return <FileCheckIcon size={size} className={className} />
    case "graph":
      return <NetworkGraphIcon size={size} className={className} />
    case "target":
      return <TargetIcon size={size} className={className} />
    case "building":
      return <BuildingIcon size={size} className={className} />
    case "cpu":
      return <CpuChipIcon size={size} className={className} />
    case "database":
      return <DatabaseIcon size={size} className={className} />
    case "shield":
      return <ShieldIcon size={size} className={className} />
    case "users":
      return <UsersIcon size={size} className={className} />
    case "settings":
      return <SettingsIcon size={size} className={className} />
    case "server":
      return <ServerIcon size={size} className={className} />
    default:
      return <NetworkGraphIcon size={size} className={className} />
  }
}

// ── Fluid Inter-Stage Conduit with Keka Particle Momentum (Safari & Chrome Hardened) ──
function InterStageConduit({
  active,
  isTraversing,
}: {
  active: boolean
  isTraversing: boolean
}) {
  return (
    <div className="flex items-center justify-center shrink-0 w-8 relative">
      <svg
        className="w-full h-8 overflow-visible"
        viewBox="0 0 32 20"
        shapeRendering="geometricPrecision"
      >
        <line
          x1="0"
          y1="10"
          x2="32"
          y2="10"
          stroke="#1d2e1d"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        {active && (
          <line
            x1="0"
            y1="10"
            x2="32"
            y2="10"
            stroke="#c5f82a"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            pathLength="100"
            className="animate-circuit-dash"
            style={{ filter: "drop-shadow(0 0 4px #c5f82a)" }}
            vectorEffect="non-scaling-stroke"
          />
        )}
        {isTraversing && (
          <circle
            cx="16"
            cy="10"
            r="4.5"
            fill="#c5f82a"
            className="animate-pulse"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              filter: "drop-shadow(0 0 6px #c5f82a)",
            }}
          >
            <animate
              attributeName="cx"
              from="0"
              to="32"
              dur="0.65s"
              repeatCount="indefinite"
            />
          </circle>
        )}
        <circle
          cx="16"
          cy="10"
          r="2.5"
          fill={active ? "#c5f82a" : "#243a24"}
          style={active ? { filter: "drop-shadow(0 0 6px rgba(197,248,42,0.9))" } : undefined}
        />
      </svg>
    </div>
  )
}

export function InteractiveFlowVisualizer({
  projectId,
  projectTitle,
}: InteractiveFlowVisualizerProps) {
  const board = BOARDS[projectId] || BOARDS.noesis
  const stages = board.stages
  const micro = board.microNodes
  const stageDetailsId = useId()

  // State: simulation lifecycle & playback
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0)
  const [simulationState, setSimulationState] = useState<
    "idle" | "running" | "paused" | "completed"
  >("idle")
  const [isStartingUp, setIsStartingUp] = useState<boolean>(false)
  const [stageStatuses, setStageStatuses] = useState<
    Array<"idle" | "processing" | "completed">
  >(["idle", "idle", "idle", "idle"])

  // Speed: 1x (2600ms per stage, readable) or 2x (1300ms)
  const [speed, setSpeed] = useState<"1x" | "2x">("1x")
  const stageDuration = speed === "1x" ? 2600 : 1300

  // Inspect stage for bottom console
  const [inspectedStageIndex, setInspectedStageIndex] = useState<number>(0)

  // Timer refs
  const sequenceTimerRef = useRef<NodeJS.Timeout | null>(null)

  const executeStage = (stageIdx: number) => {
    setActiveStageIndex(stageIdx)
    setInspectedStageIndex(stageIdx)

    setStageStatuses(() => {
      const updated: Array<"idle" | "processing" | "completed"> = ["idle", "idle", "idle", "idle"]
      for (let i = 0; i < 4; i++) {
        if (i < stageIdx) updated[i] = "completed"
        else if (i === stageIdx) updated[i] = "processing"
        else updated[i] = "idle"
      }
      return updated
    })

    sequenceTimerRef.current = setTimeout(() => {
      if (stageIdx < 3) {
        executeStage(stageIdx + 1)
      } else {
        setStageStatuses(["completed", "completed", "completed", "completed"])
        setSimulationState("completed")
      }
    }, stageDuration)
  }

  const startSimulation = () => {
    if (simulationState === "running") return
    setIsStartingUp(true)
    setSimulationState("running")
    // Keka Preparatory Inhale & Ignition Burst (240ms)
    sequenceTimerRef.current = setTimeout(() => {
      setIsStartingUp(false)
      executeStage(0)
    }, 240)
  }

  const pauseSimulation = () => {
    if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current)
    setIsStartingUp(false)
    setSimulationState("paused")
  }

  const resumeSimulation = () => {
    if (simulationState !== "paused") return
    setSimulationState("running")
    executeStage(activeStageIndex)
  }

  const resetSimulation = () => {
    if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current)
    setSimulationState("idle")
    setIsStartingUp(false)
    setActiveStageIndex(0)
    setInspectedStageIndex(0)
    setStageStatuses(["idle", "idle", "idle", "idle"])
  }

  const stepManual = (direction: "prev" | "next") => {
    if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current)
    setIsStartingUp(false)
    setSimulationState("paused")

    let nextIdx = direction === "next" ? inspectedStageIndex + 1 : inspectedStageIndex - 1
    if (nextIdx < 0) nextIdx = 0
    if (nextIdx > 3) nextIdx = 3

    setActiveStageIndex(nextIdx)
    setInspectedStageIndex(nextIdx)

    setStageStatuses(() => {
      const updated: Array<"idle" | "processing" | "completed"> = ["idle", "idle", "idle", "idle"]
      for (let i = 0; i < 4; i++) {
        if (i < nextIdx) updated[i] = "completed"
        else if (i === nextIdx) updated[i] = "processing"
        else updated[i] = "idle"
      }
      return updated
    })
  }

  useEffect(() => {
    return () => {
      if (sequenceTimerRef.current) clearTimeout(sequenceTimerRef.current)
    }
  }, [])

  const currentInspected = stages[inspectedStageIndex] || stages[0]
  const stageNodes = [
    micro.stage1,
    [micro.stage2.top, micro.stage2.left, micro.stage2.right, micro.stage2.center],
    [micro.stage3.top, micro.stage3.bottom, micro.stage3.fusion],
    [
      ...micro.stage4.inputs.map((label) => ({ label, icon: "file" })),
      { label: `${micro.stage4.chipLabel} · ${micro.stage4.chipSub}`, icon: "cpu" },
    ],
  ]

  return (
    <div className="w-full bg-[#060906] border border-[#162216] rounded-sm overflow-hidden mb-24 shadow-2xl">
      {/* ── TOP CONTROL BAR ── */}
      <div className="px-4 sm:px-6 py-4 bg-[#090d09] border-b border-[#142014] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                simulationState === "running"
                  ? "bg-[#c5f82a] animate-ping"
                  : simulationState === "paused"
                    ? "bg-amber-400"
                    : simulationState === "completed"
                      ? "bg-[#c5f82a]"
                      : "bg-[#445544]"
              }`}
            />
            <span className="font-mono text-xs font-bold text-white tracking-widest uppercase">
              INTERACTIVE REQUEST-FLOW VISUALIZER
            </span>
            <span className="text-[10px] font-mono text-[#c5f82a] px-2 py-0.5 bg-[#121c12] border border-[#1f301f] rounded-xs font-semibold uppercase">
              {projectTitle}
            </span>
          </div>
          <p className="text-sm text-[#a0b0a0] lg:text-xs lg:text-[#778877] font-sans">
            <span className="lg:hidden">Select a stage to inspect its payload, or run the full request.</span>
            <span className="hidden lg:inline">
              Real-time visual telemetry • Keka-smooth SVG motion • Click any stage to inspect live payload
            </span>
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 lg:gap-3 font-mono text-xs max-lg:[&_button]:min-h-11 max-lg:[&_button]:min-w-11">
          {/* Speed Toggle */}
          <div className="flex items-center bg-[#0d140d] border border-[#1f301f] rounded-xs p-0.5">
            <button
              onClick={() => setSpeed("1x")}
              aria-pressed={speed === "1x"}
              className={`px-2 py-1 rounded-xs cursor-pointer transition-colors ${
                speed === "1x"
                  ? "bg-[#182618] text-[#c5f82a] font-bold"
                  : "text-[#778877] hover:text-white"
              }`}
            >
              1x Readout
            </button>
            <button
              onClick={() => setSpeed("2x")}
              aria-pressed={speed === "2x"}
              className={`px-2 py-1 rounded-xs cursor-pointer transition-colors ${
                speed === "2x"
                  ? "bg-[#182618] text-[#c5f82a] font-bold"
                  : "text-[#778877] hover:text-white"
              }`}
            >
              2x Fast
            </button>
          </div>

          {/* Stepper Buttons */}
          <div className="flex items-center bg-[#0d140d] border border-[#1f301f] rounded-xs p-0.5">
            <button
              onClick={() => stepManual("prev")}
              disabled={inspectedStageIndex === 0}
              className="text-[#778877] hover:text-white px-1.5 py-0.5 disabled:opacity-30 cursor-pointer"
              title="Previous Stage"
            >
              |◀
            </button>
            <span className="text-[11px] text-[#556655] px-1">
              {inspectedStageIndex + 1}/4
            </span>
            <button
              onClick={() => stepManual("next")}
              disabled={inspectedStageIndex === 3}
              className="text-[#778877] hover:text-white px-1.5 py-0.5 disabled:opacity-30 cursor-pointer"
              title="Next Stage"
            >
              ▶|
            </button>
          </div>

          {/* Pause / Play / Reset */}
          {simulationState === "running" ? (
            <button
              onClick={pauseSimulation}
              className="px-3 py-1.5 bg-[#121c12] text-[#c5f82a] border border-[#2a3d2a] hover:border-[#c5f82a] rounded-xs transition-colors cursor-pointer flex items-center gap-1 font-bold"
            >
              <span>❚❚</span>
              <span>PAUSE</span>
            </button>
          ) : simulationState === "paused" ? (
            <button
              onClick={resumeSimulation}
              className="px-3 py-1.5 bg-[#c5f82a] text-[#0a0a0a] hover:bg-[#d8ff4d] rounded-xs transition-colors cursor-pointer flex items-center gap-1 font-bold"
            >
              <span>▶</span>
              <span>RESUME</span>
            </button>
          ) : (
            <button
              onClick={startSimulation}
              className="px-3.5 py-1.5 bg-[#c5f82a] text-[#0a0a0a] hover:bg-[#d8ff4d] rounded-xs transition-colors cursor-pointer flex items-center gap-1 font-bold shadow-[0_0_12px_rgba(197,248,42,0.2)]"
            >
              <span>▶</span>
              <span>{simulationState === "completed" ? "RUN AGAIN" : "SIMULATE"}</span>
            </button>
          )}

          {simulationState !== "idle" && (
            <button
              onClick={resetSimulation}
              className="text-[#888888] hover:text-white px-2.5 py-1.5 border border-[#1f301f] bg-[#0c120c] rounded-xs transition-colors cursor-pointer"
            >
              RESET
            </button>
          )}
        </div>
      </div>

      <div className="bg-[#070b07] p-4 sm:p-6 lg:hidden">
        <div className="border-l-2 border-[#385538] pl-3">
          <p className="font-mono text-xs font-bold tracking-wider text-[#c5f82a]">{board.userQuery.title}</p>
          <p className="mt-1 text-sm text-[#d1dfd1] wrap-anywhere">{board.userQuery.text}</p>
        </div>

        <ol aria-label="Request stages" className="my-4 space-y-2">
          {stages.map((stage, index) => {
            const selected = inspectedStageIndex === index
            const running = simulationState === "running" && stageStatuses[index] === "processing"
            const completed = stageStatuses[index] === "completed"

            return (
              <li key={stage.id}>
                <button
                  type="button"
                  aria-current={selected ? "step" : undefined}
                  aria-controls={stageDetailsId}
                  onClick={() => setInspectedStageIndex(index)}
                  className={`grid w-full min-h-14 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-sm border px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c5f82a] ${
                    selected || running ? "border-[#8eb52a] bg-[#172116]" : "border-[#263626] bg-[#0c120c]"
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-[#c5f82a]">{stage.num}</span>
                  <span className="text-sm font-semibold leading-snug text-white">{stage.title}</span>
                  <span className="text-right font-mono text-xs text-[#b5c5b5]">
                    {stage.metric}
                    {running && <span className="block text-[#c5f82a]">Running</span>}
                    {completed && <span className="block text-[#b5d49e]">Done</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <section id={stageDetailsId} aria-labelledby={`${stageDetailsId}-title`} className="rounded-sm border border-[#263626] bg-[#0c120c] p-3 sm:p-4">
          <h3 id={`${stageDetailsId}-title`} className="text-sm font-bold text-white">
            {currentInspected.num} · {currentInspected.title}
          </h3>
          <p className="mt-1 text-sm text-[#b5c5b5]">{currentInspected.subtitle}</p>
          <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-[#263626] pt-3 text-sm">
            <dt className="font-medium text-[#b5c5b5]">Input</dt>
            <dd className="text-white wrap-anywhere">{currentInspected.input}</dd>
            <dt className="font-medium text-[#b5c5b5]">Process</dt>
            <dd className="text-white wrap-anywhere">{currentInspected.process}</dd>
            <dt className="font-medium text-[#b5c5b5]">Output</dt>
            <dd className="text-white wrap-anywhere">{currentInspected.output}</dd>
          </dl>
          <ul aria-label="Stage components" className="mt-3 flex flex-wrap gap-2">
            {stageNodes[inspectedStageIndex].map(({ label, icon }) => (
              <li key={label} className="flex items-center gap-2 rounded-sm border border-[#263626] bg-[#0a0f0a] px-2 py-1.5 text-sm text-[#d1dfd1]">
                <span aria-hidden="true" className="shrink-0">{renderNodeIcon(icon, 14)}</span>
                {label}
              </li>
            ))}
          </ul>
        </section>

        <div className={`mt-4 border-l-2 pl-3 ${simulationState === "completed" ? "border-[#c5f82a]" : "border-[#385538]"}`}>
          <p className="font-mono text-xs font-bold tracking-wider text-[#c5f82a]">{board.finalResponse.title}</p>
          <p className="mt-1 text-sm text-[#d1dfd1]">{board.finalResponse.text}</p>
        </div>

        <details className="mt-4 border-t border-[#263626]">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[#d1dfd1]">Supporting infrastructure</summary>
          <dl className="grid grid-cols-2 gap-2">
            {board.stores.map((store) => (
              <div key={store.name} className="min-w-0 rounded-sm border border-[#263626] p-2.5">
                <dt className="text-xs font-bold text-[#c5f82a] wrap-anywhere">{store.name}</dt>
                <dd className="mt-1 text-sm text-[#d1dfd1] wrap-anywhere">{store.sub}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>

      {/* ── MAIN ARCHITECTURAL CANVAS ── */}
      <div className="hidden p-6 sm:p-8 md:p-10 bg-[#070b07] overflow-x-auto select-none lg:block">
        <div className="min-w-[1200px] max-w-[1380px] mx-auto relative">
          
          {/* 1. TOP REAL-TIME TELEMETRY FEEDBACK BUS (3D Elevated Rail) */}
          <div className="mb-6 relative">
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-3 px-5 py-2 bg-gradient-to-b from-[#131d13] to-[#080d08] border border-[#284028] border-t-[#477547]/70 rounded-full text-xs font-mono shadow-[inset_0_1px_0_rgba(197,248,42,0.2),0_12px_28px_rgba(0,0,0,0.6)]">
                <span className="w-2.5 h-2.5 rounded-full border border-[#c5f82a] flex items-center justify-center shadow-[0_0_8px_rgba(197,248,42,0.6)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c5f82a] animate-pulse" />
                </span>
                <span className="text-white font-bold tracking-wider">REAL-TIME TELEMETRY BUS</span>
                <span className="text-[#334433]">•</span>
                <div className="flex items-center gap-1.5">
                  {stages.map((st, idx) => (
                    <button
                      key={st.id}
                      onClick={() => setInspectedStageIndex(idx)}
                      className={`px-2 py-0.5 rounded-full text-[10px] transition-all cursor-pointer border ${
                        inspectedStageIndex === idx || (simulationState === "running" && activeStageIndex === idx)
                          ? "bg-[#1a2b1a] border-[#c5f82a]/70 text-[#c5f82a] shadow-[0_0_10px_rgba(197,248,42,0.2)]"
                          : "bg-[#0c120c] border-[#1c2b1c] text-[#889988] hover:text-white"
                      }`}
                    >
                      {st.num}: {st.metric}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Downward drop lines to each of the 4 stages */}
            <div className="grid grid-cols-12 gap-4 mt-2 px-36">
              <div className="col-span-3 flex justify-center">
                <div className={`w-[1px] h-4 border-l ${activeStageIndex === 0 && simulationState === "running" ? "border-solid border-[#c5f82a] shadow-[0_0_8px_#c5f82a]" : "border-dashed border-[#2d422d]"}`} />
              </div>
              <div className="col-span-3 flex justify-center">
                <div className={`w-[1px] h-4 border-l ${activeStageIndex === 1 && simulationState === "running" ? "border-solid border-[#c5f82a] shadow-[0_0_8px_#c5f82a]" : "border-dashed border-[#2d422d]"}`} />
              </div>
              <div className="col-span-3 flex justify-center">
                <div className={`w-[1px] h-4 border-l ${activeStageIndex === 2 && simulationState === "running" ? "border-solid border-[#c5f82a] shadow-[0_0_8px_#c5f82a]" : "border-dashed border-[#2d422d]"}`} />
              </div>
              <div className="col-span-3 flex justify-center">
                <div className={`w-[1px] h-4 border-l ${activeStageIndex === 3 && simulationState === "running" ? "border-solid border-[#c5f82a] shadow-[0_0_8px_#c5f82a]" : "border-dashed border-[#2d422d]"}`} />
              </div>
            </div>
          </div>

          {/* 2. THE CORE FLOW: USER QUERY ➔ 4 STAGES ➔ FINAL RESPONSE */}
          <div className="flex items-stretch gap-2.5 mb-10 relative">
            
            {/* ── CARD 0: USER QUERY (Left ingress) ── */}
            <div
              className={`w-[130px] shrink-0 p-4 rounded-sm border flex flex-col justify-between items-center text-center transition-all duration-300 relative ${
                activeStageIndex === 0 && simulationState === "running"
                  ? "bg-[#0d160d] border-[#c5f82a] shadow-[0_0_18px_rgba(197,248,42,0.25)]"
                  : "bg-[#090d09] border-[#1c2a1c]"
              }`}
            >
              <div className="text-[10px] font-mono font-bold text-white tracking-wider">
                {board.userQuery.title}
              </div>

              {/* Background-less SVG icon with Keka Inhale & Micro-Shockwave on start */}
              <div className="relative my-3">
                {isStartingUp && (
                  <div className="absolute -inset-2 rounded-full border border-[#c5f82a] animate-keka-shockwave pointer-events-none" />
                )}
                <div
                  className={`w-12 h-12 rounded-sm border flex items-center justify-center transition-all ${
                    isStartingUp
                      ? "border-[#c5f82a] bg-[#121c12] text-[#c5f82a] animate-keka-startup shadow-[0_0_20px_rgba(197,248,42,0.7)]"
                      : activeStageIndex === 0 && simulationState === "running"
                        ? "border-[#c5f82a] bg-[#121c12] text-[#c5f82a] animate-keka-breathe"
                        : "border-[#243a24] bg-[#0c120c] text-[#c5f82a]"
                  }`}
                >
                  <FileCheckIcon size={24} />
                </div>
              </div>

              <div className="text-[9.5px] font-mono text-[#889988] leading-tight line-clamp-2">
                {board.userQuery.text}
              </div>
            </div>

            {/* Fluid SVG Conduit: 0 ➔ 1 */}
            <InterStageConduit
              active={activeStageIndex >= 0 && simulationState !== "idle"}
              isTraversing={activeStageIndex === 0 && simulationState === "running"}
            />

            {/* ── STAGE 01: QUERY NORMALIZATION / TENANT INGRESS ── */}
            <div
              onClick={() => setInspectedStageIndex(0)}
              className={`flex-1 p-4 rounded-sm border cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                activeStageIndex === 0 && simulationState === "running"
                  ? "bg-[#0d160d] border-[#c5f82a] shadow-[0_0_24px_rgba(197,248,42,0.25)]"
                  : inspectedStageIndex === 0
                    ? "bg-[#0c120c] border-[#385538]"
                    : "bg-[#090d09] border-[#1c2a1c] hover:border-[#2b3d2b]"
              }`}
            >
              <div>
                {/* Header: Stage Num, Title & Latency Pill */}
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <div className="font-mono text-xs font-bold text-white tracking-wider">
                      {stages[0].num} {stages[0].title}
                    </div>
                    <div className="text-[10.5px] font-sans text-[#778877]">
                      {stages[0].subtitle}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#121c12] border border-[#223322] text-white">
                    {stages[0].metric}
                  </span>
                </div>

                {/* Sub-components chain connected by live SVG micro-conduits */}
                <div className="flex items-center justify-between gap-1 mt-6 mb-2 pt-2">
                  {micro.stage1.map((node, nIdx) => (
                    <React.Fragment key={nIdx}>
                      <div className="flex flex-col items-center gap-1.5 flex-1 text-center relative">
                        <div
                          className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                            activeStageIndex === 0 && simulationState === "running"
                              ? "border-[#c5f82a] bg-[#121c12] text-[#c5f82a] animate-keka-breathe shadow-[0_0_12px_rgba(197,248,42,0.4)]"
                              : "border-[#243a24] bg-[#0b100b] text-[#c5f82a]"
                          }`}
                        >
                          {renderNodeIcon(node.icon, 18)}
                          {activeStageIndex === 0 && simulationState === "running" && (
                            <div className="absolute -inset-1 rounded-full border border-[#c5f82a] animate-beacon-ring pointer-events-none" />
                          )}
                        </div>
                        <span className="text-[9.5px] font-mono text-[#cccccc] leading-tight max-w-[85px]">
                          {node.label}
                        </span>
                      </div>

                      {nIdx < micro.stage1.length - 1 && (
                        <div className="flex-1 flex items-center justify-center px-1">
                          <svg className="w-full h-5 overflow-visible" viewBox="0 0 36 12">
                            <line x1="0" y1="6" x2="36" y2="6" stroke="#1f321f" strokeWidth="1.5" />
                            {activeStageIndex === 0 && simulationState === "running" ? (
                              <>
                                <line
                                  x1="0"
                                  y1="6"
                                  x2="36"
                                  y2="6"
                                  stroke="#c5f82a"
                                  strokeWidth="2"
                                  strokeDasharray="4 4"
                                  className="animate-circuit-dash"
                                />
                                <circle cx="18" cy="6" r="2.5" fill="#c5f82a">
                                  <animate attributeName="cx" from="0" to="36" dur="0.8s" repeatCount="indefinite" />
                                </circle>
                              </>
                            ) : (
                              <circle cx="18" cy="6" r="1.5" fill="#2d422d" />
                            )}
                          </svg>
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Fluid SVG Conduit: 1 ➔ 2 */}
            <InterStageConduit
              active={activeStageIndex >= 1 && simulationState !== "idle"}
              isTraversing={activeStageIndex === 1 && simulationState === "running"}
            />

            {/* ── STAGE 02: DAG TRAVERSAL / RBAC / ANATOMY DAG (Keka Orbital Refresh Topology) ── */}
            <div
              onClick={() => setInspectedStageIndex(1)}
              className={`flex-1 min-w-[235px] p-4 rounded-sm border-2 cursor-pointer transition-all duration-300 relative flex flex-col justify-between ${
                activeStageIndex === 1 && simulationState === "running"
                  ? "bg-[#0b140b] border-[#c5f82a] shadow-[0_0_32px_rgba(197,248,42,0.35)]"
                  : inspectedStageIndex === 1
                    ? "bg-[#0c120c] border-[#c5f82a]/70"
                    : "bg-[#090d09] border-[#294229] hover:border-[#c5f82a]/50"
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <div className="font-mono text-xs font-bold text-white tracking-wider">
                      {stages[1].num} {stages[1].title}
                    </div>
                    <div className="text-[10.5px] font-sans text-[#778877]">
                      {stages[1].subtitle}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#121c12] border border-[#223322] text-white">
                    {stages[1].metric}
                  </span>
                </div>

                {/* Circular Diamond Concept Graph with Keka Orbital Motion */}
                <div className="relative h-[156px] flex items-center justify-center my-2">
                  {/* Top Node */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
                    <div className="w-7 h-7 rounded-full border border-[#284028] bg-[#0c120c] flex items-center justify-center text-[#c5f82a] hover:border-[#c5f82a] transition-colors">
                      {renderNodeIcon(micro.stage2.top.icon, 14)}
                    </div>
                    <span className="text-[8.5px] font-mono text-[#a0cfa0] mt-0.5 whitespace-nowrap">
                      {micro.stage2.top.label}
                    </span>
                  </div>

                  {/* Left Node */}
                  <div className="absolute left-1 top-[52px] flex flex-col items-center z-10 w-[82px]">
                    <div className="w-7 h-7 rounded-full border border-[#284028] bg-[#0c120c] flex items-center justify-center text-[#c5f82a] hover:border-[#c5f82a] transition-colors">
                      {renderNodeIcon(micro.stage2.left.icon, 14)}
                    </div>
                    <span className="text-[8.5px] font-mono text-[#a0cfa0] mt-0.5 text-center leading-tight">
                      {micro.stage2.left.label}
                    </span>
                  </div>

                  {/* Right Node */}
                  <div className="absolute right-1 top-[52px] flex flex-col items-center z-10 w-[82px]">
                    <div className="w-7 h-7 rounded-full border border-[#284028] bg-[#0c120c] flex items-center justify-center text-[#c5f82a] hover:border-[#c5f82a] transition-colors">
                      {renderNodeIcon(micro.stage2.right.icon, 14)}
                    </div>
                    <span className="text-[8.5px] font-mono text-[#a0cfa0] mt-0.5 text-center leading-tight">
                      {micro.stage2.right.label}
                    </span>
                  </div>

                  {/* Bottom Center Node (Active Core Engine) */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
                    <div
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                        activeStageIndex === 1 && simulationState === "running"
                          ? "border-[#c5f82a] bg-[#142214] text-[#c5f82a] shadow-[0_0_18px_rgba(197,248,42,0.6)] animate-keka-breathe"
                          : "border-[#c5f82a]/80 bg-[#101810] text-[#c5f82a]"
                      }`}
                    >
                      {renderNodeIcon(micro.stage2.center.icon, 16)}
                      {activeStageIndex === 1 && simulationState === "running" && (
                        <div className="absolute -inset-2 rounded-full border border-[#c5f82a] animate-beacon-ring pointer-events-none" />
                      )}
                    </div>
                    <span className="text-[9px] font-mono text-white font-bold mt-0.5 whitespace-nowrap">
                      {micro.stage2.center.label}
                    </span>
                  </div>

                  {/* SVG Connecting Curved Conduits + Keka Orbital Loop */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 240 126">
                    <defs>
                      <linearGradient id="kekaOrbitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#c5f82a" stopOpacity="0" />
                        <stop offset="70%" stopColor="#c5f82a" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#c5f82a" stopOpacity="1" />
                      </linearGradient>
                    </defs>

                    {/* Ambient continuous orbital ellipse */}
                    <ellipse
                      cx="120"
                      cy="60"
                      rx="86"
                      ry="46"
                      fill="none"
                      stroke="#1a2b1a"
                      strokeWidth="1.2"
                      strokeDasharray="4 6"
                    />

                    {/* Keka Orbital Comet Spinner */}
                    <ellipse
                      cx="120"
                      cy="60"
                      rx="86"
                      ry="46"
                      fill="none"
                      stroke={activeStageIndex === 1 && simulationState === "running" ? "url(#kekaOrbitGrad)" : "#233d23"}
                      strokeWidth={activeStageIndex === 1 && simulationState === "running" ? "2.5" : "1.2"}
                      strokeDasharray="50 120"
                      className={
                        activeStageIndex === 1 && simulationState === "running"
                          ? "animate-circuit-dash"
                          : "animate-circuit-dash"
                      }
                      style={{
                        filter: activeStageIndex === 1 && simulationState === "running" ? "drop-shadow(0 0 8px #c5f82a)" : "none",
                      }}
                    />

                    {/* Direct diamond bezier paths */}
                    <path
                      d="M 105 22 Q 75 35 60 48"
                      fill="none"
                      stroke={activeStageIndex === 1 && simulationState === "running" ? "#c5f82a" : "#2a422a"}
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 135 22 Q 165 35 180 48"
                      fill="none"
                      stroke={activeStageIndex === 1 && simulationState === "running" ? "#c5f82a" : "#2a422a"}
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 60 70 Q 75 88 102 96"
                      fill="none"
                      stroke={activeStageIndex === 1 && simulationState === "running" ? "#c5f82a" : "#2a422a"}
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 180 70 Q 165 88 138 96"
                      fill="none"
                      stroke={activeStageIndex === 1 && simulationState === "running" ? "#c5f82a" : "#2a422a"}
                      strokeWidth="1.5"
                    />
                    <line x1="120" y1="35" x2="120" y2="82" stroke="#253d25" strokeWidth="1.5" strokeDasharray="3 3" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Fluid SVG Conduit: 2 ➔ 3 */}
            <InterStageConduit
              active={activeStageIndex >= 2 && simulationState !== "idle"}
              isTraversing={activeStageIndex === 2 && simulationState === "running"}
            />

            {/* ── STAGE 03: HYBRID RAG / ASYNC QUEUE / CLINICAL RAG (Dual Bezier Convergence) ── */}
            <div
              onClick={() => setInspectedStageIndex(2)}
              className={`flex-1 p-4 rounded-sm border cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                activeStageIndex === 2 && simulationState === "running"
                  ? "bg-[#0d160d] border-[#c5f82a] shadow-[0_0_24px_rgba(197,248,42,0.25)]"
                  : inspectedStageIndex === 2
                    ? "bg-[#0c120c] border-[#385538]"
                    : "bg-[#090d09] border-[#1c2a1c] hover:border-[#2b3d2b]"
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <div className="font-mono text-xs font-bold text-white tracking-wider">
                      {stages[2].num} {stages[2].title}
                    </div>
                    <div className="text-[10.5px] font-sans text-[#778877]">
                      {stages[2].subtitle}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#121c12] border border-[#223322] text-white">
                    {stages[2].metric}
                  </span>
                </div>

                {/* Sub-components: Dual inputs merging via curved bezier traces */}
                <div className="flex items-center justify-between gap-1.5 mt-5 mb-2">
                  {/* Left stacked inputs */}
                  <div className="space-y-2 flex-1">
                    <div className={`flex items-center gap-2 px-2.5 py-1.5 rounded-sm border transition-colors ${
                      activeStageIndex === 2 && simulationState === "running"
                        ? "border-[#c5f82a] bg-[#121c12]"
                        : "border-[#243a24] bg-[#0b100b]"
                    }`}>
                      {renderNodeIcon(micro.stage3.top.icon, 14, "text-[#c5f82a] shrink-0")}
                      <span className="text-[9.5px] font-mono text-[#cccccc] truncate">
                        {micro.stage3.top.label}
                      </span>
                    </div>

                    <div className={`flex items-center gap-2 px-2.5 py-1.5 rounded-sm border transition-colors ${
                      activeStageIndex === 2 && simulationState === "running"
                        ? "border-[#c5f82a] bg-[#121c12]"
                        : "border-[#243a24] bg-[#0b100b]"
                    }`}>
                      {renderNodeIcon(micro.stage3.bottom.icon, 14, "text-[#c5f82a] shrink-0")}
                      <span className="text-[9.5px] font-mono text-[#cccccc] truncate">
                        {micro.stage3.bottom.label}
                      </span>
                    </div>
                  </div>

                  {/* SVG Dual-Bezier Junction */}
                  <div className="w-10 h-16 shrink-0 relative flex items-center justify-center">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 40 64">
                      {/* Upper trace */}
                      <path d="M 0 16 C 20 16, 24 32, 40 32" fill="none" stroke="#223622" strokeWidth="2" />
                      {/* Lower trace */}
                      <path d="M 0 48 C 20 48, 24 32, 40 32" fill="none" stroke="#223622" strokeWidth="2" />
                      
                      {activeStageIndex === 2 && simulationState === "running" && (
                        <>
                          <path
                            d="M 0 16 C 20 16, 24 32, 40 32"
                            fill="none"
                            stroke="#c5f82a"
                            strokeWidth="2.5"
                            strokeDasharray="4 6"
                            className="animate-circuit-dash"
                            style={{ filter: "drop-shadow(0 0 4px #c5f82a)" }}
                          />
                          <path
                            d="M 0 48 C 20 48, 24 32, 40 32"
                            fill="none"
                            stroke="#c5f82a"
                            strokeWidth="2.5"
                            strokeDasharray="4 6"
                            className="animate-circuit-dash"
                            style={{ filter: "drop-shadow(0 0 4px #c5f82a)" }}
                          />
                        </>
                      )}
                    </svg>
                  </div>

                  {/* Right merged Context Fusion node */}
                  <div
                    className={`flex flex-col items-center justify-center p-2 rounded-sm border text-center w-20 transition-all ${
                      activeStageIndex === 2 && simulationState === "running"
                        ? "border-[#c5f82a] bg-[#121c12] shadow-[0_0_18px_rgba(197,248,42,0.4)] animate-keka-breathe"
                        : "border-[#243a24] bg-[#0b100b]"
                    }`}
                  >
                    {renderNodeIcon(micro.stage3.fusion.icon, 18, "text-[#c5f82a] mb-1")}
                    <span className="text-[9.5px] font-mono text-[#cccccc] leading-tight">
                      {micro.stage3.fusion.label}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fluid SVG Conduit: 3 ➔ 4 */}
            <InterStageConduit
              active={activeStageIndex >= 3 && simulationState !== "idle"}
              isTraversing={activeStageIndex === 3 && simulationState === "running"}
            />

            {/* ── STAGE 04: LLM GATEWAY / HARDWARE BUS / FHIR GATEWAY (Triple Convergent Ray into CPU) ── */}
            <div
              onClick={() => setInspectedStageIndex(3)}
              className={`flex-1 p-4 rounded-sm border cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                activeStageIndex === 3 && simulationState === "running"
                  ? "bg-[#0d160d] border-[#c5f82a] shadow-[0_0_24px_rgba(197,248,42,0.25)]"
                  : inspectedStageIndex === 3
                    ? "bg-[#0c120c] border-[#385538]"
                    : "bg-[#090d09] border-[#1c2a1c] hover:border-[#2b3d2b]"
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <div className="font-mono text-xs font-bold text-white tracking-wider">
                      {stages[3].num} {stages[3].title}
                    </div>
                    <div className="text-[10.5px] font-sans text-[#778877]">
                      {stages[3].subtitle}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#121c12] border border-[#223322] text-white">
                    {stages[3].metric}
                  </span>
                </div>

                {/* Sub-components: 3 inputs feeding into central processor chip */}
                <div className="flex items-center justify-between gap-1.5 mt-4 mb-2">
                  {/* Left 3 stacked inputs */}
                  <div className="space-y-1.5 flex-1">
                    {micro.stage4.inputs.map((inText, inIdx) => (
                      <div
                        key={inIdx}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-sm border transition-colors ${
                          activeStageIndex === 3 && simulationState === "running"
                            ? "border-[#c5f82a]/70 bg-[#121c12]"
                            : "border-[#243a24] bg-[#0b100b]"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#c5f82a]" />
                        <span className="text-[9px] font-mono text-[#cccccc] truncate">
                          {inText}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* SVG Triple-Ray Circuit Trace into CPU pins */}
                  <div className="w-10 h-20 shrink-0 relative flex items-center justify-center">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 40 80">
                      <path d="M 0 16 C 20 16, 22 40, 40 32" fill="none" stroke="#223622" strokeWidth="1.5" />
                      <path d="M 0 40 L 40 40" fill="none" stroke="#223622" strokeWidth="1.5" />
                      <path d="M 0 64 C 20 64, 22 40, 40 48" fill="none" stroke="#223622" strokeWidth="1.5" />

                      {activeStageIndex === 3 && simulationState === "running" && (
                        <>
                          <path
                            d="M 0 16 C 20 16, 22 40, 40 32"
                            fill="none"
                            stroke="#c5f82a"
                            strokeWidth="2"
                            strokeDasharray="4 6"
                            className="animate-circuit-dash"
                          />
                          <path
                            d="M 0 40 L 40 40"
                            fill="none"
                            stroke="#c5f82a"
                            strokeWidth="2"
                            strokeDasharray="4 6"
                            className="animate-circuit-dash"
                          />
                          <path
                            d="M 0 64 C 20 64, 22 40, 40 48"
                            fill="none"
                            stroke="#c5f82a"
                            strokeWidth="2"
                            strokeDasharray="4 6"
                            className="animate-circuit-dash"
                          />
                        </>
                      )}
                    </svg>
                  </div>

                  {/* Central CPU / Microcontroller Chip */}
                  <div
                    className={`w-14 h-14 rounded-sm border-2 flex flex-col items-center justify-center text-[#c5f82a] relative shrink-0 transition-all ${
                      activeStageIndex === 3 && simulationState === "running"
                        ? "border-[#c5f82a] bg-[#142014] shadow-[0_0_24px_rgba(197,248,42,0.5)] animate-keka-breathe"
                        : "border-[#2b442b] bg-[#0e160e]"
                    }`}
                  >
                    {/* Metallic Pin Leads Left & Right */}
                    <div className="absolute -left-1 top-2 w-1 h-1 bg-[#446644] rounded-full" />
                    <div className="absolute -left-1 top-4 w-1 h-1 bg-[#446644] rounded-full" />
                    <div className="absolute -left-1 top-6 w-1 h-1 bg-[#446644] rounded-full" />
                    <div className="absolute -left-1 top-8 w-1 h-1 bg-[#446644] rounded-full" />
                    <div className="absolute -right-1 top-2 w-1 h-1 bg-[#446644] rounded-full" />
                    <div className="absolute -right-1 top-4 w-1 h-1 bg-[#446644] rounded-full" />
                    <div className="absolute -right-1 top-6 w-1 h-1 bg-[#446644] rounded-full" />
                    <div className="absolute -right-1 top-8 w-1 h-1 bg-[#446644] rounded-full" />

                    <CpuChipIcon
                      size={20}
                      className={activeStageIndex === 3 && simulationState === "running" ? "animate-pulse" : ""}
                    />
                    <span className="text-[8.5px] font-mono font-bold tracking-wider mt-0.5">
                      {micro.stage4.chipLabel}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Fluid SVG Conduit: 4 ➔ Egress */}
            <InterStageConduit
              active={simulationState === "completed"}
              isTraversing={simulationState === "completed"}
            />

            {/* ── CARD 5: FINAL RESPONSE (Right egress) ── */}
            <div
              className={`w-[130px] shrink-0 p-4 rounded-sm border flex flex-col justify-between items-center text-center transition-all duration-300 ${
                simulationState === "completed"
                  ? "bg-[#0d160d] border-[#c5f82a] shadow-[0_0_18px_rgba(197,248,42,0.3)]"
                  : "bg-[#090d09] border-[#1c2a1c]"
              }`}
            >
              <div className="text-[10px] font-mono font-bold text-white tracking-wider">
                {board.finalResponse.title}
              </div>

              {/* Background-less SVG icon */}
              <div
                className={`my-3 w-12 h-12 rounded-sm border flex items-center justify-center transition-all ${
                  simulationState === "completed"
                    ? "border-[#c5f82a] bg-[#121c12] text-[#c5f82a] animate-keka-breathe"
                    : "border-[#243a24] bg-[#0c120c] text-[#c5f82a]"
                }`}
              >
                <FileCheckIcon size={24} />
              </div>

              <div className="text-[9.5px] font-mono text-[#889988] leading-tight line-clamp-2">
                {board.finalResponse.text}
              </div>
            </div>
          </div>

          {/* 3. BOTTOM INFRASTRUCTURE LAYER (STORAGE STORES WITH REAL-TIME STAGE SYNC) */}
          <div className="grid grid-cols-4 gap-4 px-36 pt-4 border-t border-dashed border-[#182618] mb-8">
            {board.stores.map((store, idx) => {
              // Store is active when corresponding stage is running
              const isStoreActive =
                simulationState === "running" &&
                ((idx === 0 && activeStageIndex === 0) ||
                  (idx === 1 && activeStageIndex === 2) ||
                  (idx === 2 && activeStageIndex === 1) ||
                  (idx === 3 && activeStageIndex === 3))

              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3 p-3 rounded-sm border transition-all ${
                    isStoreActive
                      ? "border-[#c5f82a] bg-[#0d160d] shadow-[0_0_12px_rgba(197,248,42,0.2)]"
                      : "border-[#162416] bg-[#080d08] hover:border-[#223322]"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-sm border flex items-center justify-center text-[#c5f82a] shrink-0 transition-colors ${
                      isStoreActive
                        ? "border-[#c5f82a] bg-[#121c12]"
                        : "border-[#203020] bg-[#0b100b]"
                    }`}
                  >
                    {store.iconType === "doc" ? (
                      <FileTextIcon size={16} />
                    ) : store.iconType === "vector" ? (
                      <DatabaseIcon size={16} />
                    ) : store.iconType === "graph" ? (
                      <NetworkGraphIcon size={16} />
                    ) : (
                      <ShieldIcon size={16} />
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] font-mono font-bold text-white flex items-center gap-1.5">
                      <span>{store.name}</span>
                      {isStoreActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#c5f82a] animate-ping" />
                      )}
                    </div>
                    <div className="text-[9px] font-mono text-[#778877]">
                      {store.sub}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* 4. BOTTOM FEEDBACK LOOP */}
          <div className="flex items-center justify-center pt-2">
            <div className="flex items-center gap-2.5 px-5 py-1.5 bg-[#090f09] border border-[#1b2b1b] rounded-full text-xs font-mono relative overflow-hidden">
              <span className="w-2.5 h-2.5 rounded-full border border-dashed border-[#c5f82a] flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-[#c5f82a] animate-ping" />
              </span>
              <span className="text-[#c5f82a] font-bold tracking-wider">FEEDBACK LOOP</span>
              <span className="text-[#334433]">•</span>
              <span className="text-[#778877]">Continuous quality monitoring • Invariant drift detection • Self-healing telemetry</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── LOWER SPLIT: LIVE KERNEL EXECUTION LOGS & PAYLOAD INSPECTOR ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x divide-[#162416] bg-[#060906]">
        {/* Left Column (6 cols): Live Kernel Execution Logs */}
        <div className="order-2 min-w-0 p-4 sm:p-8 lg:order-none lg:col-span-6 border-t border-[#162416] lg:border-t-0 flex flex-col justify-between bg-[#070b07]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[#142014]">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white tracking-wider uppercase">
                <TerminalIcon size={14} className="text-[#c5f82a]" />
                <span>LIVE KERNEL EXECUTION LOGS</span>
              </div>
              <span className="text-[11px] font-mono text-[#778877]">
                PACING: {speed === "1x" ? "1x READOUT" : "2x FAST"}
              </span>
            </div>

            <div className="font-mono text-xs text-[#779977] space-y-2 bg-[#050805] border border-[#162416] p-4 rounded-xs min-h-[170px] leading-relaxed wrap-anywhere">
              {board.logs.map((log, idx) => {
                const isVisible =
                  simulationState === "completed" ||
                  (simulationState !== "idle" && log.stageIndex <= activeStageIndex) ||
                  (simulationState === "idle" && idx < 2)

                const isCurrentLog =
                  simulationState === "running" && log.stageIndex === activeStageIndex

                if (!isVisible) return null

                return (
                  <div
                    key={idx}
                    className={`transition-opacity duration-300 ${
                      isCurrentLog
                        ? "text-[#c5f82a] font-bold"
                        : log.text.includes("OK") || log.text.includes("COMPLETE")
                          ? "text-white"
                          : "text-[#889988]"
                    }`}
                  >
                    {log.text}
                  </div>
                )
              })}

              {simulationState === "idle" && (
                <div className="text-[#556655] italic pt-1">
                  // Press "SIMULATE" to initiate deterministic kernel execution...
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#121c12] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#556655]">
            <span>ENGINE: NODE.JS v20 • DETERMINISTIC IN-MEMORY RUNTIME</span>
            <span className="text-emerald-400 font-semibold">● KERNEL READY</span>
          </div>
        </div>

        {/* Right Column (6 cols): Active Payload Transformation & Spec */}
        <div className="min-w-0 border-t border-[#162416] p-4 sm:p-8 lg:col-span-6 lg:border-t-0 flex flex-col justify-between bg-[#080d08]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-[#142014]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c5f82a]" />
                <span className="text-xs font-mono font-bold text-white tracking-wider uppercase">
                  PAYLOAD INSPECTOR // STAGE {currentInspected.num}
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#c5f82a] bg-[#121c12] px-2.5 py-0.5 rounded-xs border border-[#1f301f]">
                {currentInspected.payload.type}
              </span>
            </div>

            <p className="text-xs text-[#778877] font-sans mb-3">
              Inspecting real-time packet state as transformed by this pipeline stage:
            </p>

            {/* Code / Content Box */}
            <div className="p-4 bg-[#050805] border border-[#1a281a] rounded-xs font-mono text-xs text-[#a0cfa0] leading-relaxed mb-4 overflow-x-auto min-h-[90px]">
              <div className="text-[#556655] text-[10px] mb-1">
                // DATA BUFFER [STAGE {currentInspected.num}]
              </div>
              <pre className="text-white font-medium whitespace-pre-wrap wrap-anywhere font-mono">
                {currentInspected.payload.content}
              </pre>
            </div>

            <div className="text-[11px] font-mono text-[#667766] space-y-1">
              <div>
                <span className="text-[#889988]">SPEC: </span>
                <span>{currentInspected.payload.meta}</span>
              </div>
            </div>
          </div>

          <div className="hidden pt-4 border-t border-[#121c12] text-xs font-mono text-[#667766] lg:flex items-center justify-between">
            <span>Click any stage card above to inspect its real-time payload.</span>
            <span className="text-[#889988]">STAGE {currentInspected.num} / 04</span>
          </div>
        </div>
      </div>
    </div>
  )
}
