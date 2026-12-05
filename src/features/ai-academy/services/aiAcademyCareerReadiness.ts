export const CAREER_COMPETENCIES = [
  { id: 'problem-solving', area: 'Core engineering', label: 'Solve unfamiliar problems', evidence: 'Explain constraints, derive an approach, prove correctness and analyze complexity.' },
  { id: 'coding-quality', area: 'Core engineering', label: 'Write production-quality code', evidence: 'Readable code, tests, error handling, code review and maintainability.' },
  { id: 'systems-foundations', area: 'Core engineering', label: 'Explain systems fundamentals', evidence: 'OS, networking, databases, concurrency and runtime trade-offs.' },
  { id: 'llm-fundamentals', area: 'AI engineering', label: 'Explain modern AI systems', evidence: 'Transformers, embeddings, inference, evaluation and model limitations.' },
  { id: 'rag-engineering', area: 'AI engineering', label: 'Build and evaluate grounded RAG', evidence: 'Ingestion, chunking, hybrid retrieval, reranking, citations and retrieval metrics.' },
  { id: 'agent-safety', area: 'AI engineering', label: 'Engineer bounded agents safely', evidence: 'Tool contracts, permissions, approval gates, retries and audit trails.' },
  { id: 'architecture', area: 'System design', label: 'Design an end-to-end AI product', evidence: 'Architecture, APIs, data model, tenancy, failure modes and trade-offs.' },
  { id: 'reliability', area: 'System design', label: 'Operate reliable services', evidence: 'SLIs/SLOs, observability, incident response, scaling and cost controls.' },
  { id: 'security', area: 'System design', label: 'Threat-model AI applications', evidence: 'Prompt injection, data leakage, authorization, privacy and abuse cases.' },
  { id: 'portfolio', area: 'Career evidence', label: 'Publish a demonstrable portfolio', evidence: 'Runnable projects, architecture decisions, tests, deployment notes and demos.' },
  { id: 'interview', area: 'Career evidence', label: 'Defend technical decisions in interviews', evidence: 'Clear explanations, coding practice, system-design walkthroughs and trade-offs.' },
  { id: 'communication', area: 'Career evidence', label: 'Communicate impact and ownership', evidence: 'Concise project narratives, measurable outcomes, collaboration and retrospectives.' },
];

const VALID_IDS = new Set(CAREER_COMPETENCIES.map((item) => item.id));

export function scoreCareerReadiness(completedIds = []) {
  const completed = new Set(completedIds.filter((id) => VALID_IDS.has(id)));
  const earned = completed.size;
  const total = CAREER_COMPETENCIES.length;
  const percentage = Math.round((earned / total) * 100);
  const level = percentage >= 85 ? 'interview-ready' : percentage >= 60 ? 'near-ready' : percentage >= 30 ? 'building' : 'foundation';
  return {
    earned,
    total,
    percentage,
    level,
    gaps: CAREER_COMPETENCIES.filter((item) => !completed.has(item.id)),
    completedIds: CAREER_COMPETENCIES.filter((item) => completed.has(item.id)).map((item) => item.id),
  };
}

export function buildPortfolioEvidenceChecklist() {
  return [
    { id: 'problem', label: 'Problem statement, target users and measurable success criteria' },
    { id: 'architecture', label: 'Architecture diagram, data flow and documented design decisions' },
    { id: 'implementation', label: 'Runnable implementation with setup instructions and safe configuration' },
    { id: 'quality', label: 'Automated tests, evaluation dataset and failure-case analysis' },
    { id: 'security', label: 'Threat model, authorization boundaries and privacy considerations' },
    { id: 'operations', label: 'Observability, cost estimate, reliability targets and runbook' },
    { id: 'demo', label: 'Short demo, limitations and a clear explanation of personal contribution' },
  ];
}
