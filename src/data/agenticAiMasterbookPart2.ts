import type { AgenticChapter, AgenticQAItem } from './agenticAiMasterbookPart1';

export const AGENTIC_CHAPTERS_PART2: AgenticChapter[] = [
  {
    id: 'ch-11-safety-guardrails',
    page: 11,
    qRange: 'Q101–Q110',
    title: 'Safety, Security & Guardrails',
    pillar: 'safety-ops',
    summary:
      'Input, output, tool, and behavioral guardrails, prompt injection defense, content filtering, PII privacy, tool RBAC security, hallucination controls, and compliant agent architecture.',
    diagramTitle: 'Multi-Layer Agent Guardrail Defense Pipeline (Page 11)',
    diagramSubtitle:
      'Every prompt, tool invocation, and final response passes through policy checks, least-privilege validation, and audit telemetry.',
    mermaidCode: `flowchart LR
  IN["User Input"] --> IG["Input Guardrail (Injection & PII Check)"]
  IG --> LLM["Agent LLM Core"]
  LLM --> TG["Tool Guardrail (Allowlist · RBAC · Budget Cap)"]
  TG --> EXEC["Sandboxed Tool Execution"]
  EXEC --> LLM
  LLM --> OG["Output Guardrail (Groundedness & Content Filter)"]
  OG --> OUT["Safe Compliant Response"]`,
    keyTakeaways: [
      'Defense in depth requires four guardrail layers: input filtering, tool authorization, behavioral caps (steps/cost), and output verification.',
      'Defend against prompt injection via strict system/user separation, input sanitization, and least-privilege tool scoping.',
      'Mitigate hallucinations by grounding answers in verified RAG sources, requiring citations, and validating schemas.',
    ],
  },
  {
    id: 'ch-12-applied-tools-mcp',
    page: 12,
    qRange: 'Q111–Q120',
    title: 'Tool Use, Integrations & MCP (Applied)',
    pillar: 'tools-frameworks',
    summary:
      'End-to-end function calling runtime flow, tool contract anatomy, tool categories (Search, Code, Data, API, File), Model Context Protocol (MCP), REST integration, and production error/retry resilience.',
    diagramTitle: 'Function Calling & MCP Tool Execution Flow (Page 12)',
    diagramSubtitle:
      'LLM selects a typed function or MCP tool with JSON arguments, executes against external APIs, and handles retries/fallbacks.',
    mermaidCode: `flowchart LR
  Q["User Query"] --> LLM["LLM (Choose Tool + JSON Args)"]
  LLM --> MCP["Tool Runtime / MCP Server"]
  MCP --> API["External API · SQL · Python REPL · Files"]
  API -->|"Result / Structured Error"| MCP
  MCP -->|"Observation"| LLM
  LLM --> ANS["Final Grounded Response"]`,
    keyTakeaways: [
      'Every reliable tool needs four elements: unique Name, sharp Description, strict Input Schema, and deterministic Execution Handler.',
      'MCP (Model Context Protocol) standardizes how agents securely discover and connect to external tools and data sources.',
      'Production tool reliability requires exponential-backoff retries, hard timeouts, schema checks, and fallback paths.',
    ],
  },
  {
    id: 'ch-13-production-rag',
    page: 13,
    qRange: 'Q121–Q130',
    title: 'RAG, Knowledge & Data (Production)',
    pillar: 'memory-rag',
    summary:
      'Production RAG architecture, chunking strategies, embeddings, vector DB landscape (Pinecone, Weaviate, Qdrant, Milvus, Chroma, FAISS), RAG vs. Fine-Tuning trade-offs, RAG evaluation, and scaling large knowledge bases.',
    diagramTitle: 'Production RAG Indexing & Query Pipeline (Page 13)',
    diagramSubtitle:
      'Documents are chunked and embedded into scalable vector stores; queries combine metadata filters, hybrid search, and caching.',
    mermaidCode: `flowchart LR
  DOCS["Enterprise Docs"] --> CHUNK["Section-Aware Chunking"]
  CHUNK --> EMB["Embedding Model"]
  EMB --> VDB["Vector DB (Qdrant / Milvus / Pinecone)"]
  Q["User Query"] --> CACHE["Query Cache"]
  CACHE --> RET["Hybrid Retriever + Metadata Filters"]
  VDB --> RET
  RET --> LLM["LLM Grounded Generation"]
  LLM --> OUT["Cited Response"]`,
    keyTakeaways: [
      'Chunking balances semantic coherence with context window limits so retrieval returns focused evidence without noise.',
      'Choose RAG for fast-changing private knowledge at lower cost; choose Fine-Tuning to adapt model behavior, style, or deep domain skills.',
      'Scale large KBs with topic-aware chunking, metadata filtering (date/source/tenant), hybrid search, and query caching.',
    ],
  },
  {
    id: 'ch-14-production-memory',
    page: 14,
    qRange: 'Q131–Q140',
    title: 'Memory in AI Agents (Implementation)',
    pillar: 'memory-rag',
    summary:
      'Engineering layered memory (short-term working, long-term persistent, episodic logs, semantic stores), storage tech stacks (Redis, PostgreSQL, vector DBs), Short-Term vs. Long-Term trade-offs, and production compaction.',
    diagramTitle: 'Layered Production Agent Memory Stack (Page 14)',
    diagramSubtitle:
      'Active session context lives in-context/Redis while structured preferences, episodic runs, and semantic knowledge persist in SQL and vector DBs.',
    mermaidCode: `flowchart TD
  IN["User Turn"] --> STM["Short-Term / Working Memory (Context + Redis)"]
  STM --> LLM["LLM Reasoning Core"]
  LLM <--> LTM["Long-Term Memory (PostgreSQL + Vector DB)"]
  LTM --> EP["Episodic Runs & Outcomes"]
  LTM --> SEM["Semantic Domain Policies & Facts"]
  LLM --> COMP["Summarization & TTL Cleanup"]
  COMP --> LTM`,
    keyTakeaways: [
      'Layer memory by latency and lifespan: in-context/Redis for active tasks, PostgreSQL/vector DBs for cross-session persistence.',
      'Prevent prompt bloat via rolling conversation summarization, selective fact extraction, and TTL cleanup for stale records.',
      'Metadata filtering (user_id, tenant_id, recency) prevents cross-user leakage and keeps memory retrieval accurate.',
    ],
  },
  {
    id: 'ch-15-applied-planning',
    page: 15,
    qRange: 'Q141–Q150',
    title: 'Planning, Reasoning & Task Execution',
    pillar: 'reasoning-planning',
    summary:
      'Applied planning techniques (Zero-shot, ReAct, Plan-and-Execute, Tree of Thoughts, Hierarchical), execution loops, self-reflection on long tasks, task decomposition, and planning evaluation metrics.',
    diagramTitle: 'Tree of Thoughts (ToT) Branch Exploration (Page 15)',
    diagramSubtitle:
      'The planner expands candidate branches (Plan A, B, C), scores sub-steps, prunes weak paths, and commits to the winning trajectory.',
    mermaidCode: `flowchart TD
  G["Complex Goal"] --> PA["Plan A"]
  G --> PB["Plan B"]
  G --> PC["Plan C"]
  PA --> A1["Step A1 (Pruned)"]
  PA --> A2["Step A2"]
  PB --> B1["Step B1 (High Score)"]
  PB --> B2["Step B2 -> Selected Solution"]
  PC --> C1["Step C1 (Pruned)"]`,
    keyTakeaways: [
      'Plan-and-Execute separates upfront strategy generation from deterministic step execution with replanning on surprises.',
      'Long-horizon reliability combines structured planning, external memory, grounded tool calls, and self-reflection.',
      'Measure planning quality via goal success rate, logical step validity, step/tool efficiency, and failure-recovery robustness.',
    ],
  },
  {
    id: 'ch-16-applied-mas',
    page: 16,
    qRange: 'Q151–Q160',
    title: 'Multi-Agent Systems & Collaboration (Applied)',
    pillar: 'multi-agent',
    summary:
      'When to adopt MAS over single agents, canonical specialist roles (Planner, Researcher, Executor, Critic), JSON/state communication, Orchestration vs. Coordination, 5-step MAS design, frameworks (LangGraph, CrewAI, AutoGen, OpenAI Agents SDK), and real-world workflows.',
    diagramTitle: 'Role-Based Multi-Agent Workflow (Page 16)',
    diagramSubtitle:
      'Planner, Researcher, Executor, and Reviewer collaborate via typed shared state under an orchestration runtime.',
    mermaidCode: `flowchart LR
  GOAL["User Request"] --> PL["Planner Agent"]
  PL --> RES["Researcher Agent"]
  RES --> EX["Executor Agent"]
  EX --> REV["Reviewer / Critic Agent"]
  REV -->|"Needs Fix"| EX
  REV -->|"Approved"| OUT["Verified Final Output"]`,
    keyTakeaways: [
      'Use multiple agents when workflows require distinct tool scopes, independent verification, or parallel specialist execution.',
      'Orchestration governs global workflow control (LangGraph/CrewAI/AutoGen); coordination handles local peer message passing and shared memory.',
      'Match framework to need: LangGraph for deterministic stateful graphs, CrewAI for role-based teams, AutoGen for flexible research loops, OpenAI Agents SDK for production handoffs.',
    ],
  },
  {
    id: 'ch-17-deployment-cost',
    page: 17,
    qRange: 'Q161–Q170',
    title: 'Deployment, Observability & Cost',
    pillar: 'safety-ops',
    summary:
      '5-step production deployment (Docker, Kubernetes, Vault secrets, observability, CI/CD), horizontal scaling with queues/caches, production component topology, FinOps cost optimization, and OpenAI vs. Anthropic vs. Google vs. AWS Bedrock.',
    diagramTitle: 'Production Scalable Agent Deployment Architecture (Page 17)',
    diagramSubtitle:
      'Stateless containerized agent replicas sit behind a load balancer and async queue, connected to LLM routing, memory stores, tools, and telemetry.',
    mermaidCode: `flowchart LR
  CL["Client UI / API"] --> LB["Load Balancer & API Gateway"]
  LB --> PODS["Stateless Agent Pods (Docker / K8s)"]
  PODS <--> Q["Async Job Queue (Kafka / Redis)"]
  PODS <--> LLM["LLM Router (OpenAI · Anthropic · Gemini · Bedrock)"]
  PODS <--> MEM["Memory & Cache (Redis · Vector DB · SQL)"]
  PODS <--> TOOLS["External Tools & APIs"]
  PODS --> OBS["Observability (LangSmith · OpenTelemetry · Arize)"]`,
    keyTakeaways: [
      'Keep agent pods stateless so Kubernetes can autoscale on CPU/queue depth while Redis/DBs hold session checkpoints.',
      'Cut production LLM spend by routing simple steps to smaller models, caching repeated queries, and enforcing per-task step/token caps.',
      'Choose model providers by workload fit: general tooling (OpenAI), long-context complex reasoning (Anthropic), large multimodal/search context (Google Gemini), and managed enterprise multi-model compliance (AWS Bedrock).',
    ],
  },
  {
    id: 'ch-18-use-cases-future',
    page: 18,
    qRange: 'Q171–Q180',
    title: 'Use Cases, Limitations & Future',
    pillar: 'safety-ops',
    summary:
      'Enterprise, education, and SRE use cases, current technical limitations, real-world safety risks (destructive actions, runaway cost, data leaks), risk mitigation with HITL/RBAC, industry state, and 3–5 year evolution outlook.',
    diagramTitle: 'Human-in-the-Loop (HITL) Risk Mitigation Flow (Page 18)',
    diagramSubtitle:
      'Low-risk read actions run autonomously while high-impact mutations pause for RBAC policy validation and human approval.',
    mermaidCode: `flowchart LR
  ACT["Proposed Agent Action"] --> RISK{"Action Risk Level?"}
  RISK -->|"Read-Only / Low Risk"| AUTO["Execute Automatically"]
  RISK -->|"Write / Financial / Destructive"| HITL["Pause & Request Human Approval"]
  HITL -->|"Approved"| AUTO
  HITL -->|"Rejected"| REV["Replan / Safe Fallback"]
  AUTO --> AUDIT["Immutable Audit Log & Alerting"]`,
    keyTakeaways: [
      'Highest-ROI deployments today are software engineering, customer support automation, internal research, data analytics, and SRE triage.',
      'Mitigate destructive or expensive agent errors using strict RBAC, Human-in-the-Loop (HITL) gates, sandboxed testing, and spend limits.',
      'Over the next 3–5 years, agents will mature toward reliable long-horizon memory, standardized MAS protocols, and regulated vertical domain adoption.',
    ],
  },
  {
    id: 'ch-19-project-design',
    page: 19,
    qRange: 'Q181–Q190',
    title: 'Project Design, Architecture & Best Practices',
    pillar: 'foundations',
    summary:
      '5-step end-to-end project design, portfolio project blueprints, production architecture, LLM selection criteria, modular tool layers, multi-level memory, error classification/backoff, best practices, and typical Agentic AI tech stack.',
    diagramTitle: 'End-to-End Production Agentic AI System (Page 19)',
    diagramSubtitle:
      'User UI/API interacts with a Planner+Executor agent backed by LLM reasoning, modular tools, tiered memory, and day-1 observability.',
    mermaidCode: `flowchart TD
  U["User (Web UI / API)"] --> AG["Agent Service (Planner + Executor)"]
  AG <--> LLM["LLM Reasoning Layer"]
  AG <--> TL["Modular Tool Layer (REST · SQL · Code)"]
  AG <--> MEM["Tiered Memory (Short-Term · Long-Term · Episodic)"]
  AG --> OBS["Observability (Logs · Traces · Metrics · Alerts)"]`,
    keyTakeaways: [
      'Start every agent project with a narrow, measurable scope and wire observability traces on day one.',
      'Select LLMs by balancing task reasoning complexity, latency/cost budgets, context window, and self-hosted vs. API compliance.',
      'Classify failures into LLM, tool/API, or data errors so transient faults retry with backoff while permanent errors fail gracefully.',
    ],
  },
  {
    id: 'ch-20-summary-interview',
    page: 20,
    qRange: 'Q191–Q200',
    title: 'Comparison, Evaluation & Interview Mastery',
    pillar: 'safety-ops',
    summary:
      'Final Generative vs. Agentic AI comparison, key evaluation KPIs, comparing LangGraph vs. CrewAI vs. AutoGen, 5-level agent testing strategy, reliability & security checklists, design patterns, cost optimization, and Q200 interview takeaways.',
    diagramTitle: '5-Level Agentic AI Testing Pyramid (Page 20)',
    diagramSubtitle:
      'Production readiness layers deterministic tool unit tests beneath agent reasoning, end-to-end, robustness, and safety red-team suites.',
    mermaidCode: `flowchart TD
  L5["Level 5: Safety & Policy Red-Teaming"] --> L4["Level 4: Robustness & Fault Injection Tests"]
  L4 --> L3["Level 3: End-to-End Workflow Evaluation"]
  L3 --> L2["Level 2: Agent Planning & Tool-Selection Tests"]
  L2 --> L1["Level 1: Deterministic Unit Tests (Tools · Schemas · APIs)"]`,
    keyTakeaways: [
      'Test agents across five levels: unit (tools), agent reasoning, end-to-end workflows, fault robustness, and safety guardrails.',
      'Know the five canonical patterns cold: Planner-Executor, ReAct, Tool-Using Agent, Multi-Agent (MAS), and Human-in-the-Loop (HITL).',
      'To ace Agentic AI interviews, pair strong fundamentals with a whiteboardable end-to-end project highlighting trade-offs, safety, cost, and reliability.',
    ],
  },
];

export const AGENTIC_QA_PART2: AgenticQAItem[] = [
  // ================= PAGE 11: Q101–Q110 (Safety, Security & Guardrails) =================
  {
    number: 101,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'What are AI guardrails?',
    answer:
      'AI guardrails are programmatic rules, classifiers, policy checks, and runtime constraints that keep LLMs and agents safe, compliant, and predictable—blocking harmful inputs/outputs, restricting sensitive tools, and validating response structure.',
  },
  {
    number: 102,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'Why are guardrails important in agentic systems?',
    answer:
      'Because agents can execute external side effects, guardrails prevent harmful or unauthorized actions, enforce regulatory compliance, curb hallucinations, restrict data access, and protect user trust in production.',
  },
  {
    number: 103,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'What are the main types of guardrails?',
    answer:
      'Production agent harnesses enforce four complementary guardrail layers.',
    bullets: [
      'Input Guardrails: Detect prompt injection, jailbreaks, toxicity, and sensitive PII before LLM invocation.',
      'Tool Guardrails: Enforce tool allowlists, argument schema validation, and RBAC permissions.',
      'Behavioral Guardrails: Cap maximum loop iterations, execution time, token spend, and external API rate.',
      'Output Guardrails: Verify factual grounding, schema compliance, tone, and policy safety before returning to users.',
    ],
  },
  {
    number: 104,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'How do you prevent prompt injection attacks?',
    answer:
      'Combine prompt hygiene with strict runtime privilege isolation rather than trusting prompt text alone.',
    bullets: [
      'Sanitize and inspect user inputs and untrusted retrieved documents before inserting them into prompts.',
      'Maintain strict structural separation between trusted system instructions and untrusted user/tool data.',
      'Scope tool permissions tightly (least privilege) and require HITL approval for sensitive state mutations.',
      'Run dedicated input/output injection classifiers and alert on anomalous tool-call patterns.',
    ],
  },
  {
    number: 105,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'What is a content filter?',
    answer:
      'A content filter is a classifier or rule engine that scans agent inputs and outputs in real time to detect and block abusive, unsafe, non-compliant, or sensitive-data content.',
  },
  {
    number: 106,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'How do you ensure data privacy in AI agents?',
    answer:
      'Protect sensitive user and enterprise information across prompts, memory, and model providers.',
    bullets: [
      'Detect and mask/anonymize PII (SSNs, cards, secrets) before sending prompts to external models.',
      'Enforce tenant-isolated, least-privilege access control on RAG documents and memory stores.',
      'Use private VPC endpoints, zero-retention enterprise agreements, or self-hosted models for regulated data.',
      'Encrypt all state, logs, and checkpoints both in transit (TLS) and at rest (KMS).',
    ],
  },
  {
    number: 107,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'What is tool security?',
    answer:
      'Tool security ensures an agent can only invoke explicitly allowlisted tools with verified user authorization, narrowly scoped API credentials, strict argument validation, rate limits, and sandboxed execution.',
  },
  {
    number: 108,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'How do you handle hallucinations in AI agents?',
    answer:
      'Ground generation in trusted RAG sources, require explicit inline citations to retrieved chunks, run verification or self-reflection passes against tool outputs, validate final outputs against schemas/rules, and abstain when evidence is insufficient.',
  },
  {
    number: 109,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'What are the key security risks in agentic systems?',
    answer:
      'Autonomous tool-using systems expand the attack surface beyond passive chat models.',
    bullets: [
      'Direct and indirect prompt injection / jailbreaks hijacking agent instructions.',
      'Uncontrolled tool execution (arbitrary shell commands, destructive SQL writes, SSRF).',
      'Sensitive data exfiltration across tenant boundaries via memory or RAG.',
      'Excessive agency / over-privileged credentials granted to agent service accounts.',
      'Denial-of-wallet cost abuse through infinite reasoning loops or repeated expensive tool calls.',
    ],
  },
  {
    number: 110,
    chapterId: 'ch-11-safety-guardrails',
    page: 11,
    pillar: 'safety-ops',
    question: 'How do you design a safe and compliant agentic system?',
    answer:
      'Embed safety into architecture from day one across five steps.',
    bullets: [
      '1. Define explicit compliance policies, allowed actions, and out-of-scope boundaries.',
      '2. Deploy multi-layer guardrails across inputs, tool calls, behavior limits, and outputs.',
      '3. Enforce least-privilege tool credentials and HITL approval gates for critical mutations.',
      '4. Enable immutable audit logs, spend caps, and real-time anomaly alerting.',
      '5. Run recurring adversarial red-teaming, bias audits, and regression evaluations.',
    ],
  },

  // ================= PAGE 12: Q111–Q120 (Tool Use, Integrations & APIs - Applied) =================
  {
    number: 111,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'What is tool use in Agentic AI (applied engineering perspective)?',
    answer:
      'Tool use lets an agent invoke deterministic external services—search engines, Python sandboxes, SQL databases, and REST APIs—to fetch live facts and perform real-world mutations reliably.',
  },
  {
    number: 112,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'Why is tool use essential for real-world AI agents?',
    answer:
      'Without tools, an LLM is limited to static text generation; tool use enables exact math, real-time data retrieval, database queries/updates, and code execution—turning reasoning into practical reliability.',
  },
  {
    number: 113,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'How does the end-to-end function calling flow work in LLMs?',
    answer:
      'The runtime executes a four-stage loop: (1) User Query + tool schemas are sent to the LLM, (2) LLM returns a structured function name + JSON arguments, (3) Application runtime executes the external tool/API, and (4) Tool output is returned to the LLM to synthesize the final response.',
  },
  {
    number: 114,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'How do you define a clean tool contract for an AI agent?',
    answer:
      'Every well-engineered tool specification includes four explicit components.',
    bullets: [
      'Name: Unique, unambiguous identifier (e.g., query_order_status).',
      'Description: Concise guidance explaining when to call—and when not to call—the tool.',
      'Input Schema: Typed JSON Schema / Pydantic contract with constraints and parameter docs.',
      'Execution Handler: Deterministic function returning structured JSON or actionable errors.',
    ],
  },
  {
    number: 115,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'What are the most common types of tools used in agents?',
    answer:
      'Production agents typically compose five tool families.',
    bullets: [
      'Search Tools: Live web search and news APIs (e.g., SerpAPI, Tavily).',
      'Code Tools: Sandboxed Python REPL, shell, or test runners.',
      'Data Tools: Read-scoped SQL databases, analytics warehouses, and vector DB retrievers.',
      'API Tools: External SaaS and REST/GraphQL integrations (CRM, weather, ticketing, payments).',
      'File Tools: Document parsers and writers for PDF, CSV, JSON, and spreadsheets.',
    ],
  },
  {
    number: 116,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'How does an agent decide which tool to use?',
    answer:
      'The LLM compares the user query and active task plan against the descriptions, names, and parameter schemas of every registered tool—selecting the tool (or ordered chain of tools) that best bridges the missing capability.',
  },
  {
    number: 117,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'How do tools compare with plugins in applied agent architectures?',
    answer:
      'In production systems, tools are granular, composable functions/APIs owned by your harness, while plugins are pre-packaged extensions bundling multiple tools and external auth flows.',
    comparisonTable: {
      id: 'tbl-applied-tools-vs-plugins',
      title: 'Tools vs. Plugins (Applied Architecture)',
      chapterPage: 12,
      questionNumber: 117,
      headers: ['Dimension', 'Tools', 'Plugins'],
      rows: [
        ['Building Block', 'Atomic functions or API wrappers', 'Pre-built bundled multi-tool extensions'],
        ['Granularity', 'Narrow, single-responsibility action', 'Multi-tool integration package with auth'],
        ['Examples', 'run_sql(), search_web()', 'Web Browsing or Code Interpreter plugin'],
      ],
    },
  },
  {
    number: 118,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'What is MCP (Model Context Protocol)?',
    answer:
      'Model Context Protocol (MCP), introduced by Anthropic, is an open client-server protocol providing a standardized, secure interface for LLMs and agents to discover and connect to external tools, data resources, and prompt templates without bespoke N×M glue code.',
  },
  {
    number: 119,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'How do you integrate external APIs into an agent?',
    answer:
      'Wrap the HTTP client call inside a typed tool function with explicit request/response Pydantic or JSON schemas, inject credentials securely from a secret manager (never inside prompts), enforce timeouts, and register it in the agent’s tool registry or MCP server.',
  },
  {
    number: 120,
    chapterId: 'ch-12-applied-tools-mcp',
    page: 12,
    pillar: 'tools-frameworks',
    question: 'How do you handle errors and reliability in production tool use?',
    answer:
      'Build defensive wrappers around every external tool invocation.',
    bullets: [
      'Retry transient network/5xx errors with capped exponential backoff and jitter.',
      'Enforce strict per-call timeouts and circuit breakers for degraded downstream APIs.',
      'Return clear, structured error hints so the LLM can fix malformed parameters or choose a fallback.',
      'Validate both input arguments and external API responses against strict schemas.',
    ],
  },

  // ================= PAGE 13: Q121–Q130 (RAG, Knowledge & Data - Production) =================
  {
    number: 121,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'Explain RAG end to end in a production system.',
    answer:
      'Offline, source documents are cleaned, chunked, embedded, and indexed into a vector/search store. Online, a User Query is embedded and sent to a Retriever to fetch the top relevant passages from the knowledge base, which are injected into the LLM prompt to synthesize a grounded Final Response.',
  },
  {
    number: 122,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'Why does RAG matter so much in agentic systems?',
    answer:
      'RAG keeps agent reasoning grounded in fresh, private domain knowledge without costly retraining—slashing hallucinations, enabling verifiable source citations, and improving factual reliability on enterprise tasks.',
  },
  {
    number: 123,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'What are the six core components of a RAG system?',
    answer:
      'A complete RAG pipeline links six modular building blocks: (1) Data Sources (PDFs, wikis, DBs, APIs), (2) Chunking Pipeline, (3) Embedding Model, (4) Vector / Hybrid Store, (5) Retriever (+ optional Reranker), and (6) Grounded LLM Generator.',
  },
  {
    number: 124,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'What is chunking and why is it needed?',
    answer:
      'Chunking splits long documents into smaller, semantically coherent passages (often with overlap or heading hierarchy) so embeddings capture focused meaning, retrieval returns precise snippets, context windows are used efficiently, and irrelevant noise is minimized.',
  },
  {
    number: 125,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'What is the role of embeddings in RAG?',
    answer:
      'Embeddings transform both document chunks and incoming queries into dense numeric vectors capturing semantic similarity, allowing the retriever to match conceptually related passages even when exact wording differs.',
  },
  {
    number: 126,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'What are the most popular vector databases?',
    answer:
      'Widely adopted vector databases and indexes include Pinecone (managed serverless), Weaviate (hybrid vector + GraphQL), Qdrant (high-performance Rust with rich payload filtering), Milvus (distributed enterprise scale), Chroma (lightweight developer-first), and FAISS (in-memory library by Meta).',
  },
  {
    number: 127,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'What is the role of a retriever in RAG?',
    answer:
      'The retriever executes similarity, keyword, or hybrid search with metadata filters against the vector/document store and selects the top-k candidate chunks passed to reranking and generation.',
  },
  {
    number: 128,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'What is the difference between RAG and Fine-Tuning?',
    answer:
      'RAG injects fresh external knowledge dynamically at inference time, whereas Fine-Tuning updates model weights to internalize new styles, formats, or specialized task behaviors.',
    comparisonTable: {
      id: 'tbl-rag-vs-finetuning',
      title: 'RAG vs. Fine-Tuning',
      chapterPage: 13,
      questionNumber: 128,
      headers: ['Dimension', 'RAG', 'Fine-Tuning'],
      rows: [
        ['Core Mechanism', 'Retrieve external data & augment prompt', 'Train and update model weights'],
        ['Data Freshness', 'Instant — re-index updated documents', 'Slow — requires retraining and redeployment'],
        ['Cost & Effort', 'Lower compute & operational overhead', 'Higher GPU training & dataset curation cost'],
        ['Best Fit', 'Up-to-date, private, citable enterprise data', 'Specialized tone, schema mastery, or domain skills'],
      ],
    },
  },
  {
    number: 129,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'How do you evaluate a production RAG system?',
    answer:
      'Evaluate retrieval and generation independently so bottlenecks are easy to diagnose.',
    bullets: [
      'Retrieval Quality: Context precision and context recall (did top-k contain the right evidence?).',
      'Faithfulness / Groundedness: Does every claim in the answer follow strictly from retrieved chunks?',
      'Answer Relevance: Does the generated answer directly address the user’s question?',
      'Answer Correctness: End-to-end factual accuracy against gold-standard benchmarks.',
    ],
  },
  {
    number: 130,
    chapterId: 'ch-13-production-rag',
    page: 13,
    pillar: 'memory-rag',
    question: 'How do you handle large-scale knowledge bases in RAG?',
    answer:
      'Combine smart indexing with narrowed search spaces and caching.',
    bullets: [
      'Use section/topic-aware hierarchical chunking instead of naive fixed-character splits.',
      'Deploy horizontally scalable vector databases (Milvus, Qdrant, Pinecone) with HNSW/PQ quantization.',
      'Apply metadata pre-filters (date, tenant, department, document type) to prune search space.',
      'Use hybrid search (vector + BM25) plus cross-encoder reranking and semantic query/response caching.',
    ],
  },

  // ================= PAGE 14: Q131–Q140 (Memory in AI Agents - Implementation) =================
  {
    number: 131,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'What is agent memory from an engineering standpoint?',
    answer:
      'Engineering-grade agent memory is the state and retrieval subsystem that captures, indexes, recalls, and expires user context, past tool results, and task trajectories to deliver consistent multi-turn execution.',
  },
  {
    number: 132,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'Why is memory essential in production agents?',
    answer:
      'Memory maintains continuity across long-running workflows, personalizes responses to user preferences, avoids repeating expensive tool/API lookups, and lets the agent improve from past outcomes.',
  },
  {
    number: 133,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'What are the four core memory layers implemented in production?',
    answer:
      'Most production agents organize memory into four distinct layers: Short-Term (Working) Memory for active turns, Long-Term Memory for durable cross-session records, Episodic Memory for historical task runs, and Semantic Memory for domain knowledge and policies.',
  },
  {
    number: 134,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'How does short-term memory work under the hood?',
    answer:
      'Short-term memory buffers recent messages, active plan steps, and tool observations inside the LLM’s prompt context window (often backed by Redis or graph thread state) so each turn has immediate situational awareness.',
  },
  {
    number: 135,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'How does long-term memory work under the hood?',
    answer:
      'Long-term memory extracts durable facts (user profiles, coding conventions, project constraints) after sessions, persists them in PostgreSQL and vector databases, and retrieves relevant entries on demand via metadata-filtered semantic search.',
  },
  {
    number: 136,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'How is episodic memory used in practice?',
    answer:
      'Episodic memory logs structured past interactions, tool trajectories, and outcomes (for example, remembering which SQL table join or remediation command resolved an alert last time) so the agent retrieves proven fixes as few-shot guidance.',
  },
  {
    number: 137,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'How is semantic memory used in practice?',
    answer:
      'Semantic memory maintains curated, structured domain concepts—system architecture maps, product specifications, and company policies—that anchor the agent’s reasoning across all users and sessions.',
  },
  {
    number: 138,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'How is agent memory implemented in a real tech stack?',
    answer:
      'Teams combine in-memory/Redis session caches for low-latency working state, PostgreSQL for structured user profiles and thread checkpoints, vector DBs (Pinecone, Qdrant, Milvus) for semantic recall, and framework primitives (LangGraph checkpointers/stores).',
  },
  {
    number: 139,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'Compare Short-Term Memory vs. Long-Term Memory.',
    answer:
      'Short-term memory optimizes immediate in-session continuity within context limits, whereas long-term memory provides durable cross-session recall via external databases.',
    comparisonTable: {
      id: 'tbl-short-vs-long-memory',
      title: 'Short-Term vs. Long-Term Agent Memory',
      chapterPage: 14,
      questionNumber: 139,
      headers: ['Dimension', 'Short-Term Memory', 'Long-Term Memory'],
      rows: [
        ['Purpose', 'Active conversation & current task state', 'Persistent history, preferences & knowledge'],
        ['Duration', 'Single session or workflow run', 'Across sessions (weeks, months, permanent)'],
        ['Storage', 'LLM context window / in-memory / Redis', 'External Vector DB + Relational SQL DB'],
        ['Example', 'Recent chat turns & active tool results', 'User preferences, past projects & learned fixes'],
      ],
    },
  },
  {
    number: 140,
    chapterId: 'ch-14-production-memory',
    page: 14,
    pillar: 'memory-rag',
    question: 'How do you manage agent memory efficiently in production?',
    answer:
      'Prevent runaway context costs and retrieval drift with disciplined hygiene.',
    bullets: [
      'Separate fast working state from persistent long-term stores.',
      'Apply rolling conversation summarization/compaction before context limits are hit.',
      'Write only high-signal structured facts—not raw noisy transcripts—into long-term memory.',
      'Use strict tenant/user metadata filters and TTL expiration to purge stale records.',
    ],
  },

  // ================= PAGE 15: Q141–Q150 (Planning, Reasoning & Task Execution - Applied) =================
  {
    number: 141,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'What is planning inside an applied AI agent?',
    answer:
      'Applied planning translates an ambiguous high-level request into a concrete, ordered sequence of executable sub-tasks and tool calls while accounting for prerequisites, constraints, and error paths.',
  },
  {
    number: 142,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'Why does explicit planning matter for agent performance?',
    answer:
      'Explicit planning unlocks complex multi-step workflows, improves end-to-end reliability, enforces proper tool ordering (e.g., fetch schema before writing SQL), and reduces wasted redundant LLM/tool calls.',
  },
  {
    number: 143,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'What are the most common planning techniques in Agentic AI?',
    answer:
      'Engineers pick from five proven planning patterns based on task complexity and latency budget.',
    bullets: [
      'Zero-Shot Planning: Direct single-pass plan generation for straightforward tasks.',
      'ReAct: Step-by-step interleaved Thought → Action → Observation.',
      'Plan-and-Execute: Upfront full plan followed by sequential execution and replanning.',
      'Tree of Thoughts (ToT): Branching exploration with scoring and pruning.',
      'Hierarchical Planning: Recursive goal → sub-goal → atomic task decomposition.',
    ],
  },
  {
    number: 144,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'How does the ReAct loop work in action?',
    answer:
      'In each cycle the agent outputs a Thought (reasoning about what is missing), executes an Action (calling a tool with structured arguments), reads the Observation (returned result), and repeats until it has enough evidence to answer.',
  },
  {
    number: 145,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'What is the Plan-and-Execute pattern?',
    answer:
      'Plan-and-Execute decouples strategy from execution into two stages: (1) a Planner LLM generates an explicit multi-step checklist upfront, and (2) an Executor (often a faster/cheaper model) executes each step with tools while updating state and triggering replanning only if an observation invalidates the plan.',
  },
  {
    number: 146,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'How does Tree of Thoughts (ToT) explore solutions?',
    answer:
      'Given a Goal, ToT generates multiple candidate plan branches (Plan A → A1/A2, Plan B → B1/B2, Plan C → C1/C2), evaluates intermediate promise at each node, prunes low-scoring branches early, and expands the highest-value path to completion.',
  },
  {
    number: 147,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'How does self-reflection improve task execution?',
    answer:
      'After generating a draft or observing a failed test/tool call, a reflection step prompts the agent to critique what went wrong, diagnose the root cause, and emit a targeted revision before retrying or finalizing.',
  },
  {
    number: 148,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'How does an agent handle long and complex tasks reliably?',
    answer:
      'Long-horizon reliability combines four pillars: structured Plan-and-Execute or hierarchical planning, checkpointed external memory so progress is never lost, deterministic tool execution, and iterative self-reflection loops.',
  },
  {
    number: 149,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'What is task decomposition in execution pipelines?',
    answer:
      'Task decomposition breaks a monolithic goal into small, loosely coupled sub-tasks with clear inputs and acceptance checks—allowing focused execution, parallel tool calls where independent, and isolated retries on failure.',
  },
  {
    number: 150,
    chapterId: 'ch-15-applied-planning',
    page: 15,
    pillar: 'reasoning-planning',
    question: 'How do you evaluate planning quality?',
    answer:
      'Measure four planning KPIs across representative benchmark suites.',
    bullets: [
      'Goal Success Rate: Did executing the plan actually satisfy the user objective?',
      'Logical Plan Correctness: Are dependencies ordered sensibly without missing prerequisites?',
      'Efficiency: Minimal redundant steps, retries, and unnecessary tool calls.',
      'Robustness: Ability to replan cleanly when an API fails or returns unexpected data.',
    ],
  },

  // ================= PAGE 16: Q151–Q160 (Multi-Agent Systems & Collaboration - Applied) =================
  {
    number: 151,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What is a Multi-Agent System (MAS) in applied engineering?',
    answer:
      'An applied MAS coordinates multiple autonomous, role-specialized agents—each with tailored prompts, model choices, and scoped tools—that exchange structured state to complete complex end-to-end workflows.',
  },
  {
    number: 152,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'Why use multiple agents instead of a single agent?',
    answer:
      'Multi-agent designs pay off when a single prompt becomes overloaded with conflicting instructions and dozens of tools: role specialization sharpens reasoning, isolates tool privileges, enables parallel execution, and mirrors real cross-functional teams.',
  },
  {
    number: 153,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What are the most common agent roles in MAS?',
    answer:
      'Most real-world multi-agent workflows compose four canonical roles: Planner (breaks down goals and sequences steps), Researcher (gathers evidence via RAG/web/APIs), Executor (writes code, calls APIs, produces artifacts), and Reviewer/Critic (audits quality, tests outputs, and enforces policy).',
  },
  {
    number: 154,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'How do agents communicate with each other?',
    answer:
      'Agents exchange typed JSON messages, invoke each other via structured handoff/function calls, or read and write to a shared typed state object managed by orchestrators like LangGraph or CrewAI.',
  },
  {
    number: 155,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What is agent orchestration?',
    answer:
      'Agent orchestration is the global control layer that assigns and sequences subtasks, manages data flow between specialists, enforces retries/timeouts/step budgets, and aggregates intermediate outputs into the final result.',
  },
  {
    number: 156,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What is the difference between Orchestration and Coordination?',
    answer:
      'Orchestration provides centralized, system-level workflow control, whereas coordination describes local peer-to-peer cooperation and shared-context alignment between individual agents.',
    comparisonTable: {
      id: 'tbl-orchestration-vs-coordination',
      title: 'Orchestration vs. Coordination in MAS',
      chapterPage: 16,
      questionNumber: 156,
      headers: ['Dimension', 'Orchestration', 'Coordination'],
      rows: [
        ['Meaning', 'Overall centralized control & workflow routing', 'Peer cooperation and mutual alignment'],
        ['Scope', 'Global system-level graph / pipeline', 'Local agent-to-agent interaction'],
        ['Examples', 'LangGraph, CrewAI, AutoGen workflows', 'Message passing, shared memory, role handoffs'],
      ],
    },
  },
  {
    number: 157,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What is agent collaboration?',
    answer:
      'Agent collaboration is the structured exchange of findings, critiques, and partial deliverables across specialist agents so the combined output outperforms what any single general-purpose prompt could produce.',
  },
  {
    number: 158,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What are the 5 steps to design a robust multi-agent workflow?',
    answer:
      'Follow a disciplined five-step engineering blueprint before adding agents.',
    bullets: [
      '1. Define the business goal and crisp, non-overlapping specialist roles.',
      '2. Design the execution flow, handoff contracts, and communication schemas.',
      '3. Add shared state/memory with explicit ownership and read/write rules.',
      '4. Engineer error handling, retries, loop caps, and graceful fallbacks.',
      '5. Instrument end-to-end tracing and evaluate output quality continuously.',
    ],
  },
  {
    number: 159,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What are the most popular Multi-Agent System frameworks?',
    answer:
      'Four frameworks dominate applied MAS engineering.',
    bullets: [
      'LangGraph: Graph-based stateful orchestration with deterministic control flow and checkpoints.',
      'CrewAI: High-level role-based team abstraction with tasks, crews, and flows.',
      'AutoGen: Flexible conversational and event-driven multi-agent framework popular in research and code workflows.',
      'OpenAI Agents SDK: Lightweight production-focused primitives for agents, tools, handoffs, and guardrails.',
    ],
  },
  {
    number: 160,
    chapterId: 'ch-16-applied-mas',
    page: 16,
    pillar: 'multi-agent',
    question: 'What are top real-world MAS use cases?',
    answer:
      'Applied MAS powers end-to-end research and report synthesis, software engineering pipelines (plan → implement → test → review), automated business/SQL data analysis, and multi-app personal productivity orchestration.',
  },

  // ================= PAGE 17: Q161–Q170 (Deployment, Observability & Cost) =================
  {
    number: 161,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'What are the 5 steps to deploy an AI agent in production?',
    answer:
      'Treat production agents like resilient distributed microservices.',
    bullets: [
      '1. Containerize the agent runtime and pinned dependencies with Docker.',
      '2. Deploy onto scalable container orchestration (Kubernetes / Cloud Run / ECS).',
      '3. Manage API keys, DB passwords, and prompts via secret managers (Vault / AWS Secrets Manager / GCP Secret Manager).',
      '4. Configure centralized logging, tracing, latency/cost dashboards, and PagerDuty/Slack alerts.',
      '5. Automate evaluation gates and zero-downtime rollouts (Blue-Green / Canary) via CI/CD.',
    ],
  },
  {
    number: 162,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'What is the role of Docker and Kubernetes in deploying AI agents?',
    answer:
      'Docker packages the agent application, Python/Node runtime, and tool SDKs into reproducible immutable images, while Kubernetes runs stateless agent pods across Availability Zones with load balancing, autoscaling, rolling upgrades, and self-healing restarts.',
  },
  {
    number: 163,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'How do you make an AI agent horizontally scalable?',
    answer:
      'Keep agent pods completely stateless (storing checkpoints and memory externally in Redis/PostgreSQL/vector DBs), place them behind a load balancer, offload long-running multi-step jobs to async queues (Kafka/SQS/Redis), autoscale on CPU and queue depth, and cache frequent queries with tiered model routing.',
  },
  {
    number: 164,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'Describe the core component diagram of a production AI agent.',
    answer:
      'A Client (UI/API) communicates bidirectionally with the Agent execution service, which orchestrates multi-step calls to External Tools/APIs while backed continuously by an LLM Reasoning tier and a persistent Memory (State & History) layer.',
  },
  {
    number: 165,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'What signals should you monitor for an agent in production?',
    answer:
      'Track request and per-tool latency (p50/p95/p99), task success and tool error/timeout rates, prompt/completion token usage and dollar cost per task, guardrail trigger counts, and step-by-step execution traces.',
  },
  {
    number: 166,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'What is agent observability in production operations?',
    answer:
      'Agent observability is the real-time capability to inspect, trace, correlate, and debug every reasoning step, tool call, state mutation, latency bottleneck, and token expenditure across live production traffic.',
  },
  {
    number: 167,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'What tools are commonly used for production observability and evals?',
    answer:
      'Production stacks commonly pair OpenTelemetry (vendor-neutral traces, metrics, and logs) with LLM-native platforms such as LangSmith, Arize Phoenix, TruLens, and PromptLayer.',
  },
  {
    number: 168,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'How do you evaluate a live production agent?',
    answer:
      'Continuously measure five production indicators on sampled live traces and golden regression suites: task success rate, answer quality/faithfulness, tool selection accuracy, end-to-end latency, and token/API cost per resolved request.',
  },
  {
    number: 169,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'What are the best cost optimization techniques for AI agents?',
    answer:
      'Apply FinOps controls across models, prompts, caching, and loop bounds.',
    bullets: [
      'Dynamic Model Routing: Send classification/extraction to small fast models and reserve frontier models for complex planning.',
      'Caching: Cache repeated semantic queries, embeddings, and deterministic tool outputs in Redis.',
      'Hard Step & Token Caps: Bound max iterations and context size per user/task.',
      'Context Compression: Summarize long histories and trim verbose tool JSON payloads.',
      'Budget Alerts: Trigger automated rate limits or alerts when spend anomalies occur.',
    ],
  },
  {
    number: 170,
    chapterId: 'ch-17-deployment-cost',
    page: 17,
    pillar: 'safety-ops',
    question: 'Compare OpenAI, Anthropic, Google, and AWS for building AI agents.',
    answer:
      'Each major platform offers distinct strengths across tooling, context length, multimodality, and enterprise governance.',
    comparisonTable: {
      id: 'tbl-cloud-llm-providers',
      title: 'OpenAI vs. Anthropic vs. Google vs. AWS for Agents',
      chapterPage: 17,
      questionNumber: 170,
      headers: ['Provider', 'Flagship Models / Platform', 'Primary Agentic Strengths'],
      rows: [
        ['OpenAI', 'GPT-4o / o-series & Agents SDK', 'General-purpose reasoning, mature function calling & rich tooling ecosystem'],
        ['Anthropic', 'Claude family + MCP ecosystem', 'Long context, reliable complex reasoning, coding precision & MCP standard'],
        ['Google', 'Gemini family + Vertex AI', 'Massive context windows, native multimodal understanding & search grounding'],
        ['AWS', 'Amazon Bedrock (Multi-Model)', 'Managed multi-model routing, VPC isolation & enterprise security compliance'],
      ],
    },
  },

  // ================= PAGE 18: Q171–Q180 (Use Cases, Limitations & Future) =================
  {
    number: 171,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What are the top real-world Agentic AI use cases today?',
    answer:
      'High-impact production deployments include software engineering agents, autonomous research analysts, SQL/BI data analysis agents, IT operations & SRE incident-response agents, and personal productivity assistants.',
  },
  {
    number: 172,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'How is Agentic AI transforming education?',
    answer:
      'Educational agents act as personalized tutors that adapt explanations to learner gaps, generate custom quizzes and study plans, track mastery progress, summarize notes, and provide interactive project and doubt guidance.',
  },
  {
    number: 173,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What are the primary business and enterprise use cases?',
    answer:
      'Enterprises deploy agents for multi-system workflow automation (reports, approvals, emails), Tier-1/2 customer support resolution, sales and marketing outreach, HR resume screening and interview scheduling, and internal knowledge/IT helpdesk agents.',
  },
  {
    number: 174,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What are the key limitations of Agentic AI today?',
    answer:
      'Despite rapid progress, five practical limits remain: occasional hallucinations or wrong tool calls, imperfect long-term memory consistency, compounding errors on very long horizons, fragility when external APIs fail or change schemas, and significantly higher latency/cost than single-shot inference.',
  },
  {
    number: 175,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'Why do guardrails matter in real-world enterprise deployments?',
    answer:
      'Guardrails enforce deterministic business and security boundaries so autonomous agents cannot leak confidential data, invoke unauthorized destructive APIs, violate regulatory policies, or trigger runaway operational spend.',
  },
  {
    number: 176,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What are the biggest risks of Agentic AI?',
    answer:
      'Unchecked autonomy carries five severe operational risks: unintended destructive actions (deleting records or firing wrong payments), security/privacy breaches, misuse for automated spam or harmful content, escalating cloud/token bills at scale, and insufficient auditability/explainability.',
  },
  {
    number: 177,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What strategies mitigate Agentic AI risks effectively?',
    answer:
      'Combine strong policy guardrails and RBAC with Human-in-the-Loop (HITL) approvals for high-impact actions, strict input/output validation and content filtering, continuous telemetry and spend alerts, and sandboxed staging tests before production release.',
  },
  {
    number: 178,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What is the current state of the Agentic AI industry?',
    answer:
      'Industry adoption is accelerating rapidly across software development, customer operations, analytics, and research, while engineering standards around interoperability (MCP), evaluation rigor, safety governance, and cost efficiency continue maturing rapidly.',
  },
  {
    number: 179,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What are the major future trends in Agentic AI?',
    answer:
      'Key trajectories include more reliable autonomous multi-agent ecosystems, durable long-horizon memory and planning, specialized vertical domain agents (healthcare, finance, legal, edtech), deep native enterprise ERP/CRM tool integration, and standardized continuous governance/eval suites.',
  },
  {
    number: 180,
    chapterId: 'ch-18-use-cases-future',
    page: 18,
    pillar: 'safety-ops',
    question: 'What is the 3–5 year evolution outlook for Agentic AI?',
    answer:
      'Over the next 3–5 years, agentic systems are expected to advance simultaneously across autonomy, collaboration, capability depth, and mainstream adoption.',
    comparisonTable: {
      id: 'tbl-3-to-5-year-outlook',
      title: 'Agentic AI 3–5 Year Evolution Outlook',
      chapterPage: 18,
      questionNumber: 180,
      headers: ['Dimension', '3–5 Year Trajectory'],
      rows: [
        ['Autonomy', 'Reliable end-to-end execution of multi-hour goal-driven workflows'],
        ['Collaboration', 'Widespread enterprise and open-source interoperable MAS ecosystems'],
        ['Capabilities', 'Stronger multi-step reasoning, persistent memory, and safe real-world actions'],
        ['Adoption', 'Mainstream deployment across enterprise ops, education, R&D, and personal productivity'],
      ],
    },
  },

  // ================= PAGE 19: Q181–Q190 (Project Design, Architecture & Best Practices) =================
  {
    number: 181,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'What are the 5 steps to design an end-to-end Agentic AI project?',
    answer:
      'Move cleanly from problem framing to production monitoring in five phases.',
    bullets: [
      '1. Define clear goal, narrow initial scope, and measurable success metrics.',
      '2. Choose the right LLM tier(s) and orchestration framework (e.g., LangGraph).',
      '3. Design modular, schema-validated tools and external API integrations.',
      '4. Add layered memory (working + persistent) and checkpointed state management.',
      '5. Build, evaluate against test suites, deploy on scalable infra, and monitor continuously.',
    ],
  },
  {
    number: 182,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'What are strong portfolio project ideas for Agentic AI interviews?',
    answer:
      'High-signal portfolio projects demonstrate real tools, memory, evaluation, and guardrails.',
    bullets: [
      'AI Research Assistant: Searches papers/web, cross-verifies claims, and writes cited briefs.',
      'Personal Productivity Agent: Coordinates calendar, email triage, tasks, and HITL confirmations.',
      'Data Analyst Agent: Generates read-only SQL, runs charts/analysis, and explains anomalies.',
      'Customer Support Agent: Queries order DBs, applies refund policies, and escalates edge cases.',
    ],
  },
  {
    number: 183,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'Sketch a complete Production Agentic AI System Architecture.',
    answer:
      'User requests arrive via Web UI or REST/Streaming API into an Agent Service (Planner + Executor) that invokes an LLM Reasoning layer and modular Tools (APIs, DBs, Code), backed by Tiered Memory (short-term + long-term) and continuous Observability (logs, traces, metrics, alerts).',
  },
  {
    number: 184,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'How do you choose the right LLM for an agent project?',
    answer:
      'Evaluate four criteria: (1) Task complexity (tool-calling accuracy, coding, multi-hop reasoning), (2) Latency and token-cost budgets at target volume, (3) Required context window and multimodal inputs, and (4) Deployment/privacy constraints (managed API vs. VPC/Bedrock/Vertex vs. self-hosted open weights).',
  },
  {
    number: 185,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'How should you design the tool layer of an agentic project?',
    answer:
      'Keep tools small, modular, and single-purpose; define strict JSON/Pydantic input and output schemas; wrap external calls with retries, timeouts, and structured errors; and enforce least-privilege RBAC credentials per tool.',
  },
  {
    number: 186,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'How do you add and manage memory inside an agent project?',
    answer:
      'Implement a three-tier memory design: Short-term working state for the current thread, Long-term vector + relational storage for durable user/domain facts, and Episodic logs of past runs—kept compact through summarization and TTL eviction.',
  },
  {
    number: 187,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'What is a solid error and failure handling strategy for agents?',
    answer:
      'Catch and classify every failure (transient API/tool error vs. LLM schema error vs. missing data), apply exponential-backoff retries for transient failures, fall back to alternative tools or a clear degraded response, and emit structured error logs and alerts.',
  },
  {
    number: 188,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'How do you evaluate an Agentic AI project before launch?',
    answer:
      'Run a curated golden dataset covering happy paths and adversarial edge cases, tracking four release gates: end-to-end task success rate, output quality/faithfulness, tool usage accuracy, and p95 latency + dollar cost per task.',
  },
  {
    number: 189,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'What are the top best practices for production-ready agents?',
    answer:
      'Start with a narrow, high-value scope rather than a generic "do everything" bot; enforce structured tool schemas and multi-layer guardrails; instrument tracing and evals from day one; optimize cost/latency via routing and caching; and iterate continuously from real user failure traces.',
  },
  {
    number: 190,
    chapterId: 'ch-19-project-design',
    page: 19,
    pillar: 'foundations',
    question: 'What does a typical production Agentic AI Tech Stack look like?',
    answer:
      'Modern production agent stacks standardize across six architectural layers.',
    comparisonTable: {
      id: 'tbl-typical-agentic-stack',
      title: 'Typical Production Agentic AI Tech Stack',
      chapterPage: 19,
      questionNumber: 190,
      headers: ['Stack Layer', 'Common Production Technologies'],
      rows: [
        ['LLM / Models', 'OpenAI (GPT-4o/o-series), Anthropic (Claude), Google (Gemini), Llama'],
        ['Orchestration Framework', 'LangGraph, CrewAI, AutoGen, OpenAI Agents SDK'],
        ['Memory & Knowledge', 'Chroma, Pinecone, Weaviate, Qdrant, Redis, PostgreSQL'],
        ['Tools & Integrations', 'REST/GraphQL APIs, MCP Servers, SQL, Sandboxed Code Execution'],
        ['Deployment & Infra', 'Docker, Kubernetes (EKS/GKE), Cloud Run, AWS / GCP / Azure'],
        ['Observability & Evals', 'LangSmith, OpenTelemetry, Arize Phoenix, TruLens, RAGAS'],
      ],
    },
  },

  // ================= PAGE 20: Q191–Q200 (Comparison, Evaluation & Summary) =================
  {
    number: 191,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'Summarize the final comparison between Generative AI and Agentic AI.',
    answer:
      'Generative AI produces content in response to prompts; Agentic AI plans, uses external tools, and iterates autonomously to complete real goals.',
    comparisonTable: {
      id: 'tbl-final-genai-vs-agentic',
      title: 'Generative AI vs. Agentic AI (Final Summary)',
      chapterPage: 20,
      questionNumber: 191,
      headers: ['Dimension', 'Generative AI', 'Agentic AI'],
      rows: [
        ['Primary Goal', 'Generate content (text, code, media)', 'Achieve an end-to-end goal via planning & acting'],
        ['Autonomy', 'Low — single-step prompt → response', 'High — multi-step iterative reasoning loop'],
        ['Tool Usage', 'Usually none', 'Actively calls APIs, DBs, search, and code tools'],
        ['Example', 'Write an email draft', 'Plan, gather facts, verify details, and send email'],
      ],
    },
  },
  {
    number: 192,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'What are the five key evaluation metrics for any AI agent?',
    answer:
      'Always report (1) Task Success Rate, (2) Answer Quality & Groundedness, (3) Tool Usage Accuracy, (4) Efficiency (steps, wall-clock latency, token cost), and (5) Robustness under bad inputs or tool failures.',
  },
  {
    number: 193,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'How do you compare agent frameworks (LangGraph, CrewAI, AutoGen)?',
    answer:
      'Compare them across five engineering axes: target use case (single stateful agent vs. multi-agent team), control and custom routing granularity, setup speed and learning curve, tool/observability ecosystem integrations, and production durability (checkpoints, streaming, horizontal scaling).',
  },
  {
    number: 194,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'Explain the 5-level testing strategy for Agentic AI.',
    answer:
      'Test agents systematically from deterministic code up to adversarial red-teaming.',
    bullets: [
      '1. Unit Tests: Deterministically test every tool, API wrapper, parser, and schema.',
      '2. Agent Tests: Evaluate planning, reasoning, and tool-selection accuracy on mock observations.',
      '3. End-to-End Tests: Execute full multi-step workflows against staging environments.',
      '4. Robustness Tests: Inject malformed inputs, timeouts, 500s, and empty retrieval results.',
      '5. Safety Tests: Run prompt-injection, jailbreak, PII leakage, and policy-compliance suites.',
    ],
  },
  {
    number: 195,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'How do you ensure production reliability in an agentic system?',
    answer:
      'Combine input/output guardrails and schema validation with retries, timeouts, and fallbacks; stream logs, traces, and metrics to real-time alerts; enforce idempotent tool writes and durable checkpointed state; and gate every release behind automated eval regression suites.',
  },
  {
    number: 196,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'What are the five most common design patterns in Agentic AI?',
    answer:
      'Master these five recurring production patterns: (1) Planner-Executor (upfront plan + sequential execution), (2) ReAct (interleaved reasoning and acting), (3) Tool-Using Agent (structured function/MCP calls), (4) Multi-Agent System / Supervisor (specialized collaborative roles), and (5) Human-in-the-Loop (HITL approval gates for critical actions).',
  },
  {
    number: 197,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'What belongs on a production Security & Compliance Checklist?',
    answer:
      'Verify five mandatory controls before launch: Role-Based Access Control (RBAC), PII masking and data privacy policies, least-privilege scoped tool/API credentials, input/output content filtering and guardrails, and immutable audit logs with full trace provenance.',
  },
  {
    number: 198,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'Summarize the top cost optimization strategies for AI agents.',
    answer:
      'Route routine steps to smaller/specialized models, cache repeated queries and tool outputs, enforce hard token and tool-call caps, compress prompts and summarize conversation history, and run heavy non-interactive workloads via async/batch queues.',
  },
  {
    number: 199,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'Summarize the current limitations of Agentic AI.',
    answer:
      'Key limitations remain occasional hallucinated or suboptimal decisions, fragility across very long multi-step horizons, higher latency and token cost compared to single LLM calls, substantial guardrail and observability overhead, and rapidly evolving interoperability standards.',
  },
  {
    number: 200,
    chapterId: 'ch-20-summary-interview',
    page: 20,
    pillar: 'safety-ops',
    question: 'What are the key takeaways for cracking an Agentic AI interview?',
    answer:
      'Top candidates pair deep fundamentals with pragmatic production engineering judgment.',
    bullets: [
      'Master fundamentals cold: LLMs, function calling/MCP, RAG, layered memory, and planning loops.',
      'Know framework trade-offs (LangGraph vs. CrewAI vs. AutoGen) and when a single agent beats MAS.',
      'Be ready to whiteboard one end-to-end Agentic AI architecture with real tools, checkpoints, and fallbacks.',
      'Articulate concrete failure modes, evaluation metrics (RAGAS, LLM-as-a-judge), and 5-level testing.',
      'Demonstrate production maturity on guardrails, RBAC/HITL safety, FinOps cost routing, and observability.',
    ],
  },
];
