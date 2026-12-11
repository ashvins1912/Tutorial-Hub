import { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Cloud,
  Code2,
  Layers,
  Landmark,
  Search,
  Server,
  ShieldCheck,
  TrendingUp,
  Workflow,
} from 'lucide-react';
import {
  CLOUD_14_LAYER_MATRIX,
  CORE_CLOUD_PRINCIPLES,
  DEPLOYMENT_6_PHASES,
  DOMAIN_CLOUD_BLUEPRINTS,
  PRODUCTION_TEMPLATES,
  ROLLOUT_PATTERNS,
  type BlueprintDomainId,
  type CloudProviderId,
} from '../../data/cloudFintechDeploymentData';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { CopyButton } from '../ui';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type BlueprintTab = 'domains' | 'roadmap-6' | 'aws-gcp-matrix' | 'templates';

interface CloudDeploymentProgress {
  completedPhaseIds: string[];
  reviewedDomainIds: string[];
}

const INITIAL_PROGRESS: CloudDeploymentProgress = {
  completedPhaseIds: [],
  reviewedDomainIds: [],
};

function sanitizeProgress(
  raw: CloudDeploymentProgress | null | undefined
): CloudDeploymentProgress {
  return {
    completedPhaseIds: Array.isArray(raw?.completedPhaseIds) ? raw.completedPhaseIds : [],
    reviewedDomainIds: Array.isArray(raw?.reviewedDomainIds) ? raw.reviewedDomainIds : [],
  };
}

export function CloudFintechDeploymentView() {
  const [activeTab, setActiveTab] = useState<BlueprintTab>('domains');
  const [provider, setProvider] = useState<CloudProviderId>('aws');
  const [selectedDomainId, setSelectedDomainId] = useState<BlueprintDomainId>('nse-bse-exchange');
  const [selectedPhaseNum, setSelectedPhaseNum] = useState<number>(1);
  const [matrixSearch, setMatrixSearch] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(PRODUCTION_TEMPLATES[0].id);

  const [rawProgress, setProgress] = useAccountState<CloudDeploymentProgress>(
    'devops-cloud-fintech-blueprints',
    INITIAL_PROGRESS,
    'patternforge_cloud_fintech_v1'
  );
  const progress = sanitizeProgress(rawProgress);

  const completedPhases = useMemo(
    () => new Set(progress.completedPhaseIds),
    [progress.completedPhaseIds]
  );
  const reviewedDomains = useMemo(
    () => new Set(progress.reviewedDomainIds),
    [progress.reviewedDomainIds]
  );

  const activeDomain =
    DOMAIN_CLOUD_BLUEPRINTS.find((d) => d.id === selectedDomainId) ?? DOMAIN_CLOUD_BLUEPRINTS[0];
  const activePhase =
    DEPLOYMENT_6_PHASES.find((p) => p.phaseNumber === selectedPhaseNum) ?? DEPLOYMENT_6_PHASES[0];
  const activeTemplate =
    PRODUCTION_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? PRODUCTION_TEMPLATES[0];

  const filteredMatrix = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    if (!q) return CLOUD_14_LAYER_MATRIX;
    return CLOUD_14_LAYER_MATRIX.filter(
      (row) =>
        row.layer.toLowerCase().includes(q) ||
        row.purpose.toLowerCase().includes(q) ||
        row.aws.toLowerCase().includes(q) ||
        row.gcp.toLowerCase().includes(q) ||
        row.bankingFintechVariant.toLowerCase().includes(q)
    );
  }, [matrixSearch]);

  const togglePhaseDone = (phaseId: string) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.completedPhaseIds.includes(phaseId);
      return {
        ...cur,
        completedPhaseIds: exists
          ? cur.completedPhaseIds.filter((id) => id !== phaseId)
          : [...cur.completedPhaseIds, phaseId],
      };
    });
  };

  const toggleDomainReviewed = (domainId: string) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.reviewedDomainIds.includes(domainId);
      return {
        ...cur,
        reviewedDomainIds: exists
          ? cur.reviewedDomainIds.filter((id) => id !== domainId)
          : [...cur.reviewedDomainIds, domainId],
      };
    });
  };

  const totalMilestones = DEPLOYMENT_6_PHASES.length + DOMAIN_CLOUD_BLUEPRINTS.length;
  const completedMilestones =
    progress.completedPhaseIds.length + progress.reviewedDomainIds.length;
  const readinessPct = Math.round((completedMilestones / Math.max(1, totalMilestones)) * 100);

  const blueprintSubject =
    activeTab === 'domains'
      ? `${activeDomain.name} (${provider.toUpperCase()})`
      : activeTab === 'roadmap-6'
        ? `Cloud Deployment Phase ${activePhase.phaseNumber} · Safe Rollouts`
        : activeTab === 'aws-gcp-matrix'
          ? `14-Layer AWS vs GCP Architecture Matrix (${provider.toUpperCase()})`
          : `Production IaC & CI/CD Templates (${activeTemplate.id})`;

  const blueprintHint =
    activeTab === 'domains'
      ? `cloud deployment ${provider} ${activeDomain.name} ${activeDomain.category} ${activeDomain.summary}`
      : `devops cloud aws gcp kubernetes terraform ci cd blue green canary ${activeTab} ${matrixSearch}`;

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="cloud-system-design"
        subjectLabel={blueprintSubject}
        contextHint={blueprintHint}
        variant="compact"
      />
      {/* Studio Header */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>AWS &amp; GCP Production Cloud Architecture</span>
              <span aria-hidden="true">·</span>
              <span>Instagram · E-Commerce · NSE/BSE · HDFC/SBI Banking · UPI (NPCI)</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">14 Cloud Layers · 6 Phases · IaC</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              Large-Scale Cloud, Stock Exchange, Core Banking &amp; UPI Deployment Blueprints
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              End-to-end production cloud architecture comparing AWS and GCP across zero-trust VPC
              networking, multi-AZ ACID ledgers, edge CDN/WAF, async queues, safe CI/CD rollouts,
              and India-regulated mission-critical deployments for NSE/BSE trading, HDFC/SBI online
              banking, and NPCI UPI real-time payments.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0 min-w-[260px]">
            <div className="w-full space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Blueprint Mastery</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {progress.reviewedDomainIds.length}/5 domains ·{' '}
                  {progress.completedPhaseIds.length}/6 phases ({readinessPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                  style={{ width: `${readinessPct}%` }}
                />
              </div>
            </div>

            {/* Cloud Provider Lens Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Primary Cloud Lens:</span>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setProvider('aws')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    provider === 'aws'
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  AWS (Mumbai/Hyd)
                </button>
                <button
                  type="button"
                  onClick={() => setProvider('gcp')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    provider === 'gcp'
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  GCP (Mumbai/Delhi)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Cloud and FinTech Blueprint Sections"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              {
                id: 'domains',
                label: '5 System Blueprints (NSE/BSE · Banking · UPI · Social · E-Com)',
                icon: Landmark,
              },
              { id: 'roadmap-6', label: '6-Phase Deployment Roadmap & Rollouts', icon: Workflow },
              { id: 'aws-gcp-matrix', label: '5 Core Principles & 14-Layer AWS vs. GCP Matrix', icon: Layers },
              { id: 'templates', label: 'Terraform IaC · CI/CD YAML · K8s Manifests', icon: Code2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== TAB 1: 5 PRODUCTION DOMAIN BLUEPRINTS ==================== */}
      {activeTab === 'domains' && (
        <div className="space-y-5">
          {/* Domain Selector Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {DOMAIN_CLOUD_BLUEPRINTS.map((domain) => {
              const isSelected = domain.id === activeDomain.id;
              const isReviewed = reviewedDomains.has(domain.id);
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => setSelectedDomainId(domain.id)}
                  className={`text-left rounded-xl border p-3.5 transition-colors space-y-1 ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="truncate">{domain.category}</span>
                    {isReviewed && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                        Done
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {domain.shortName}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                    {domain.latencySlo}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Domain Deep Blueprint */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{activeDomain.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeDomain.regulatoryFrameworks.join(' / ')}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                  {activeDomain.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeDomain.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleDomainReviewed(activeDomain.id)}
                aria-pressed={reviewedDomains.has(activeDomain.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                  reviewedDomains.has(activeDomain.id)
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {reviewedDomains.has(activeDomain.id)
                  ? 'Architecture Reviewed'
                  : 'Mark Architecture Reviewed'}
              </button>
            </div>

            {/* Key Quantitative KPI Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Scale Profile</div>
                <div className="text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {activeDomain.scaleHeadline}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Latency SLO</div>
                <div className="text-xs font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400 mt-1">
                  {activeDomain.latencySlo}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Durability &amp; Disaster Recovery
                </div>
                <div className="text-xs font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                  {activeDomain.rpoRto}
                </div>
              </div>
            </div>

            {/* Interactive Architecture Diagram */}
            <FlightMermaidViewer
              title={`${activeDomain.name} — End-to-End Cloud Topology`}
              subtitle={activeDomain.mermaidSubtitle}
              mermaidCode={activeDomain.mermaidCode}
              trafficDomain="devops"
            />

            {/* Architectural Design Traits */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Critical Engineering Decisions
              </h4>
              <ul className="space-y-2 list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeDomain.keyArchitectureTraits.map((trait) => (
                  <li key={trait}>{trait}</li>
                ))}
              </ul>
            </div>

            {/* Side-by-Side AWS vs. GCP Stack Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  provider === 'aws'
                    ? 'border-sky-400 dark:border-sky-700 bg-sky-50/40 dark:bg-sky-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <Cloud className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    AWS Production Stack (ap-south-1 / ap-south-2)
                  </div>
                  {provider === 'aws' && (
                    <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                      Selected
                    </span>
                  )}
                </div>
                <dl className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                  {activeDomain.awsStack.map((row) => (
                    <div key={row.layer} className="py-2 flex flex-col sm:flex-row sm:gap-3">
                      <dt className="font-semibold text-slate-900 dark:text-slate-100 sm:w-36 shrink-0">
                        {row.layer}
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {row.service}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  provider === 'gcp'
                    ? 'border-sky-400 dark:border-sky-700 bg-sky-50/40 dark:bg-sky-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <Server className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    GCP Production Stack (asia-south1 / asia-south2)
                  </div>
                  {provider === 'gcp' && (
                    <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                      Selected
                    </span>
                  )}
                </div>
                <dl className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                  {activeDomain.gcpStack.map((row) => (
                    <div key={row.layer} className="py-2 flex flex-col sm:flex-row sm:gap-3">
                      <dt className="font-semibold text-slate-900 dark:text-slate-100 sm:w-36 shrink-0">
                        {row.layer}
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {row.service}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* 4-Hop Transaction / Data Flow & Guardrails */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                End-to-End Request &amp; Transaction Lifecycle
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {activeDomain.dataFlowSteps.map((step) => (
                  <div
                    key={step.step}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
                      <span>Step {step.step}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {step.actor}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {step.detail}
                    </p>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed">
                      <strong className="font-semibold">Guardrail: </strong>
                      {step.guardrail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Production Failure & DR Drills */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Failure Scenarios &amp; Disaster Recovery Drills
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {activeDomain.failureAndDrDrills.map((drill) => (
                  <div
                    key={drill.scenario}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs"
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      {drill.scenario}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="text-amber-700 dark:text-amber-400">Detection: </strong>
                      {drill.detection}
                    </div>
                    <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="text-emerald-700 dark:text-emerald-400">Mitigation: </strong>
                      {drill.mitigation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: 6-PHASE DEPLOYMENT ROADMAP ==================== */}
      {activeTab === 'roadmap-6' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            {DEPLOYMENT_6_PHASES.map((phase) => {
              const selected = phase.phaseNumber === activePhase.phaseNumber;
              const done = completedPhases.has(phase.id);
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setSelectedPhaseNum(phase.phaseNumber)}
                  className={`text-left rounded-xl border p-3.5 transition-colors space-y-1 ${
                    selected
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>Phase 0{phase.phaseNumber}</span>
                    {done && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-sans">
                        Done
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {phase.title.replace(/^Phase \d+:\s*/, '')}
                  </div>
                </button>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
                  Phase 0{activePhase.phaseNumber} of 06 · Active Lens: {provider.toUpperCase()}
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                  {activePhase.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePhase.goal}
                </p>
              </div>

              <button
                type="button"
                onClick={() => togglePhaseDone(activePhase.id)}
                aria-pressed={completedPhases.has(activePhase.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                  completedPhases.has(activePhase.id)
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {completedPhases.has(activePhase.id) ? 'Phase Verified' : 'Mark Phase Complete'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {activePhase.steps.map((step) => (
                <article
                  key={step.title}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 space-y-3"
                >
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {step.title}
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {step.detail}
                  </p>
                  <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                    <div
                      className={
                        provider === 'aws'
                          ? 'text-sky-800 dark:text-sky-300 font-medium'
                          : 'text-slate-600 dark:text-slate-400'
                      }
                    >
                      <strong>AWS: </strong>
                      {step.awsSpec}
                    </div>
                    <div
                      className={
                        provider === 'gcp'
                          ? 'text-sky-800 dark:text-sky-300 font-medium'
                          : 'text-slate-600 dark:text-slate-400'
                      }
                    >
                      <strong>GCP: </strong>
                      {step.gcpSpec}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
              <strong className="font-semibold">Production Verification Gate: </strong>
              {activePhase.verificationGate}
            </div>
          </section>

          {/* Safe Rollout Patterns Comparison */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                Safe Zero-Downtime Rollout Strategies (Rolling · Blue-Green · Canary)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose rollout mechanics based on blast radius, database compatibility, and banking
                or trading uptime SLAs.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {ROLLOUT_PATTERNS.map((pattern) => (
                <article
                  key={pattern.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {pattern.name}
                    </h4>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {pattern.mechanism}
                  </p>
                  <div className="text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-slate-100">Rollback: </strong>
                    {pattern.rollbackSpeed}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-slate-100">Best For: </strong>
                    {pattern.bestFor}
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-sky-800 dark:text-sky-300 leading-relaxed">
                    <strong className="font-semibold">Banking &amp; UPI Guidance: </strong>
                    {pattern.bankingGuidance}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 3: 5 PRINCIPLES & 14-LAYER AWS VS GCP MATRIX ==================== */}
      {activeTab === 'aws-gcp-matrix' && (
        <div className="space-y-6">
          <section className="space-y-3">
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
              5 Foundational Cloud Engineering Principles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
              {CORE_CLOUD_PRINCIPLES.map((principle, idx) => (
                <article
                  key={principle.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
                      Principle 0{idx + 1}
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {principle.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {principle.summary}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong className="text-slate-900 dark:text-slate-100">
                      RBI / SEBI / UPI Note:{' '}
                    </strong>
                    {principle.fintechNote}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-100">
                  14-Layer Cloud Component Matrix (AWS vs. GCP vs. Banking/Exchange Variant)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Direct 1-to-1 service mapping from DNS and Edge WAF down to HSM key custody and
                  distributed tracing.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={matrixSearch}
                  onChange={(e) => setMatrixSearch(e.target.value)}
                  placeholder="Filter layers (e.g., Redis, WAF, HSM)..."
                  aria-label="Filter 14-layer cloud component matrix"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                    <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                      Architecture Layer
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                      Purpose
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                      AWS Equivalent
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                      GCP Equivalent
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                      NSE/BSE · Banking · UPI Pattern
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredMatrix.map((row) => (
                    <tr key={row.layer} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3.5 py-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.layer}
                      </td>
                      <td className="px-3.5 py-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                        {row.purpose}
                      </td>
                      <td
                        className={`px-3.5 py-3 leading-relaxed ${
                          provider === 'aws'
                            ? 'font-semibold text-sky-800 dark:text-sky-300'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {row.aws}
                      </td>
                      <td
                        className={`px-3.5 py-3 leading-relaxed ${
                          provider === 'gcp'
                            ? 'font-semibold text-sky-800 dark:text-sky-300'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {row.gcp}
                      </td>
                      <td className="px-3.5 py-3 text-slate-700 dark:text-slate-300 leading-relaxed">
                        {row.bankingFintechVariant}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 4: PRODUCTION IAC, CI/CD & K8S TEMPLATES ==================== */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {PRODUCTION_TEMPLATES.map((tpl) => {
              const active = tpl.id === activeTemplate.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-600 bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                  }`}
                >
                  {tpl.title}
                </button>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Production-Hardened Template</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeTemplate.language}</span>
                </div>
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                  {activeTemplate.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeTemplate.description}
                </p>
              </div>
              <CopyButton text={activeTemplate.code} label="Copy Template" />
            </div>

            <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{activeTemplate.code}</code>
            </pre>
          </section>

          {/* Quick Reference Cards for Regulated Domains */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <TrendingUp className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                NSE / BSE Trading Checklist
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Dedicated Direct Connect/Interconnect to exchange colocation, pre-trade Redis RMS
                margin checks, monotonic WAL journaling, and 8-year WORM SEBI audit archives.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                HDFC / SBI Core Banking Checklist
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                India-only regions (Mumbai + Hyderabad/Delhi), CQRS read offload protecting CBS,
                balanced double-entry ACID commits, HSM PIN custody, and synchronous RPO=0 DR.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Landmark className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                UPI (NPCI) Payments Checklist
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                NPCI Common Library HSM-encrypted MPIN, async `ReqPay`/`RespPay` correlation via
                unique `txnId`/`RRN`, Redis+DB idempotency, and automated `ReqChkTxn` reversal saga.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
