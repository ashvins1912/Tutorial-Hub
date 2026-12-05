import { useMemo, useState } from 'react';
import { CAREER_COMPETENCIES, buildPortfolioEvidenceChecklist, scoreCareerReadiness } from '../services/aiAcademyCareerReadiness';
import { CAREER_ROLES, buildProjectWalkthroughTemplate, buildVerifiedCareerEvidence, type CareerRoleId } from '../services/aiAcademyCareerEvidence';

const INTERVIEW_DOMAINS = [
  'DSA and problem solving',
  'Python / TypeScript and API engineering',
  'ML fundamentals and model evaluation',
  'LLM, RAG and retrieval evaluation',
  'Agent design, tool security and MCP',
  'System design, reliability and cost',
  'Behavioral stories and project ownership',
];

const CAPSTONE_SCENARIO = [
  'Define users, requirements, non-goals and success metrics.',
  'Draw client, API, model, retrieval, storage and observability boundaries.',
  'Explain authentication, tenant isolation and document-level authorization.',
  'Design ingestion, hybrid retrieval, reranking and grounded answer generation.',
  'Add evaluation gates, human review, safe tool permissions and rollback.',
  'Estimate latency and cost; define SLOs, alerts and incident playbooks.',
];

export function AIAcademyCareerReadinessLab() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [evidence, setEvidence] = useState<string[]>([]);
  const [interviewDone, setInterviewDone] = useState<string[]>([]);
  const [roleId, setRoleId] = useState<CareerRoleId>('ai-engineer');
  const verifiedEvidence = useMemo(() => buildVerifiedCareerEvidence(roleId), [roleId]);
  const walkthrough = buildProjectWalkthroughTemplate();
  const score = useMemo(() => scoreCareerReadiness(completed), [completed]);
  const portfolio = buildPortfolioEvidenceChecklist();
  const toggle = (id: string, values: string[], setter: (next: string[]) => void) =>
    setter(values.includes(id) ? values.filter((value) => value !== id) : [...values, id]);

  return (
    <section id="ai-academy-phase-12" className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm dark:border-violet-900 dark:bg-slate-900 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">Final phase · Phase 12</p>
          <h2 className="mt-1 text-xl font-bold">AI Career Readiness & Industry Preparation</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Turn learning into credible engineering evidence: build portfolio projects, defend architecture decisions, prepare for interviews and identify the skills still needing proof. This is a self-assessment, not a hiring guarantee or certification.</p>
        </div>
        <div className="rounded-xl bg-violet-50 px-4 py-3 text-center dark:bg-violet-950">
          <div className="text-2xl font-bold tabular-nums">{score.percentage}%</div>
          <div className="text-xs text-slate-600 dark:text-slate-300">Evidence checklist</div>
          <div className="mt-1 text-xs font-semibold">{score.earned}/{score.total} competencies</div>
        </div>
      </div>

      <div className="rounded-xl border border-violet-200 p-4 dark:border-violet-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-semibold">Role-based skill pathway</h3><p className="mt-1 text-xs text-slate-500">Choose the target role to focus the competency map.</p></div>
          <select aria-label="Target AI career role" value={roleId} onChange={(event) => setRoleId(event.target.value as CareerRoleId)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
            {CAREER_ROLES.map((role) => <option key={role.id} value={role.id}>{role.title}</option>)}
          </select>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{verifiedEvidence.role.description}</p>
        <div className="mt-3 flex flex-wrap gap-3 text-xs">
          <span className="font-semibold">{verifiedEvidence.verifiedCompetencies}/{verifiedEvidence.totalCompetencies} competencies backed by linked verified evidence</span>
          <span className="text-slate-500">{verifiedEvidence.verifiedPercentage}% evidence coverage</span>
        </div>
        <div className="mt-3 space-y-2">
          {verifiedEvidence.competencies.map((item) => <div key={item.id} className="rounded-lg bg-slate-50 p-2 text-sm dark:bg-slate-800">
            <div className="flex flex-wrap justify-between gap-2"><span>{item.label}</span><span className={item.verified ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500'}>{item.verified ? 'Verified source linked' : 'Evidence not linked'}</span></div>
            {item.evidence.length > 0 && <p className="mt-1 text-xs text-slate-500">{item.evidence.map((link) => link.sourceId + ' · ' + link.label).join(' | ')}</p>}
          </div>)}
        </div>
        <p className="mt-3 text-xs text-slate-500">{verifiedEvidence.disclaimer} No authenticated server evidence is currently supplied to this local workspace; therefore verified coverage starts at zero.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {['Core engineering', 'AI engineering', 'System design', 'Career evidence'].map((area) => (
          <div key={area} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <h3 className="font-semibold">{area}</h3>
            <div className="mt-3 space-y-3">
              {CAREER_COMPETENCIES.filter((item) => item.area === area).map((item) => (
                <label key={item.id} className="flex gap-2 text-sm">
                  <input type="checkbox" checked={completed.includes(item.id)} onChange={() => toggle(item.id, completed, setCompleted)} className="mt-1 accent-violet-600" />
                  <span><span className="font-medium">{item.label}</span><span className="block text-xs leading-5 text-slate-500">{item.evidence}</span></span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <h3 className="font-semibold">Portfolio project release checklist</h3>
        <p className="mt-1 text-sm text-slate-500">Use this for each flagship project. A polished demo without tests, security or operational evidence is not production proof.</p>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {portfolio.map((item) => <label key={item.id} className="flex gap-2 text-sm"><input type="checkbox" checked={evidence.includes(item.id)} onChange={() => toggle(item.id, evidence, setEvidence)} className="mt-1 accent-violet-600" />{item.label}</label>)}
        </div>
        <p className="mt-3 text-xs text-slate-500">{evidence.length}/{portfolio.length} portfolio evidence items prepared</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <h3 className="font-semibold">Interview preparation tracker</h3>
          <div className="mt-3 space-y-2">
            {INTERVIEW_DOMAINS.map((item) => <label key={item} className="flex gap-2 text-sm"><input type="checkbox" checked={interviewDone.includes(item)} onChange={() => toggle(item, interviewDone, setInterviewDone)} className="mt-1 accent-violet-600" />{item}</label>)}
          </div>
          <p className="mt-3 text-xs text-slate-500">{interviewDone.length}/{INTERVIEW_DOMAINS.length} domains rehearsed</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <h3 className="font-semibold">Industry system-design challenge</h3>
          <p className="mt-1 text-sm text-slate-500">Design a secure enterprise knowledge assistant with RAG and bounded agent tools.</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
            {CAPSTONE_SCENARIO.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <h3 className="font-semibold">Project walkthrough / interview defense</h3>
        <p className="mt-1 text-sm text-slate-500">Prepare concise answers and attach real project evidence. Do not invent metrics or claim work you did not perform.</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          {walkthrough.map((item) => <li key={item.id}><span className="font-medium">{item.prompt}</span></li>)}
        </ol>
      </div>

      <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
        <h3 className="font-semibold">Readiness interpretation</h3>
        <p className="mt-1 text-sm">{score.level === 'interview-ready' ? 'Strong self-reported coverage. Validate it by defending each item with a live project, code or design review.' : score.level === 'near-ready' ? 'Close to broad coverage. Prioritize the remaining evidence gaps and complete at least one end-to-end capstone.' : score.level === 'building' ? 'Build depth across core engineering and AI systems before optimizing interview polish.' : 'Start by proving the engineering foundations, then add AI-specific implementation evidence.'}</p>
        <p className="mt-2 text-xs text-slate-500">Remaining focus: {score.gaps.slice(0, 4).map((item) => item.label).join(' · ') || 'No checklist gaps; schedule a mock interview and external project review.'}</p>
      </div>
    </section>
  );
}
