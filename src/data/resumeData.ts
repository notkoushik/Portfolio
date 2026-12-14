export interface Project {
  id: string
  num: string
  title: string
  subtitle: string
  year: string
  category: "ai" | "multi-tenant" | "realtime"
  categoryLabel: string
  stack: string[]
  summary: string
  bullets: string[]
  metrics: string[]
  architectureNote?: string
  githubUrl?: string
}

export interface Experience {
  company: string
  role: string
  period: string
  location: string
  isCurrent?: boolean
  bullets: string[]
  skills: string[]
}

export interface Achievement {
  title: string
  rank: string
  year: string
  organizer: string
  description: string
  metric: string
}

export interface Education {
  institution: string
  shortName: string
  degree: string
  period: string
  location: string
  score: string
}

export const RESUME_DATA = {
  personal: {
    name: "Koushik Botcha",
    firstName: "Koushik",
    lastName: "Botcha",
    monogram: "KB",
    headline: "Backend Software Engineer & AI Systems Architect",
    subheadline:
      "Specializing in scalable API architecture, relational database design, and AI systems integration.",
    email: "nanikoushik96@gmail.com",
    phone: "+91-7780740223",
    github: "https://github.com/notkoushik",
    githubHandle: "github.com/notkoushik",
    linkedin: "https://linkedin.com/in/koushik-botcha",
    linkedinHandle: "linkedin.com/in/koushik-botcha",
    location: "Hyderabad, Telangana",
    summary:
      "Backend Software Engineer specializing in scalable API architecture, relational database design, and AI systems integration. Experienced in designing layered, repository-pattern backends with Node.js, Express.js, and PostgreSQL, and in structuring retrieval-augmented generation pipelines with knowledge-graph-based context engineering.",
    status: "Available for Backend & AI Engineering Roles",
  },

  projects: [
    {
      id: "noesis",
      num: "01",
      title: "Noesis",
      subtitle: "AI Knowledge Reasoning Platform",
      year: "2026",
      category: "ai",
      categoryLabel: "AI & Knowledge Graphs",
      stack: [
        "Node.js",
        "PostgreSQL",
        "Prisma ORM",
        "Knowledge Graphs",
        "Hybrid RAG",
        "Gemini",
        "Groq",
      ],
      summary:
        "A next-generation AI reasoning backend engineered with clean architecture, combining knowledge-graph BFS/DFS traversal with semantic vector retrieval for context-efficient LLM prompting.",
      bullets: [
        "Designed a layered, clean-architecture backend separating the Knowledge Engine, Context Builder, and Prompt Builder into independent modules via a repository-pattern data-access layer over PostgreSQL and Prisma ORM.",
        "Engineered a Knowledge Graph as the core reasoning substrate, using BFS/DFS traversal to resolve concept dependencies and feed structured context into a hybrid retrieval pipeline.",
        "Implemented a Hybrid Retrieval-Augmented Generation pipeline combining graph traversal with semantic retrieval, and structured a Context Engineering layer for token-efficient prompt assembly.",
        "Architected a provider-abstraction layer for multi-provider LLM integration (Gemini, Groq), enabling zero-downtime model swaps over a tenant-ready relational schema.",
      ],
      metrics: [
        "BFS/DFS Concept Resolution",
        "SM-2 Spaced Repetition",
        "15 Vitest & Supertest Checks",
      ],
      architectureNote:
        "Knowledge Engine ──▶ Graph Traversal (BFS/DFS) ──▶ Context Engineering ──▶ Provider Layer (Gemini / Groq)",
      githubUrl: "https://github.com/notkoushik/Noesis",
    },
    {
      id: "onehrms",
      num: "02",
      title: "OneHrms",
      subtitle: "Multi-Tenant HRMS/CRM Platform",
      year: "2026",
      category: "multi-tenant",
      categoryLabel: "Enterprise Multi-Tenant",
      stack: [
        "Next.js",
        "TypeScript",
        "PostgreSQL",
        "RBAC",
        "JWT",
        "WebSocket",
        "Redis",
        "ZKTeco Biometric",
      ],
      summary:
        "Enterprise multi-tenant platform with granular role-based access control, real-time biometric device synchronization, network geofencing, and asynchronous job workers.",
      bullets: [
        "Designed a granular RBAC and access-control layer with tenant-defined custom roles and permission sets, enforced through reusable API-guard middleware and audit logging.",
        "Engineered attendance and leave subsystems integrating biometric (ZKTeco) device sync, network-based geofencing for remote attendance, and a rules-driven leave policy and balance engine.",
        "Implemented a configurable approval-workflow engine and a background job queue/worker to decouple long-running tasks (onboarding emails, payroll generation, biometric sync) from the request cycle, alongside a superadmin console for tenant provisioning and template management.",
      ],
      metrics: [
        "Granular Custom RBAC",
        "Biometric ZKTeco Sync",
        "Decoupled Worker Queue",
      ],
      architectureNote:
        "API Guard Middleware ──▶ Tenant Context ──▶ Policy Engine ──▶ Redis Worker Queue (Biometric / Payroll)",
      githubUrl: "https://github.com/notkoushik",
    },
    {
      id: "medtek",
      num: "03",
      title: "MedTek",
      subtitle: "Telemedicine Backend Platform",
      year: "2026",
      category: "realtime",
      categoryLabel: "Real-Time Telemedicine & AI",
      stack: [
        "Node.js",
        "Express.js",
        "PostgreSQL",
        "RBAC",
        "Google Gemini AI",
        "WebSockets",
        "Haversine",
      ],
      summary:
        "Mission-critical telemedicine backend featuring Google Gemini symptom-triage reasoning and real-time emergency dispatch using GPS streaming and Haversine distance estimation.",
      bullets: [
        "Architected a modular REST backend with role-based access control across patient, doctor, and admin actors over a normalised PostgreSQL schema.",
        "Structured an AI integration layer around Google Gemini for symptom triage and designed a real-time dispatch module using GPS streaming and Haversine-based distance estimation.",
      ],
      metrics: [
        "Multi-Role RBAC",
        "Gemini Symptom Triage",
        "Sub-second GPS Dispatch",
      ],
      architectureNote:
        "Patient Triage ──▶ Gemini AI Inference ──▶ Haversine Geo-Dispatch ──▶ Real-time WebSocket Stream",
      githubUrl: "https://github.com/notkoushik",
    },
    {
      id: "crm",
      num: "04",
      title: "Enterprise CRM",
      subtitle: "Zero-Cost Enterprise CRM Platform",
      year: "2026",
      category: "multi-tenant",
      categoryLabel: "Full-Stack Enterprise CRM",
      stack: [
        "TypeScript",
        "Express.js",
        "PostgreSQL",
        "AWS S3",
        "Swagger/OpenAPI",
        "Vitest",
        "Playwright",
      ],
      summary:
        "Production-grade CRM backend engineered at TechOptima with 97 REST endpoints across 21 modular TypeScript services, 24 normalized PostgreSQL tables (41 indexes), S3 presigned storage, and Exotel telephony webhooks.",
      bullets: [
        "Built 97 REST endpoints across 21 modular TypeScript server files with Helmet security headers, express-rate-limit, JWT/bcrypt RBAC, and interactive Swagger/OpenAPI documentation.",
        "Modeled 24 normalized PostgreSQL tables with 41 indexes supporting pipeline stage automation, call-log tracking, Exotel webhooks, Excel exports, and AWS S3 presigned document uploads.",
        "Verified API contracts and end-to-end flows with 45 automated test files (31 Vitest unit/API suites and 14 Playwright E2E specs) in an isolated Docker PostgreSQL environment.",
      ],
      metrics: [
        "97 REST Endpoints",
        "24 PG Tables / 41 Indexes",
        "45 Vitest & Playwright Suites",
      ],
      architectureNote:
        "RBAC + Rate-Limit ──▶ Express Services (97) ──▶ PostgreSQL (24 Tables) ──▶ AWS S3 / Exotel",
      githubUrl: "https://github.com/notkoushik",
    },
  ] as Project[],

  experience: [
    {
      company: "TechOptima Solutions Pvt. Ltd.",
      role: "Junior Software Developer",
      period: "Aug 2026 – Present",
      location: "Hyderabad, Telangana",
      isCurrent: true,
      bullets: [
        "Architected modular backend services across 4+ Node.js/Express applications using MVC and service-layer patterns, isolating business logic from data access for independent testability.",
        "Designed normalised PostgreSQL schemas with indexed foreign-key relationships to support multi-role access patterns across healthcare, sustainability, and security domains.",
        "Structured authentication layers using JWT and bcrypt, integrating multi-factor verification (biometric, NFC, Aadhaar XML) as pluggable middleware components.",
        "Integrated AI for symptom-triage inference and implemented a WebSocket layer for real-time GPS event streaming, decoupling long-running AI calls from the request-response cycle.",
      ],
      skills: [
        "Node.js",
        "Express.js",
        "PostgreSQL",
        "MVC",
        "JWT / MFA",
        "WebSockets",
        "AI Integration",
      ],
    },
    {
      company: "TechOptima Solutions Pvt. Ltd.",
      role: "Software Development Intern",
      period: "Jul 2025 – Jul 2026",
      location: "Hyderabad, Telangana",
      isCurrent: false,
      bullets: [
        "Contributed to core backend APIs, schema migrations, and relational query optimization for enterprise clients.",
        "Collaborated with senior engineers on layered service architecture, database indexing, and automated CI/CD pipeline deployments.",
      ],
      skills: [
        "REST APIs",
        "PostgreSQL",
        "Database Modeling",
        "Git",
        "Agile Delivery",
      ],
    },
  ] as Experience[],

  skills: [
    {
      category: "Languages",
      description: "Core runtime and query languages",
      items: ["JavaScript (ES6+)", "TypeScript", "Python", "SQL", "Dart"],
    },
    {
      category: "Backend & APIs",
      description: "High-throughput servers and protocol layers",
      items: [
        "Node.js",
        "Express.js",
        "Next.js",
        "FastAPI",
        "REST APIs",
        "GraphQL",
        "WebSocket",
        "JWT",
        "bcrypt",
      ],
    },
    {
      category: "AI Systems",
      description: "Knowledge reasoning, context engineering & LLMs",
      items: [
        "Knowledge Graphs",
        "RAG",
        "Context Engineering",
        "Prompt Engineering",
        "LLM Orchestration",
        "Gemini",
        "Groq",
      ],
    },
    {
      category: "Databases & ORMs",
      description: "Normalized schemas, indexing & caching layers",
      items: [
        "PostgreSQL",
        "Prisma ORM",
        "Sequelize ORM",
        "SQLite",
        "Redis",
        "Query Optimisation",
      ],
    },
    {
      category: "Architecture & Design",
      description: "Clean patterns and resilient system models",
      items: [
        "Repository Pattern",
        "Clean Architecture",
        "Layered Architecture",
        "MVC",
        "Multi-Tenant Design",
        "RBAC",
        "System Design",
        "Graph Traversal (BFS, DFS)",
      ],
    },
    {
      category: "Data Structures & Algorithms",
      description: "Algorithmic efficiency & structural analysis",
      items: [
        "Linked Lists",
        "Stacks",
        "Queues",
        "Recursion",
        "Time & Space Complexity (Big-O)",
        "Graph Traversal (BFS/DFS)",
      ],
    },
    {
      category: "DevOps & Tooling",
      description: "Containerization, automation & inspection",
      items: [
        "Docker",
        "GitHub Actions CI/CD",
        "Render",
        "Railway",
        "Git",
        "GitHub",
        "VS Code",
        "Postman",
      ],
    },
  ],

  ticker: [
    "NODE.JS",
    "POSTGRESQL",
    "PRISMA ORM",
    "KNOWLEDGE GRAPHS",
    "HYBRID RAG",
    "GEMINI",
    "GROQ",
    "NEXT.JS",
    "FASTAPI",
    "REDIS",
    "WEBSOCKETS",
    "DOCKER",
    "REPOSITORY PATTERN",
    "CLEAN ARCHITECTURE",
    "RBAC",
    "GRAPH TRAVERSAL (BFS/DFS)",
  ],

  achievements: [
    {
      title: "T-Hub Hackathon by Wincible",
      rank: "5th Place",
      year: "2024",
      organizer: "T-Hub & Wincible",
      description:
        "24-hour healthcare innovation challenge. Led team in building an intelligent emergency triage and real-time medical dispatch prototype under rigorous time constraints.",
      metric: "5th Place Team Lead",
    },
    {
      title: "Smart India Hackathon",
      rank: "National Finalist",
      year: "2024",
      organizer: "Ministry of Education, Govt. of India",
      description:
        "Selected into the Top 50 national finalist teams out of 10,000+ competing engineering teams nationwide across India.",
      metric: "Top 50 / 10,000+ Nationwide",
    },
    {
      title: "Best Final Year Project Award",
      rank: "1st Place Award",
      year: "2024",
      organizer: "Civil Engineering Dept., SRKR",
      description:
        "Engineered an AI Civil Infrastructure System for automated structural risk evaluation and data-driven defect assessment.",
      metric: "Department 1st Prize",
    },
  ] as Achievement[],

  education: [
    {
      institution: "Sagi Ramakrishna Raju Engineering College (SRKR)",
      shortName: "SRKR Engineering College",
      degree: "B.Tech – Civil Engineering",
      period: "2020 – 2024",
      location: "Bhimavaram, Andhra Pradesh",
      score: "CGPA: 7.69 / 10.0",
    },
    {
      institution: "Sri Chaitanya Junior College",
      shortName: "Sri Chaitanya",
      degree: "Board of Intermediate Education, Andhra Pradesh",
      period: "2018 – 2020",
      location: "Visakhapatnam, Andhra Pradesh",
      score: "81%",
    },
  ] as Education[],

  areasOfInterest: [
    "Backend Systems",
    "Software Architecture",
    "Platform Engineering",
    "Distributed Systems",
    "Data Structures & Algorithms",
    "AI Systems Design",
    "Database Modeling",
    "Cloud Engineering",
    "Developer Infrastructure",
    "Technical Mentorship",
  ],

  stats: [
    {
      value: "4+",
      label: "Production Backend Services",
      sub: "Layered MVC & Service Architecture",
    },
    {
      value: "Top 50",
      label: "Nationwide Finalist",
      sub: "Smart India Hackathon (10,000+ teams)",
    },
    {
      value: "3+",
      label: "System Blueprints",
      sub: "Clean Arch, Multi-Tenant & RAG",
    },
    {
      value: "100%",
      label: "Relational Integrity",
      sub: "Normalized Schemas & Indexing",
    },
  ],
}
