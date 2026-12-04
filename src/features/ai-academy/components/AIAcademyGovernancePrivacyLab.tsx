import { useMemo, useState } from 'react';
import { Scale, ShieldCheck, ClipboardList, Clock3, UserRoundCheck } from 'lucide-react';
import { assessModelRisk, evaluateGovernancePolicy, retentionAction, type DataClass, type ProcessingPurpose } from '../services/aiAcademyGovernancePrivacyLab';

export function AIAcademyGovernancePrivacyLab() {
  const [dataClass, setDataClass] = useState<DataClass>('confidential');
  const [purpose, setPurpose] = useState<ProcessingPurpose>('support');
  const [consent, setConsent] = useState(true);
  const [retention, setRetention] = useState(30);
  const [transferApproved, setTransferApproved] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const decision = useMemo(() => evaluateGovernancePolicy({ dataClass, purpose, consentGranted: consent, consentRequired: true, retentionDays: retention, maxRetentionDays: 90, crossBorderTransfer: true, transferApproved, humanReviewRequired: true, humanReviewCompleted: reviewed }), [dataClass, purpose, consent, retention, transferApproved, reviewed]);
  const risk = assessModelRisk({ modelName: 'Support Assistant v1', intendedUse: 'Draft support responses for human review', prohibitedUses: ['Autonomous account closure', 'Credit or eligibility decisions'], knownLimitations: ['May produce unsupported claims', 'May miss ambiguous requests'], evaluationStatus: 'limited', owner: 'AI Platform Team' });
  const expiry = retentionAction({ ageDays: 45, retentionDays: retention, legalHold: false });
  return <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><Scale className="w-4 h-4"/> Phase 9.18 · AI Governance, Privacy & Compliance</div>
    <div><h2 className="text-xl font-bold">Make AI systems accountable, privacy-aware and auditable</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-3xl">Practice policy decisions across data classification, purpose limitation, consent, retention, transfer approval, human oversight and model release evidence.</p></div>
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
        <h3 className="font-semibold text-sm">Policy decision simulator</h3>
        <label className="block text-xs">Data classification<select value={dataClass} onChange={e => setDataClass(e.target.value as DataClass)} className="mt-1 w-full rounded-lg border bg-white dark:bg-slate-950 p-2"><option value="public">Public</option><option value="internal">Internal</option><option value="confidential">Confidential</option><option value="restricted">Restricted</option></select></label>
        <label className="block text-xs">Processing purpose<select value={purpose} onChange={e => setPurpose(e.target.value as ProcessingPurpose)} className="mt-1 w-full rounded-lg border bg-white dark:bg-slate-950 p-2"><option value="learning">Learning</option><option value="support">Customer support</option><option value="analytics">Analytics</option><option value="marketing">Marketing</option><option value="automated-decision">Automated decision</option></select></label>
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/> Required consent recorded</label>
        <label className="block text-xs">Retention period: {retention} days<input type="range" min="0" max="180" value={retention} onChange={e => setRetention(Number(e.target.value))} className="w-full"/></label>
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={transferApproved} onChange={e => setTransferApproved(e.target.checked)}/> Cross-border transfer approved</label>
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={reviewed} onChange={e => setReviewed(e.target.checked)}/> Required human review completed</label>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Enforcement result</h3>
        <div className="text-lg font-bold">{decision.decision.toUpperCase()}</div>
        {decision.reasons.map(reason => <p key={reason} className="text-xs text-rose-700 dark:text-rose-300">• {reason}</p>)}
        <div className="text-xs font-semibold">Required controls</div>{decision.controls.map(control => <p key={control} className="text-xs text-slate-600 dark:text-slate-300">• {control}</p>)}
        <p className="text-[11px] text-slate-500">Illustrative policy logic only. A real policy must be approved, jurisdiction-aware and enforced server-side.</p>
      </div>
    </div>
    <div className="grid md:grid-cols-2 gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-2"><h3 className="font-semibold text-sm flex items-center gap-2"><Clock3 className="w-4 h-4"/> Retention lifecycle</h3><p className="text-sm">A 45-day-old sample record with a {retention}-day policy: <strong>{expiry.action.toUpperCase()}</strong></p><p className="text-xs text-slate-500">{expiry.reason} Legal holds take precedence over routine deletion.</p></div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-2"><h3 className="font-semibold text-sm flex items-center gap-2"><ClipboardList className="w-4 h-4"/> Model risk card</h3><p className="text-sm">{risk.readyForRelease ? 'Release evidence complete' : 'Release blocked'}</p>{risk.blockers.map(item => <p key={item} className="text-xs text-rose-700 dark:text-rose-300">• {item}</p>)}{risk.recommendations.map(item => <p key={item} className="text-xs text-slate-500">• {item}</p>)}</div>
    </div>
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 flex items-start gap-2"><UserRoundCheck className="w-4 h-4 shrink-0 mt-0.5"/><p className="text-xs text-slate-600 dark:text-slate-300">Human oversight is a workflow, not a checkbox: define reviewer competence, evidence presented, escalation paths, override authority and an auditable outcome.</p></div>
    <p className="text-[11px] text-slate-500">This educational lab is not legal advice or a compliance certification. Map obligations with qualified privacy, security and legal teams for each deployment and jurisdiction.</p>
  </section>;
}
