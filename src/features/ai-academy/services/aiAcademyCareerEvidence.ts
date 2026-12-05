import type { CapstoneEvidence, EvidenceKind } from './aiAcademyCapstoneEvidence';

export type CareerRoleId = 'ai-engineer' | 'llm-application-engineer' | 'ml-engineer' | 'ai-platform-engineer';
export type VerifiedAssessmentEvidence = {
  attemptId: string;
  objectiveId: string;
  passed: boolean;
  score: number;
  reviewStatus: 'verified' | 'pending' | 'rejected';
  reviewerId?: string;
  sourceCommitSha?: string;
};
export type CareerEvidenceKind = 'capstone' | 'assessment';
export type CareerEvidenceLink = { sourceId: string; sourceKind: CareerEvidenceKind; label: string };
export type CareerCompetency = {
  id: string;
  label: string;
  evidenceKinds: EvidenceKind[];
  assessmentObjectives: string[];
};
export type CareerRole = {
  id: CareerRoleId;
  title: string;
  description: string;
  competencies: string[];
};

export const CAREER_ROLE_COMPETENCIES: CareerCompetency[] = [
  { id: 'problem-solving', label: 'Problem solving and algorithmic reasoning', evidenceKinds: [], assessmentObjectives: ['dsa.problem-solving', 'engineering.problem-solving'] },
  { id: 'coding-quality', label: 'Production code quality', evidenceKinds: ['commit', 'test_report'], assessmentObjectives: ['engineering.testing', 'engineering.code-quality'] },
  { id: 'systems-foundations', label: 'Systems and distributed-systems foundations', evidenceKinds: ['test_report'], assessmentObjectives: ['systems.fundamentals', 'systems.distributed-systems'] },
  { id: 'llm-fundamentals', label: 'LLM fundamentals and inference', evidenceKinds: ['evaluation'], assessmentObjectives: ['llm.fundamentals', 'llm.inference'] },
  { id: 'rag-engineering', label: 'Grounded RAG engineering', evidenceKinds: ['test_report', 'evaluation'], assessmentObjectives: ['rag.retrieval', 'rag.evaluation'] },
  { id: 'agent-safety', label: 'Bounded agents and tool safety', evidenceKinds: ['security_review', 'evaluation'], assessmentObjectives: ['agents.tool-safety', 'agents.approval-boundaries'] },
  { id: 'architecture', label: 'End-to-end AI architecture', evidenceKinds: ['commit', 'demo'], assessmentObjectives: ['architecture.ai-system-design'] },
  { id: 'reliability', label: 'Reliability and operational readiness', evidenceKinds: ['slo_report', 'runbook', 'rollback'], assessmentObjectives: ['operations.slo', 'operations.incident-response'] },
  { id: 'security', label: 'Security and privacy engineering', evidenceKinds: ['security_review'], assessmentObjectives: ['security.ai-threat-model'] },
  { id: 'portfolio', label: 'Portfolio-quality delivery', evidenceKinds: ['commit', 'demo', 'test_report'], assessmentObjectives: ['capstone.delivery'] },
  { id: 'interview', label: 'Technical interview performance', evidenceKinds: [], assessmentObjectives: ['interview.dsa', 'interview.system-design', 'interview.ai-engineering'] },
  { id: 'communication', label: 'Technical communication and ownership', evidenceKinds: ['demo'], assessmentObjectives: ['career.project-walkthrough', 'career.behavioral-communication'] },
];

export const CAREER_ROLES: CareerRole[] = [
  { id: 'ai-engineer', title: 'AI Engineer', description: 'Build end-to-end AI products with retrieval, models, APIs, evaluation and safe agent workflows.', competencies: ['problem-solving','coding-quality','llm-fundamentals','rag-engineering','agent-safety','architecture','security','portfolio','interview','communication'] },
  { id: 'llm-application-engineer', title: 'LLM Application Engineer', description: 'Ship reliable LLM applications with prompt/context design, RAG, tool use, product integration and evaluation.', competencies: ['problem-solving','coding-quality','llm-fundamentals','rag-engineering','agent-safety','architecture','reliability','security','portfolio','communication'] },
  { id: 'ml-engineer', title: 'Machine Learning Engineer', description: 'Develop, evaluate, serve and operate machine-learning systems and model lifecycles.', competencies: ['problem-solving','coding-quality','systems-foundations','llm-fundamentals','architecture','reliability','security','portfolio','interview','communication'] },
  { id: 'ai-platform-engineer', title: 'AI Platform / Infrastructure Engineer', description: 'Build model-serving, routing, observability, security, reliability and cost-control foundations.', competencies: ['problem-solving','coding-quality','systems-foundations','architecture','reliability','security','portfolio','interview','communication'] },
];

const SHA = /^[a-f0-9]{40}$/i;

function validCapstoneEvidence(record: CapstoneEvidence): boolean {
  return record.status === 'verified'
    && Boolean(record.id.trim() && record.milestoneId.trim() && record.title.trim())
    && /^https:\/\//i.test(record.uri)
    && SHA.test(record.commitSha)
    && Boolean(record.owner.trim());
}

function validAssessmentEvidence(record: VerifiedAssessmentEvidence): boolean {
  return record.reviewStatus === 'verified'
    && record.passed
    && Number.isFinite(record.score)
    && record.score >= 0
    && record.score <= 100
    && Boolean(record.attemptId.trim() && record.objectiveId.trim() && record.reviewerId?.trim());
}

/**
 * Only reviewer-verified capstone artifacts and reviewed, passing assessment attempts
 * can satisfy a role competency. Self-reported checkboxes are intentionally excluded.
 */
export function buildVerifiedCareerEvidence(
  roleId: CareerRoleId,
  capstoneRecords: CapstoneEvidence[] = [],
  assessmentRecords: VerifiedAssessmentEvidence[] = [],
) {
  const role = CAREER_ROLES.find((item) => item.id === roleId);
  if (!role) throw new Error('Unsupported career role');

  const validCapstone = capstoneRecords.filter(validCapstoneEvidence);
  const validAssessments = assessmentRecords.filter(validAssessmentEvidence);
  const evidenceByCompetency = new Map<string, CareerEvidenceLink[]>();

  for (const competencyId of role.competencies) {
    const competency = CAREER_ROLE_COMPETENCIES.find((item) => item.id === competencyId);
    if (!competency) continue;
    const links: CareerEvidenceLink[] = [];
    for (const record of validCapstone) {
      if (competency.evidenceKinds.includes(record.kind)) {
        links.push({ sourceId: record.id, sourceKind: 'capstone', label: record.title });
      }
    }
    for (const record of validAssessments) {
      if (competency.assessmentObjectives.includes(record.objectiveId)) {
        links.push({ sourceId: record.attemptId, sourceKind: 'assessment', label: record.objectiveId });
      }
    }
    evidenceByCompetency.set(competencyId, links);
  }

  const competencyResults = role.competencies.map((id) => {
    const competency = CAREER_ROLE_COMPETENCIES.find((item) => item.id === id)!;
    const links = evidenceByCompetency.get(id) ?? [];
    return { id, label: competency.label, verified: links.length > 0, evidence: links };
  });
  const verified = competencyResults.filter((item) => item.verified).length;
  return {
    role,
    verifiedCompetencies: verified,
    totalCompetencies: competencyResults.length,
    verifiedPercentage: competencyResults.length ? Math.round(verified / competencyResults.length * 100) : 0,
    competencies: competencyResults,
    unverifiedCompetencies: competencyResults.filter((item) => !item.verified).map((item) => item.id),
    evidenceCounts: {
      capstone: validCapstone.length,
      assessment: validAssessments.length,
      rejectedCapstone: capstoneRecords.length - validCapstone.length,
      rejectedAssessment: assessmentRecords.length - validAssessments.length,
    },
    disclaimer: 'Evidence coverage is not a validated hiring score. It only reports whether qualifying source records were supplied to this assessment.',
  };
}

export function buildProjectWalkthroughTemplate() {
  return [
    { id: 'context', prompt: 'Who is the user, what problem matters, and what measurable outcome defines success?' },
    { id: 'decisions', prompt: 'Which architecture options did you compare, and why did you choose this design?' },
    { id: 'implementation', prompt: 'What did you personally implement? Point to code, tests and reproducible artifacts.' },
    { id: 'evaluation', prompt: 'What evaluation set and metrics did you use? Show failures and how you improved them.' },
    { id: 'security', prompt: 'What are the trust boundaries, abuse cases and privacy controls?' },
    { id: 'operations', prompt: 'How do you monitor, scale, estimate cost, respond to incidents and roll back?' },
    { id: 'reflection', prompt: 'What remains limited, what would you change, and what did you learn?' },
  ];
}
