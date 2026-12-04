export type CapstoneId = 'enterprise-rag' | 'multimodal-support' | 'agent-ops';
export type CapstoneProject = { id: CapstoneId; title: string; problem: string; users: string[]; services: string[]; milestones: { id: string; title: string; deliverable: string; acceptance: string; dependsOn?: string[] }[]; risks: string[] };
export type RubricDimension = { id: string; label: string; weight: number; score: number };
export const CAPSTONE_PROJECTS: CapstoneProject[] = [
 {id:'enterprise-rag',title:'Enterprise Knowledge Assistant',problem:'Employees need grounded answers from governed internal documents with tenant-aware access and citations.',users:['Employee','Knowledge owner','Platform admin'],services:['React portal','Spring Boot identity/API gateway','Python ingestion and retrieval','Vector + relational stores','Evaluation and observability'],milestones:[{id:'scope',title:'Discovery and data governance',deliverable:'Problem statement, data inventory, threat model and access matrix',acceptance:'Every source has an owner, purpose, classification and retention rule'},{id:'ingest',title:'Document ingestion and retrieval',deliverable:'Versioned parsing, chunking, embedding and hybrid retrieval pipeline',acceptance:'Citations resolve to authorized source spans; tenant filters are server-derived'},{id:'answer',title:'Grounded answer service',deliverable:'Prompt/context assembly, abstention, citation validation and feedback',acceptance:'Golden set meets agreed groundedness and citation thresholds'},{id:'operate',title:'Production operations',deliverable:'Evaluation suite, dashboards, SLOs, rollback and runbook',acceptance:'Release gate blocks critical access-control and citation regressions'}],risks:['Prompt injection in source documents','Stale or revoked source permissions','Sensitive data in logs and traces']},
 {id:'multimodal-support',title:'Multimodal Customer Support Copilot',problem:'Support teams need a safe copilot that understands text, images and audio while keeping a human in control.',users:['Customer','Support agent','Supervisor'],services:['React agent console','Spring Boot case and consent API','Media object store','Python modality workers','Streaming gateway and audit store'],milestones:[{id:'consent',title:'Consent and media intake',deliverable:'Consent-aware upload references, MIME/size validation and retention policy',acceptance:'Unconsented, cross-tenant and oversized media is rejected'},{id:'understand',title:'Multimodal understanding',deliverable:'Transcript/OCR/vision extraction with provenance and confidence',acceptance:'Every extracted claim links to a source artifact and timestamp/page'},{id:'copilot',title:'Agent-assist workflow',deliverable:'Streaming suggestions, citations, case summary and human edits',acceptance:'No customer-facing message is sent without agent confirmation'},{id:'quality',title:'Safety and operational readiness',deliverable:'Adversarial media suite, latency budgets, redaction and incident playbook',acceptance:'Prompt injection and sensitive-data leakage tests pass'}],risks:['Untrusted media and embedded instructions','Consent and retention violations','Hallucinated details in customer communications']},
 {id:'agent-ops',title:'Agentic Operations Workflow Platform',problem:'Operations teams need bounded agents to triage requests and propose actions without uncontrolled side effects.',users:['Requester','Operations analyst','Approver','Platform operator'],services:['React workflow console','Spring Boot workflow API','Durable queue and database','Python planner/tool adapters','Policy, approval and audit service'],milestones:[{id:'workflow',title:'Workflow and policy design',deliverable:'Versioned DAG, tool catalog, permissions and risk classification',acceptance:'Cycles, unknown tools and unauthorized actions are rejected'},{id:'execution',title:'Reliable execution engine',deliverable:'Checkpoints, retries, idempotency, timeout and cancellation',acceptance:'Replay and worker restart do not duplicate side effects'},{id:'approval',title:'Human approval and compensation',deliverable:'Approval-bound action payloads and reverse compensation handlers',acceptance:'Stale/rejected approvals cannot execute; compensation is audited'},{id:'operate',title:'Release and operations',deliverable:'Evaluation, audit dashboards, cost/SLO controls and rollback',acceptance:'Critical policy regressions block release and on-call runbook is tested'}],risks:['Tool misuse or privilege escalation','Duplicate irreversible actions','Workflow deadlocks and retry storms']}
];
export function getCapstoneProject(id: CapstoneId): CapstoneProject { const project=CAPSTONE_PROJECTS.find(item=>item.id===id); if(!project) throw new Error('Unknown capstone project'); return project; }
export function scoreCapstoneRubric(dimensions: RubricDimension[]): { score: number; maxScore: number; weightedPercent: number; missingWeight: number; complete: boolean } {
 const ids=new Set<string>(); let score=0,maxScore=0,missingWeight=0;
 for(const item of dimensions){if(ids.has(item.id)) throw new Error('Rubric dimension ids must be unique');ids.add(item.id);if(!Number.isFinite(item.weight)||item.weight<0||!Number.isFinite(item.score)||item.score<0||item.score>5)throw new Error('Rubric weight must be non-negative and score must be between 0 and 5');maxScore+=item.weight*5;score+=item.weight*item.score;if(item.score===0)missingWeight+=item.weight;}
 return {score,maxScore,weightedPercent:maxScore?score/maxScore*100:0,missingWeight,complete:dimensions.length>0&&dimensions.every(item=>item.score>0)};
}
export function validateCapstoneReadiness(input: { rubric: RubricDimension[]; testsPassed: boolean; securityReviewed: boolean; runbookTested: boolean; rollbackVerified: boolean; privacyApproved: boolean }): { ready: boolean; blockers: string[]; rubricPercent: number } {
 const rubric=scoreCapstoneRubric(input.rubric),blockers:string[]=[];
 if(!rubric.complete||rubric.weightedPercent<80)blockers.push('Rubric must be complete and score at least 80%');
 if(!input.testsPassed)blockers.push('Automated evaluation and regression tests must pass');
 if(!input.securityReviewed)blockers.push('Security and threat-model review is required');
 if(!input.runbookTested)blockers.push('Operational runbook must be exercised');
 if(!input.rollbackVerified)blockers.push('Rollback or recovery must be verified');
 if(!input.privacyApproved)blockers.push('Data governance and privacy approval is required');
 return {ready:blockers.length===0,blockers,rubricPercent:rubric.weightedPercent};
}
export function buildCapstoneArchitecture(project: CapstoneProject, deployment: 'local'|'single-vm'|'managed-cloud'): string[] {
 const lines=['React/TypeScript UI with accessible workflow and operator views','Spring Boot API: identity, tenant scope, authorization and domain orchestration','Python AI services: ingestion/inference behind versioned internal contracts','PostgreSQL for transactional state and audit metadata'];
 if(project.id==='enterprise-rag')lines.push('Vector index plus lexical search; enforce ACL filters before retrieval and recheck before response');
 if(project.id==='multimodal-support')lines.push('Private object storage for media; async OCR/STT/vision workers; SSE/WebSocket for suggestions');
 if(project.id==='agent-ops')lines.push('Durable queue, workflow checkpoints, idempotent tool adapters and approval service');
 lines.push(deployment==='local'?'Local Docker Compose profile; synthetic data and mock provider adapters':deployment==='single-vm'?'Single VM reference topology with reverse proxy, TLS, backups and resource limits':'Managed cloud topology with private networking, managed database, object storage and secret manager');
 lines.push('CI evaluation gate, observability, SLO alerts, incident runbook and tested rollback');
 return lines;
}


export type CapstoneApiContract = { method: 'GET' | 'POST' | 'PUT' | 'DELETE'; path: string; purpose: string; authorization: string };
export type CapstoneImplementationBlueprint = {
  projectId: CapstoneId;
  repositoryTree: string[];
  apiContracts: CapstoneApiContract[];
  eventContracts: string[];
  localServices: string[];
  acceptanceSuite: string[];
  securityControls: string[];
  environmentTemplate: string[];
  operationsRunbook: string[];
};

export function validateCapstoneProjectDefinition(project: CapstoneProject): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  if (!project.milestones.length) errors.push('A capstone needs at least one milestone');
  for (const milestone of project.milestones) {
    if (!milestone.id.trim()) errors.push('Milestone id is required');
    else if (ids.has(milestone.id)) errors.push('Duplicate milestone id: ' + milestone.id);
    ids.add(milestone.id);
    if (!milestone.deliverable.trim()) errors.push('Milestone ' + milestone.id + ' needs a deliverable');
    if (!milestone.acceptance.trim()) errors.push('Milestone ' + milestone.id + ' needs acceptance criteria');
  }
  for (const milestone of project.milestones) {
    for (const dependency of milestone.dependsOn ?? []) if (!ids.has(dependency)) errors.push('Unknown milestone dependency: ' + dependency);
  }
  const byId = new Map(project.milestones.map(item => [item.id, item]));
  const visiting = new Set<string>(), visited = new Set<string>();
  const visit = (id: string): boolean => {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    const item = byId.get(id);
    for (const dependency of item?.dependsOn ?? []) if (visit(dependency)) return true;
    visiting.delete(id); visited.add(id); return false;
  };
  for (const id of ids) if (visit(id)) { errors.push('Milestone dependency graph contains a cycle'); break; }
  if (project.services.length < 3) errors.push('A production reference project needs at least three service boundaries');
  return errors;
}

export function buildCapstoneImplementationBlueprint(project: CapstoneProject): CapstoneImplementationBlueprint {
  const errors = validateCapstoneProjectDefinition(project);
  if (errors.length) throw new Error('Invalid capstone definition: ' + errors.join('; '));
  const commonTree = [
    'apps/web/                         # React + TypeScript learner/customer UI',
    'services/api/                     # Spring Boot identity, policy and domain API',
    'services/ai/                      # Python model/retrieval/worker adapters',
    'packages/contracts/               # OpenAPI, JSON Schema and event contracts',
    'infra/local/                      # Local-only compose and service configuration',
    'tests/unit/                       # Pure deterministic service tests',
    'tests/contract/                   # API, provider-fake and event contract tests',
    'tests/evaluation/                 # Versioned golden and adversarial fixtures',
    'docs/                              # Architecture, threat model and runbooks',
    '.github/workflows/ci.yml           # Type-check, tests, evaluation gate and build'
  ];
  const apiContracts: CapstoneApiContract[] = project.id === 'enterprise-rag' ? [
    {method:'POST',path:'/api/v1/knowledge/ingestions',purpose:'Create an idempotent ingestion job for an approved source',authorization:'knowledge:ingest + tenant scope derived server-side'},
    {method:'GET',path:'/api/v1/knowledge/search',purpose:'Retrieve authorized passages with source references',authorization:'knowledge:read + ACL filter before retrieval'},
    {method:'POST',path:'/api/v1/answers',purpose:'Generate a grounded answer with validated citations or abstention',authorization:'assistant:use + recheck source permissions'},
    {method:'DELETE',path:'/api/v1/sources/{sourceId}',purpose:'Revoke a source and schedule index deletion',authorization:'knowledge:admin + audited approval'}
  ] : project.id === 'multimodal-support' ? [
    {method:'POST',path:'/api/v1/cases/{caseId}/media',purpose:'Register a consented media upload reference',authorization:'case:write + tenant and consent verification'},
    {method:'POST',path:'/api/v1/cases/{caseId}/analysis',purpose:'Queue OCR/STT/vision extraction with provenance',authorization:'case:analyze + bounded media policy'},
    {method:'GET',path:'/api/v1/cases/{caseId}/suggestions',purpose:'Stream or poll evidence-linked agent suggestions',authorization:'case:read + assigned-agent policy'},
    {method:'POST',path:'/api/v1/cases/{caseId}/messages/{messageId}/approve',purpose:'Approve an exact immutable customer-facing draft',authorization:'case:approve + supervisor/agent role'}
  ] : [
    {method:'POST',path:'/api/v1/workflows',purpose:'Create a versioned workflow from an allowlisted graph',authorization:'workflow:create + tenant policy'},
    {method:'POST',path:'/api/v1/workflows/{workflowId}/runs',purpose:'Start an idempotent bounded workflow run',authorization:'workflow:execute + budget policy'},
    {method:'POST',path:'/api/v1/approvals/{approvalId}/decision',purpose:'Approve or reject an immutable action proposal',authorization:'approval:decide + same-tenant role and expiry'},
    {method:'POST',path:'/api/v1/workflows/{workflowId}/runs/{runId}/cancel',purpose:'Cancel a run and schedule safe compensation',authorization:'workflow:cancel + audit event'}
  ];
  const specificTree = project.id === 'enterprise-rag'
    ? ['services/ai/ingestion/                 # parse, classify, chunk, embed and index','services/ai/retrieval/                 # hybrid retrieval, rerank and ACL recheck','tests/evaluation/rag-golden-v1.json    # synthetic grounded-answer cases']
    : project.id === 'multimodal-support'
    ? ['services/ai/media/                   # scoped media references and metadata validation','services/ai/workers/                 # OCR, STT and vision adapters behind fakes','tests/evaluation/media-safety-v1.json # synthetic provenance and injection cases']
    : ['services/ai/planner/                # plans typed actions; never executes tools directly','services/worker/                      # durable task execution and checkpointing','services/policy/                       # allowlist, approvals, budgets and compensation'];
  const eventContracts = project.id === 'enterprise-rag'
    ? ['ingestion.requested.v1','ingestion.completed.v1','source.permission_changed.v1','answer.evaluated.v1']
    : project.id === 'multimodal-support'
    ? ['media.registered.v1','media.extraction_completed.v1','suggestion.created.v1','customer_message.approved.v1']
    : ['workflow.created.v1','workflow.task_started.v1','approval.requested.v1','workflow.compensation_completed.v1'];
  return {
    projectId: project.id,
    repositoryTree: [...commonTree, ...specificTree],
    apiContracts,
    eventContracts,
    localServices: ['web (React dev server)','api (Spring Boot)','ai-worker (Python; fake model adapter by default)','postgres (transactional state and audit metadata)','redis or local queue emulator (optional; bounded async work)','mock-provider (deterministic fixture responses)','otel-collector (optional local traces with redaction)'],
    acceptanceSuite: [
      'Unit: pure business rules, policy decisions, state transitions and parsers',
      'Contract: OpenAPI/JSON Schema, provider fakes, event versioning and error envelopes',
      'Integration: database isolation, outbox/inbox, retries and idempotency',
      'Evaluation: versioned golden set, groundedness/relevance/citations and task completion',
      'Adversarial: prompt injection, tenant boundary, secret leakage and approval bypass',
      'Resilience: timeout, duplicate delivery, partial outage, restart and rollback',
      'End-to-end: one successful journey and one deliberately failed/recovered journey'
    ],
    securityControls: [
      'Authenticate at the API; derive tenant and actor from verified server context, never model/browser fields',
      'Authorize each resource and tool at execution time; least privilege and deny-by-default',
      'Keep secrets in a local secret manager or environment injection; never commit .env values',
      'Use synthetic fixtures by default; classify, minimize, redact and expire real data under policy',
      'Validate MIME/size/schema, constrain egress, and treat retrieved/media content as untrusted',
      'Require human confirmation for consequential customer-facing or irreversible actions',
      'Audit policy decisions and action identifiers without storing hidden reasoning or raw sensitive payloads'
    ],
    environmentTemplate: [
      'APP_ENV=local',
      'DATABASE_URL=<configure-locally>',
      'AI_PROVIDER_MODE=fake',
      'AI_MODEL_ID=deterministic-fixture',
      'OTEL_EXPORTER_OTLP_ENDPOINT=<optional-local-endpoint>',
      'SECRET_SOURCE=<local-secret-manager-or-process-environment>'
    ],
    operationsRunbook: [
      'Check /health and /ready separately; confirm database and worker readiness',
      'Inspect correlation ID, stage latency, queue depth and redacted error category',
      'Pause queue consumption before replaying a poisoned or duplicate message',
      'Verify idempotency keys and approval state before retrying side-effecting work',
      'Restore from a verified backup or checkpoint; reconcile outbox/inbox state',
      'Rollback application and prompt/model configuration independently',
      'Run the critical security and golden evaluation suite before reopening traffic'
    ]
  };
}
