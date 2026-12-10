import {
  AGENTIC_AI_PDF_URL,
  AGENTIC_CHAPTERS_PART1,
  AGENTIC_PILLARS,
  AGENTIC_QA_PART1,
  type AgenticChapter,
  type AgenticComparisonTable,
  type AgenticPillarId,
  type AgenticPillarMeta,
  type AgenticQAItem,
} from './agenticAiMasterbookPart1';
import { AGENTIC_CHAPTERS_PART2, AGENTIC_QA_PART2 } from './agenticAiMasterbookPart2';

export {
  AGENTIC_AI_PDF_URL,
  AGENTIC_PILLARS,
  type AgenticChapter,
  type AgenticComparisonTable,
  type AgenticPillarId,
  type AgenticPillarMeta,
  type AgenticQAItem,
};

export const AGENTIC_CHAPTERS_20: AgenticChapter[] = [
  ...AGENTIC_CHAPTERS_PART1,
  ...AGENTIC_CHAPTERS_PART2,
];

export const AGENTIC_QA_200: AgenticQAItem[] = [
  ...AGENTIC_QA_PART1,
  ...AGENTIC_QA_PART2,
];

export const AGENTIC_COMPARISON_MATRICES: AgenticComparisonTable[] = AGENTIC_QA_200.filter(
  (item): item is AgenticQAItem & { comparisonTable: AgenticComparisonTable } =>
    Boolean(item.comparisonTable)
).map((item) => item.comparisonTable);

export interface AgenticReadinessChecklist {
  id: string;
  title: string;
  sourceRef: string;
  summary: string;
  items: { id: string; label: string; detail: string }[];
}

export const AGENTIC_READINESS_CHECKLISTS: AgenticReadinessChecklist[] = [
  {
    id: 'chk-deployment',
    title: '5-Step Production Deployment Playbook',
    sourceRef: 'Page 17 · Q161–Q163',
    summary: 'Ship stateless, horizontally scalable, observable AI agents with zero-downtime releases.',
    items: [
      { id: 'dep-1', label: 'Containerize agent runtime with Docker', detail: 'Pin Python/Node runtime, model SDKs, and deterministic tool dependencies.' },
      { id: 'dep-2', label: 'Deploy stateless pods on Kubernetes / Cloud Run', detail: 'Keep session checkpoints in Redis/PostgreSQL and autoscale on CPU + queue depth.' },
      { id: 'dep-3', label: 'Externalize secrets in Vault / Secrets Manager', detail: 'Never hardcode LLM keys, DB passwords, or OAuth tokens in prompts or repos.' },
      { id: 'dep-4', label: 'Instrument traces, logs, metrics & budget alerts', detail: 'Stream OpenTelemetry + LangSmith/Arize spans with p95 latency and spend alerts.' },
      { id: 'dep-5', label: 'Gate CI/CD rollouts with automated evals', detail: 'Run golden test suites before Blue-Green or Canary promotion.' },
    ],
  },
  {
    id: 'chk-testing',
    title: '5-Level Agentic AI Testing Strategy',
    sourceRef: 'Page 20 · Q194',
    summary: 'Layer deterministic tool unit tests underneath full reasoning, fault-injection, and red-team suites.',
    items: [
      { id: 'tst-1', label: 'Level 1 — Unit test tools, schemas & parsers', detail: 'Verify every API wrapper, Pydantic contract, and error path deterministically.' },
      { id: 'tst-2', label: 'Level 2 — Agent reasoning & tool-selection tests', detail: 'Validate right tool choice and argument extraction against stubbed observations.' },
      { id: 'tst-3', label: 'Level 3 — End-to-end workflow evaluation', detail: 'Score full multi-step completion on staging using RAGAS and LLM-as-a-judge.' },
      { id: 'tst-4', label: 'Level 4 — Robustness & fault injection', detail: 'Test malformed queries, API 500s, rate limits, timeouts, and empty retrievals.' },
      { id: 'tst-5', label: 'Level 5 — Safety & policy red-teaming', detail: 'Probe prompt injection, indirect tool hijacking, PII leaks, and budget exhaustion.' },
    ],
  },
  {
    id: 'chk-security',
    title: 'Security, Privacy & Compliance Guardrails',
    sourceRef: 'Pages 11 & 20 · Q104, Q110, Q197',
    summary: 'Enforce defense-in-depth across prompts, tool permissions, sensitive data, and auditability.',
    items: [
      { id: 'sec-1', label: 'Enforce Role-Based Access Control (RBAC)', detail: 'Scope retrieved documents, memory, and callable tools strictly to caller privileges.' },
      { id: 'sec-2', label: 'Mask PII & enforce data privacy policies', detail: 'Redact sensitive fields before external LLM calls and encrypt data at rest/transit.' },
      { id: 'sec-3', label: 'Sandbox code/shell tools with least-privilege keys', detail: 'Isolate execution containers with allowlists, read-only DB roles, and strict timeouts.' },
      { id: 'sec-4', label: 'Add Human-in-the-Loop (HITL) gates for mutations', detail: 'Require explicit approval before destructive writes, financial actions, or external sends.' },
      { id: 'sec-5', label: 'Maintain immutable audit logs & trace provenance', detail: 'Log every prompt, retrieved citation, tool call, and policy decision for compliance.' },
    ],
  },
  {
    id: 'chk-finops',
    title: 'FinOps Cost & Latency Optimization',
    sourceRef: 'Pages 17 & 20 · Q169, Q198',
    summary: 'Keep multi-step agent loops fast and economically viable at enterprise traffic.',
    items: [
      { id: 'fin-1', label: 'Dynamic model routing by step difficulty', detail: 'Use small fast models for routing/extraction and frontier models only for hard synthesis.' },
      { id: 'fin-2', label: 'Cache frequent queries, embeddings & tool outputs', detail: 'Serve repeated lookups from Redis to cut redundant token spend and latency.' },
      { id: 'fin-3', label: 'Enforce hard step, timeout & token caps', detail: 'Prevent runaway loops and denial-of-wallet incidents per session and tenant.' },
      { id: 'fin-4', label: 'Compress prompts & summarize long memory', detail: 'Trim noisy tool JSON payloads and compact older turns continuously.' },
      { id: 'fin-5', label: 'Use async queues & batching for heavy jobs', detail: 'Decouple multi-minute research or analysis runs via Kafka/SQS/Redis workers.' },
    ],
  },
  {
    id: 'chk-interview',
    title: 'Q200 — Cracking the Agentic AI Interview',
    sourceRef: 'Page 20 · Q196, Q200',
    summary: 'Final pre-interview verification covering fundamentals, patterns, whiteboarding, and trade-offs.',
    items: [
      { id: 'int-1', label: 'Explain core primitives fluently', detail: 'LLM brain, ReAct, Plan-and-Execute, RAG + hybrid/rerank, layered memory, and MCP.' },
      { id: 'int-2', label: 'Compare frameworks & single vs. multi-agent trade-offs', detail: 'Articulate LangGraph vs. CrewAI vs. AutoGen and when single-agent wins.' },
      { id: 'int-3', label: 'Whiteboard one complete end-to-end production agent', detail: 'Walk through UI/API → Planner/Executor → Tools/Memory → Guardrails → Observability.' },
      { id: 'int-4', label: 'Quantify evaluation & reliability strategies', detail: 'Cite task success, tool accuracy, RAGAS, LLM-as-a-judge, retries, and checkpoints.' },
      { id: 'int-5', label: 'Lead with safety, FinOps & operational realism', detail: 'Highlight prompt injection defense, HITL approvals, model routing, and rollback gates.' },
    ],
  },
];
