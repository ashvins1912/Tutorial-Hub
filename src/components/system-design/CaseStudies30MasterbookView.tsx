import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Database,
  ExternalLink,
  HelpCircle,
  Layers,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import {
  CAPACITY_ESTIMATOR_PRESETS,
  CASE_STUDIES_PDF_URL,
  CASE_STUDY_DOMAINS,
  FINAL_KEY_TAKEAWAYS,
  FINAL_NEXT_STEPS,
  FINAL_REVISION_CHECKLIST_9,
  SYSTEM_DESIGN_FUNDAMENTALS,
  THIRTY_CASE_STUDIES,
  UPI_DEEP_DIVE,
  type CaseStudyDomainId,
  type RealWorldCaseStudy30,
} from '../../data/caseStudies30MasterbookData';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';
import { SeniorGuideSystemAppBanner } from '../shared/SeniorGuideEnhancementBanner';
import { getGuideAppForCaseStudy } from '../../data/seniorGuideCrossLinks';

type WorkspaceMode = 'explorer' | 'fundamentals' | 'qa-drill' | 'revision';
type UpiDeepTab = 'flow' | 'schema-apis' | 'resilience-security' | 'stack-recon';

interface CaseStudiesProgress {
  masteredIds: string[];
  checkedRevisionIds: string[];
  checkedQuickIds: number[];
  checkedNextStepIds: string[];
}

const INITIAL_PROGRESS: CaseStudiesProgress = {
  masteredIds: [],
  checkedRevisionIds: [],
  checkedQuickIds: [],
  checkedNextStepIds: [],
};

export interface CaseStudies30MasterbookViewProps {
  initialId?: string;
  onActiveCaseChange?: (caseStudy: RealWorldCaseStudy30) => void;
}

function formatNumberCompact(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return Math.round(value).toLocaleString();
}

function formatBytesFromKb(kb: number): string {
  const gb = kb / (1024 * 1024);
  if (gb >= 1024 * 1024 * 1024) return `${(gb / (1024 * 1024 * 1024)).toFixed(2)} EB`;
  if (gb >= 1024 * 1024) return `${(gb / (1024 * 1024)).toFixed(2)} PB`;
  if (gb >= 1024) return `${(gb / 1024).toFixed(2)} TB`;
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function formatBandwidthFromKbPerSec(kbPerSec: number): string {
  const mbPerSec = kbPerSec / 1024;
  if (mbPerSec >= 1024 * 1024) return `${(mbPerSec / (1024 * 1024)).toFixed(2)} TB/s`;
  if (mbPerSec >= 1024) return `${(mbPerSec / 1024).toFixed(2)} GB/s`;
  return `${mbPerSec.toFixed(1)} MB/s`;
}

export function CaseStudies30MasterbookView({
  onActiveCaseChange, initialId,
}: CaseStudies30MasterbookViewProps) {
  const [mode, setMode] = useState<WorkspaceMode>('explorer');
  const [domainFilter, setDomainFilter] = useState<'all' | CaseStudyDomainId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(initialId ?? THIRTY_CASE_STUDIES[0].id);
  const [upiTab, setUpiTab] = useState<UpiDeepTab>('flow');
  const [revealedQa, setRevealedQa] = useState<Record<string, boolean>>({});

  // Q&A drill filters
  const [qaDomainFilter, setQaDomainFilter] = useState<'all' | CaseStudyDomainId>('all');
  const [qaCaseFilter, setQaCaseFilter] = useState<string>('all');
  const [qaSearch, setQaSearch] = useState('');

  // Capacity estimator state (defaults to PDF p.4 Instagram Photo Sharing worked example)
  const [activePresetId, setActivePresetId] = useState<string>(CAPACITY_ESTIMATOR_PRESETS[0].id);
  const [totalUsersM, setTotalUsersM] = useState<number>(CAPACITY_ESTIMATOR_PRESETS[0].totalUsersM);
  const [dauPercent, setDauPercent] = useState<number>(CAPACITY_ESTIMATOR_PRESETS[0].dauPercent);
  const [actionsPerUser, setActionsPerUser] = useState<number>(
    CAPACITY_ESTIMATOR_PRESETS[0].actionsPerUserPerDay
  );
  const [payloadKb, setPayloadKb] = useState<number>(CAPACITY_ESTIMATOR_PRESETS[0].payloadKb);
  const [peakMultiplier, setPeakMultiplier] = useState<number>(
    CAPACITY_ESTIMATOR_PRESETS[0].peakMultiplier
  );
  const [replicationFactor, setReplicationFactor] = useState<number>(
    CAPACITY_ESTIMATOR_PRESETS[0].replicationFactor
  );
  const [retentionDays, setRetentionDays] = useState<number>(
    CAPACITY_ESTIMATOR_PRESETS[0].retentionDays
  );

  const [progress, setProgress] = useAccountState<CaseStudiesProgress>(
    'sd-30-case-studies-progress',
    INITIAL_PROGRESS,
    'patternforge_sd_30_case_studies_v1'
  );

  const domainMap = useMemo(
    () => Object.fromEntries(CASE_STUDY_DOMAINS.map((d) => [d.id, d])),
    []
  );

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return THIRTY_CASE_STUDIES.filter((cs) => {
      const matchDomain = domainFilter === 'all' || cs.domain === domainFilter;
      const matchQuery =
        !q ||
        cs.name.toLowerCase().includes(q) ||
        cs.tagline.toLowerCase().includes(q) ||
        cs.summary.toLowerCase().includes(q) ||
        String(cs.number).padStart(2, '0').includes(q) ||
        cs.services.some((s) => s.name.toLowerCase().includes(q)) ||
        cs.dataStores.some((d) => d.name.toLowerCase().includes(q));
      return matchDomain && matchQuery;
    });
  }, [domainFilter, searchQuery]);

  const activeCase = useMemo(
    () =>
      filteredCases.find((c) => c.id === selectedId) ??
      THIRTY_CASE_STUDIES.find((c) => c.id === selectedId) ??
      THIRTY_CASE_STUDIES[0],
    [filteredCases, selectedId]
  );

  const activeIndex = THIRTY_CASE_STUDIES.findIndex((c) => c.id === activeCase.id);
  const prevCase = activeIndex > 0 ? THIRTY_CASE_STUDIES[activeIndex - 1] : null;
  const nextCase =
    activeIndex >= 0 && activeIndex < THIRTY_CASE_STUDIES.length - 1
      ? THIRTY_CASE_STUDIES[activeIndex + 1]
      : null;

  const handleSelectCase = (cs: RealWorldCaseStudy30) => {
    setSelectedId(cs.id);
    onActiveCaseChange?.(cs);
  };

  const toggleMastered = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      masteredIds: prev.masteredIds.includes(id)
        ? prev.masteredIds.filter((x) => x !== id)
        : [...prev.masteredIds, id],
    }));
  };

  const toggleRevisionItem = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      checkedRevisionIds: prev.checkedRevisionIds.includes(id)
        ? prev.checkedRevisionIds.filter((x) => x !== id)
        : [...prev.checkedRevisionIds, id],
    }));
  };

  const toggleQuickItem = (idx: number) => {
    setProgress((prev) => ({
      ...prev,
      checkedQuickIds: prev.checkedQuickIds.includes(idx)
        ? prev.checkedQuickIds.filter((x) => x !== idx)
        : [...prev.checkedQuickIds, idx],
    }));
  };

  const toggleNextStep = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      checkedNextStepIds: prev.checkedNextStepIds.includes(id)
        ? prev.checkedNextStepIds.filter((x) => x !== id)
        : [...prev.checkedNextStepIds, id],
    }));
  };

  const toggleQa = (key: string) => {
    setRevealedQa((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (presetId: string) => {
    const preset =
      CAPACITY_ESTIMATOR_PRESETS.find((p) => p.id === presetId) ?? CAPACITY_ESTIMATOR_PRESETS[0];
    setActivePresetId(preset.id);
    setTotalUsersM(preset.totalUsersM);
    setDauPercent(preset.dauPercent);
    setActionsPerUser(preset.actionsPerUserPerDay);
    setPayloadKb(preset.payloadKb);
    setPeakMultiplier(preset.peakMultiplier);
    setReplicationFactor(preset.replicationFactor);
    setRetentionDays(preset.retentionDays);
  };

  const capacityMath = useMemo(() => {
    const dau = totalUsersM * 1_000_000 * (dauPercent / 100);
    const dailyEvents = dau * actionsPerUser;
    const avgQps = dailyEvents / 86_400;
    const peakQps = avgQps * peakMultiplier;
    const dailyRawKb = dailyEvents * payloadKb;
    const annualRawKb = dailyRawKb * retentionDays;
    const annualReplicatedKb = annualRawKb * replicationFactor;
    const avgBandwidthKbPerSec = avgQps * payloadKb;
    const peakBandwidthKbPerSec = peakQps * payloadKb;
    return {
      dau,
      dailyEvents,
      avgQps,
      peakQps,
      dailyRawKb,
      annualRawKb,
      annualReplicatedKb,
      avgBandwidthKbPerSec,
      peakBandwidthKbPerSec,
    };
  }, [
    totalUsersM,
    dauPercent,
    actionsPerUser,
    payloadKb,
    peakMultiplier,
    replicationFactor,
    retentionDays,
  ]);

  const allQaItems = useMemo(() => {
    const items: {
      key: string;
      caseId: string;
      caseNumber: number;
      caseName: string;
      domain: CaseStudyDomainId;
      question: string;
      answer: string;
    }[] = [];
    for (const cs of THIRTY_CASE_STUDIES) {
      cs.interviewQa.forEach((qa, idx) => {
        items.push({
          key: `${cs.id}-qa-${idx}`,
          caseId: cs.id,
          caseNumber: cs.number,
          caseName: cs.name,
          domain: cs.domain,
          question: qa.question,
          answer: qa.answer,
        });
      });
    }
    return items;
  }, []);

  const filteredQaItems = useMemo(() => {
    const q = qaSearch.trim().toLowerCase();
    return allQaItems.filter((item) => {
      const matchDomain = qaDomainFilter === 'all' || item.domain === qaDomainFilter;
      const matchCase = qaCaseFilter === 'all' || item.caseId === qaCaseFilter;
      const matchQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.caseName.toLowerCase().includes(q);
      return matchDomain && matchCase && matchQuery;
    });
  }, [allQaItems, qaDomainFilter, qaCaseFilter, qaSearch]);

  const setAllVisibleQa = (open: boolean) => {
    setRevealedQa((prev) => {
      const next = { ...prev };
      for (const item of filteredQaItems) {
        next[item.key] = open;
      }
      return next;
    });
  };

  const setActiveCaseQa = (open: boolean) => {
    setRevealedQa((prev) => {
      const next = { ...prev };
      activeCase.interviewQa.forEach((_, idx) => {
        next[`${activeCase.id}-qa-${idx}`] = open;
      });
      return next;
    });
  };

  const masteredCount = progress.masteredIds.length;
  const revisionDoneCount = progress.checkedRevisionIds.length;
  const activePreset =
    CAPACITY_ESTIMATOR_PRESETS.find((p) => p.id === activePresetId) ??
    CAPACITY_ESTIMATOR_PRESETS[0];

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="cloud-system-design"
        subjectLabel={`Case #${String(activeCase.number).padStart(2, '0')}: ${activeCase.name}`}
        contextHint={`${activeCase.name} ${activeCase.tagline} ${activeCase.summary} ${activeCase.domain}`}
        variant="compact"
      />
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              System Design Masterbook · 20-Page Reference · 30 Production Systems
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              30 Real-World System Design Case Studies
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              Complete interactive companion covering fundamentals, back-of-the-envelope capacity
              math, all 30 real-world architectures (UPI deep dive through Amazon S3), trade-off
              matrices, {allQaItems.length} interview Q&amp;As, and the final 9-area revision
              checklist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-right pr-3 border-r border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">Case Mastery</div>
              <div className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {masteredCount} / 30
              </div>
            </div>
            <a
              href={CASE_STUDIES_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Original PDF
            </a>
          </div>
        </div>

        {/* Workspace Mode Tabs */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
          {(
            [
              {
                id: 'explorer',
                label: '30 Case Studies',
                count: '30',
                icon: Layers,
              },
              {
                id: 'fundamentals',
                label: 'Fundamentals & Capacity Lab',
                count: 'pp. 3–4',
                icon: Calculator,
              },
              {
                id: 'qa-drill',
                label: 'Interview Q&A Drill',
                count: String(allQaItems.length),
                icon: HelpCircle,
              },
              {
                id: 'revision',
                label: 'Final Revision Checklist',
                count: `${revisionDoneCount}/9`,
                icon: ClipboardCheck,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    active ? 'text-slate-300 dark:text-indigo-200' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE 1: 30 CASE STUDIES EXPLORER */}
      {mode === 'explorer' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Rail: Filterable 30-Case Navigator */}
          <aside className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 xl:sticky xl:top-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search UPI, Kafka, Redis, GeoHash, SFU..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setDomainFilter('all')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  domainFilter === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All (30)
              </button>
              {CASE_STUDY_DOMAINS.map((dom) => {
                const count = THIRTY_CASE_STUDIES.filter((c) => c.domain === dom.id).length;
                const active = domainFilter === dom.id;
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => setDomainFilter(dom.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {dom.shortLabel} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span className="tabular-nums">Showing {filteredCases.length} of 30 systems</span>
              <span className="tabular-nums">{masteredCount} mastered</span>
            </div>

            <div className="max-h-[640px] overflow-y-auto space-y-1.5 pr-1">
              {filteredCases.map((cs) => {
                const isSelected = cs.id === activeCase.id;
                const isMastered = progress.masteredIds.includes(cs.id);
                return (
                  <div
                    key={cs.id}
                    className={`flex items-start gap-2 rounded-lg border p-2.5 transition-colors ${
                      isSelected
                        ? 'border-indigo-500 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                        : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCase(cs)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                          {String(cs.number).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {cs.name.split(' — ')[0]}
                        </span>
                        {cs.hasDeepDive && (
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 shrink-0">
                            3p Deep Dive
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {cs.tagline}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMastered(cs.id)}
                      title={isMastered ? 'Mark as unmastered' : 'Mark case study mastered'}
                      className={`mt-0.5 p-1 rounded-md transition-colors shrink-0 cursor-pointer ${
                        isMastered
                          ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
              {filteredCases.length === 0 && (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
                  No case studies match &ldquo;{searchQuery}&rdquo;.
                </p>
              )}
            </div>
          </aside>

          {/* Right Workspace: Selected Case Study Deep Blueprint */}
          <main className="xl:col-span-8 space-y-6">
            {/* Case Header & Scale Strip */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    Case Study {String(activeCase.number).padStart(2, '0')} of 30 ·{' '}
                    {domainMap[activeCase.domain]?.label} · PDF {activeCase.pdfPages}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {activeCase.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{activeCase.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleMastered(activeCase.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    progress.masteredIds.includes(activeCase.id)
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {progress.masteredIds.includes(activeCase.id) ? 'Mastered' : 'Mark Mastered'}
                </button>
              </div>

              {/* Scale Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {activeCase.scaleMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3"
                  >
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {m.label}
                    </div>
                    <div className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {(() => {
                const matchedApp = getGuideAppForCaseStudy(activeCase.id);
                return matchedApp ? <SeniorGuideSystemAppBanner app={matchedApp} /> : null;
              })()}
            </section>

            {/* High-Level Architecture Diagram + Services & Data Stores */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    High-Level Architecture (HLD)
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Interactive topology diagram paired with core domain services and storage tiers
                  </p>
                </div>
              </div>

              <FlightMermaidViewer
                title={`${String(activeCase.number).padStart(2, '0')}. ${activeCase.name} — High-Level Design`}
                subtitle={`${domainMap[activeCase.domain]?.label ?? ''} · ${activeCase.tagline}`}
                mermaidCode={activeCase.mermaidHld}
                trafficDomain="system-design"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <Server className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Core Services
                  </div>
                  <ul className="space-y-2.5">
                    {activeCase.services.map((svc) => (
                      <li key={svc.name} className="text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {svc.name}:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-400">{svc.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Data Stores &amp; Queues
                  </div>
                  <ul className="space-y-2.5">
                    {activeCase.dataStores.map((ds) => (
                      <li key={ds.name} className="text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {ds.name}:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-400">{ds.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Requirements & Key Design Choices */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Functional Requirements (FR)
                  </h4>
                  <ul className="space-y-2">
                    {activeCase.functionalReqs.map((req) => (
                      <li
                        key={req}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Non-Functional Requirements (NFR)
                  </h4>
                  <ul className="space-y-2">
                    {activeCase.nonFunctionalReqs.map((nfr) => (
                      <li
                        key={nfr}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <span>{nfr}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Key Design Choices
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {activeCase.designChoices.map((choice, idx) => (
                    <div
                      key={choice}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums mr-1.5">
                        0{idx + 1}.
                      </span>
                      {choice}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Trade-offs Comparison Table */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Architectural Trade-Offs
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-3 font-semibold">Decision</th>
                      <th className="py-2.5 px-3 font-semibold">Chosen Approach</th>
                      <th className="py-2.5 px-3 font-semibold">Alternative</th>
                      <th className="py-2.5 pl-3 font-semibold">Engineering Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {activeCase.tradeoffs.map((tr) => (
                      <tr key={tr.decision}>
                        <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-slate-100 align-top">
                          {tr.decision}
                        </td>
                        <td className="py-3 px-3 font-medium text-emerald-700 dark:text-emerald-400 align-top">
                          {tr.chosen}
                        </td>
                        <td className="py-3 px-3 text-slate-500 dark:text-slate-400 align-top">
                          {tr.alternative}
                        </td>
                        <td className="py-3 pl-3 text-slate-700 dark:text-slate-300 align-top">
                          {tr.rationale}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Special 3-Page UPI Deep-Dive Section (PDF pp. 5-7) */}
            {activeCase.hasDeepDive && (
              <section className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Masterbook Featured 3-Page Deep Dive · PDF pp. 5–7
                    </p>
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                      UPI End-to-End Engineering Blueprint
                    </h4>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'flow', label: '7-Step P2P & Scope' },
                        { id: 'schema-apis', label: '4 SQL Tables & APIs' },
                        { id: 'resilience-security', label: 'Security & 5 Failures' },
                        { id: 'stack-recon', label: 'Stack & Recon' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setUpiTab(t.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          upiTab === t.id
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {upiTab === 'flow' && (
                  <div className="space-y-5">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Engineering Problem:{' '}
                      </span>
                      {UPI_DEEP_DIVE.engineeringProblem}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          In Scope
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                          {UPI_DEEP_DIVE.inScope.map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                        <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          Explicitly Out of Scope
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                          {UPI_DEEP_DIVE.outOfScope.map((item) => (
                            <li key={item}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        7-Step P2P Transfer Lifecycle
                      </div>
                      <ol className="space-y-2">
                        {UPI_DEEP_DIVE.p2pSteps.map((s) => (
                          <li
                            key={s.step}
                            className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3 text-xs"
                          >
                            <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                              {String(s.step).padStart(2, '0')}
                            </span>
                            <div>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {s.actor}:{' '}
                              </span>
                              <span className="text-slate-700 dark:text-slate-300">{s.action}</span>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}

                {upiTab === 'schema-apis' && (
                  <div className="space-y-5">
                    <div className="space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Core Relational Tables (ACID Ledger)
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {UPI_DEEP_DIVE.dbTables.map((t) => (
                          <div
                            key={t.table}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5"
                          >
                            <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              {t.table}
                            </div>
                            <div className="font-mono text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                              {t.columns}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {t.notes}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        REST API Contracts
                      </div>
                      <div className="space-y-2.5">
                        {UPI_DEEP_DIVE.apiEndpoints.map((api) => (
                          <div
                            key={api.path}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                {api.method}
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {api.path}
                              </span>
                              <span className="font-sans text-slate-500 dark:text-slate-400">
                                · {api.purpose}
                              </span>
                            </div>
                            <pre className="text-[11px] font-mono text-slate-700 dark:text-slate-300 overflow-x-auto">
                              {api.sample}
                            </pre>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {upiTab === 'resilience-security' && (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Security, Fraud &amp; RBI/NPCI Compliance
                      </div>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {UPI_DEEP_DIVE.securityCompliance.map((sec) => (
                          <li
                            key={sec}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300"
                          >
                            {sec}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        5 Production Failure Scenarios &amp; Recovery
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                              <th className="py-2 pr-3 font-semibold">Failure Scenario</th>
                              <th className="py-2 pl-3 font-semibold">Mitigation &amp; Recovery</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {UPI_DEEP_DIVE.failureScenarios.map((f) => (
                              <tr key={f.failure}>
                                <td className="py-2.5 pr-3 font-semibold text-rose-700 dark:text-rose-400 align-top">
                                  {f.failure}
                                </td>
                                <td className="py-2.5 pl-3 text-slate-700 dark:text-slate-300 align-top">
                                  {f.mitigation}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {upiTab === 'stack-recon' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Production Tech Stack
                      </div>
                      <div className="space-y-2">
                        {UPI_DEEP_DIVE.techStack.map((item) => (
                          <div
                            key={item.layer}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs"
                          >
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {item.layer}
                            </div>
                            <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                              {item.tools}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Monitoring, Alerting &amp; Reconciliation
                      </div>
                      <ul className="space-y-2">
                        {UPI_DEEP_DIVE.monitoringReconciliation.map((m) => (
                          <li
                            key={m}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3 text-xs text-slate-700 dark:text-slate-300"
                          >
                            {m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Case Study Interview Q&A Section */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Interview Q&amp;As ({activeCase.interviewQa.length})
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Test your answer out loud first, then expand to compare with the senior-level
                    response.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCaseQa(true)}
                    className="rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reveal All
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCaseQa(false)}
                    className="rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Hide All
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {activeCase.interviewQa.map((qa, idx) => {
                  const key = `${activeCase.id}-qa-${idx}`;
                  const open = Boolean(revealedQa[key]);
                  return (
                    <div
                      key={key}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleQa(key)}
                        className="w-full flex items-center justify-between gap-3 p-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      >
                        <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                          <span className="text-indigo-600 dark:text-indigo-400 tabular-nums mr-2">
                            Q{idx + 1}.
                          </span>
                          {qa.question}
                        </span>
                        {open ? (
                          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                      </button>
                      {open && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {qa.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={!prevCase}
                onClick={() => prevCase && handleSelectCase(prevCase)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {prevCase
                  ? `${String(prevCase.number).padStart(2, '0')}. ${prevCase.name.split(' — ')[0]}`
                  : 'First Case Study'}
              </button>
              <button
                type="button"
                disabled={!nextCase}
                onClick={() => nextCase && handleSelectCase(nextCase)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {nextCase
                  ? `${String(nextCase.number).padStart(2, '0')}. ${nextCase.name.split(' — ')[0]}`
                  : 'Last Case Study'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </main>
        </div>
      )}

      {/* MODE 2: FUNDAMENTALS & CAPACITY LAB (PDF pp. 3-4) */}
      {mode === 'fundamentals' && (
        <div className="space-y-6">
          {/* Interactive Back-of-the-Envelope Estimator */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Interactive Capacity Estimator · PDF p. 4
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  Back-of-the-Envelope Math Simulator
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {activePreset.sourceNote}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CAPACITY_ESTIMATOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activePresetId === preset.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {preset.label.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Sliders */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Total Users (Millions)
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {totalUsersM}M
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={3000}
                    step={10}
                    value={totalUsersM}
                    onChange={(e) => setTotalUsersM(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      DAU Ratio (%)
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {dauPercent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={80}
                    step={5}
                    value={dauPercent}
                    onChange={(e) => setDauPercent(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Actions / Active User / Day
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {actionsPerUser}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    step={1}
                    value={actionsPerUser}
                    onChange={(e) => setActionsPerUser(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Avg Payload Size (KB)
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {payloadKb >= 1024 ? `${(payloadKb / 1024).toFixed(1)} MB` : `${payloadKb} KB`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5120}
                    step={1}
                    value={payloadKb}
                    onChange={(e) => setPayloadKb(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Peak Burst Multiplier
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {peakMultiplier}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={15}
                    step={1}
                    value={peakMultiplier}
                    onChange={(e) => setPeakMultiplier(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Replication Factor · Retention
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {replicationFactor}x · {retentionDays}d
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3].map((rf) => (
                      <button
                        key={rf}
                        type="button"
                        onClick={() => setReplicationFactor(rf)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          replicationFactor === rf
                            ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {rf}x RF
                      </button>
                    ))}
                    {[30, 365, 1825].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setRetentionDays(days)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          retentionDays === days
                            ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {days === 30 ? '30d' : days === 365 ? '1yr' : '5yr'}
                      </button>
                    ))}
                  </div>
                </label>
              </div>

              {/* Live Readout */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {[
                  { label: 'Daily Active Users', value: formatNumberCompact(capacityMath.dau) },
                  { label: 'Daily Events', value: formatNumberCompact(capacityMath.dailyEvents) },
                  { label: 'Average QPS', value: `${formatNumberCompact(capacityMath.avgQps)} /s` },
                  { label: 'Peak Burst QPS', value: `${formatNumberCompact(capacityMath.peakQps)} /s` },
                  { label: 'Daily Raw Storage', value: formatBytesFromKb(capacityMath.dailyRawKb) },
                  {
                    label: `Total Storage (${replicationFactor}x RF)`,
                    value: formatBytesFromKb(capacityMath.annualReplicatedKb),
                  },
                  {
                    label: 'Avg Ingress Bandwidth',
                    value: formatBandwidthFromKbPerSec(capacityMath.avgBandwidthKbPerSec),
                  },
                  {
                    label: 'Peak Ingress Bandwidth',
                    value: formatBandwidthFromKbPerSec(capacityMath.peakBandwidthKbPerSec),
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{stat.label}</div>
                    <div className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6-Step Interview Framework */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                6-Step System Design Interview Framework (45-Min Pacing)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {SYSTEM_DESIGN_FUNDAMENTALS.definition}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {SYSTEM_DESIGN_FUNDAMENTALS.sixStepInterview.map((s) => (
                <div
                  key={s.step}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      Step {s.step}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {s.duration}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {s.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {s.focus}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 8 Core Building Blocks & 6 Common Patterns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                8 Core Building Blocks
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SYSTEM_DESIGN_FUNDAMENTALS.eightBuildingBlocks.map((b) => (
                  <div
                    key={b.name}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {b.name}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{b.role}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  6 Essential Distributed Patterns
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SYSTEM_DESIGN_FUNDAMENTALS.sixCommonPatterns.map((p) => (
                    <div
                      key={p.name}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"
                    >
                      <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {p.name}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                        {p.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Reliability Pillars
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SYSTEM_DESIGN_FUNDAMENTALS.pillars.map((pillar) => (
                    <div
                      key={pillar.name}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {pillar.name}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                        {pillar.target}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                        {pillar.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* CAP Theorem & Data Storage Reference */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                CAP Theorem in Real Distributed Systems
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {SYSTEM_DESIGN_FUNDAMENTALS.capTheorem.summary}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SYSTEM_DESIGN_FUNDAMENTALS.capTheorem.properties.map((prop) => (
                <div
                  key={prop.letter}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-1.5"
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    <span className="text-indigo-600 dark:text-indigo-400 mr-1.5">
                      {prop.letter}
                    </span>
                    {prop.name}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{prop.detail}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Examples:{' '}
                    </span>
                    {prop.examples}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Capacity Formula Table & Common Trade-Offs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Capacity &amp; Storage Quick Reference (PDF p. 4)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">Metric</th>
                      <th className="py-2 px-2 font-semibold">Formula</th>
                      <th className="py-2 pl-2 font-semibold">Example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {SYSTEM_DESIGN_FUNDAMENTALS.capacityFrameworkRows.map((row) => (
                      <tr key={row.metric}>
                        <td className="py-2.5 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                          {row.metric}
                        </td>
                        <td className="py-2.5 px-2 text-slate-600 dark:text-slate-400">
                          {row.formula}
                        </td>
                        <td className="py-2.5 pl-2 font-medium text-indigo-700 dark:text-indigo-400 tabular-nums">
                          {row.example}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Typical Storage Benchmarks
                </div>
                <div className="space-y-1.5">
                  {SYSTEM_DESIGN_FUNDAMENTALS.dataStorageQuickReference.map((ref) => (
                    <div
                      key={ref.workload}
                      className="flex flex-wrap items-baseline justify-between gap-2 text-xs py-1"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {ref.workload}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        {ref.calculation} →{' '}
                        <strong className="text-slate-900 dark:text-slate-100">{ref.result}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Common System Design Trade-Offs
              </h3>
              <div className="space-y-3">
                {SYSTEM_DESIGN_FUNDAMENTALS.commonTradeoffs.map((tr) => (
                  <div
                    key={tr.decision}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-1"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {tr.decision} ·{' '}
                      <span className="text-emerald-700 dark:text-emerald-400">{tr.chosen}</span>{' '}
                      <span className="text-slate-400">vs.</span>{' '}
                      <span className="text-slate-600 dark:text-slate-400">{tr.alternative}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{tr.rationale}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* MODE 3: INTERVIEW Q&A DRILL BANK */}
      {mode === 'qa-drill' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                30-System Interview Q&amp;A Drill Bank ({filteredQaItems.length} questions)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Filter by domain, case study, or architecture keyword to practice high-frequency
                follow-up questions across all 30 systems.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAllVisibleQa(true)}
                className="rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reveal Visible
              </button>
              <button
                type="button"
                onClick={() => setAllVisibleQa(false)}
                className="rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hide Visible
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={qaSearch}
                onChange={(e) => setQaSearch(e.target.value)}
                placeholder="Search idempotency, fan-out, SFU, erasure..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <select
              value={qaDomainFilter}
              onChange={(e) => {
                setQaDomainFilter(e.target.value as 'all' | CaseStudyDomainId);
                setQaCaseFilter('all');
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Domains (30 Systems)</option>
              {CASE_STUDY_DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>

            <select
              value={qaCaseFilter}
              onChange={(e) => setQaCaseFilter(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Case Studies</option>
              {THIRTY_CASE_STUDIES.filter(
                (c) => qaDomainFilter === 'all' || c.domain === qaDomainFilter
              ).map((c) => (
                <option key={c.id} value={c.id}>
                  {String(c.number).padStart(2, '0')}. {c.name.split(' — ')[0]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {filteredQaItems.map((item) => {
              const open = Boolean(revealedQa[item.key]);
              return (
                <div
                  key={item.key}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleQa(item.key)}
                    className="w-full flex items-start justify-between gap-3 p-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {String(item.caseNumber).padStart(2, '0')}. {item.caseName.split(' — ')[0]}{' '}
                        · {domainMap[item.domain]?.shortLabel}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.question}
                      </div>
                    </div>
                    {open ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                    )}
                  </button>
                  {open && (
                    <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2">
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {item.answer}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const found = THIRTY_CASE_STUDIES.find((c) => c.id === item.caseId);
                          if (found) handleSelectCase(found);
                          setMode('explorer');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3" />
                        Open full {item.caseName.split(' — ')[0]} blueprint
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredQaItems.length === 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
                No interview Q&amp;As match your filter.
              </p>
            )}
          </div>
        </section>
      )}

      {/* MODE 4: FINAL INTERVIEW REVISION CHECKLIST (PDF p. 20) */}
      {mode === 'revision' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Final Interview Revision · PDF p. 20
                </p>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  9-Area System Design Readiness Checklist
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {revisionDoneCount} / 9 ready
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setProgress((prev) => ({
                      ...prev,
                      checkedRevisionIds: [],
                      checkedQuickIds: [],
                      checkedNextStepIds: [],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Checks
                </button>
              </div>
            </div>

            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all"
                style={{ width: `${Math.round((revisionDoneCount / 9) * 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {FINAL_REVISION_CHECKLIST_9.map((item, idx) => {
                const checked = progress.checkedRevisionIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleRevisionItem(item.id)}
                    className={`text-left rounded-lg border p-3.5 transition-colors cursor-pointer ${
                      checked
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}. {item.area}
                      </span>
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          checked
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick 8-Point Pre-Whiteboard Checklist (PDF p. 3) */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  8-Point Quick Design Checklist (PDF p. 3)
                </h4>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {progress.checkedQuickIds.length}/8
                </span>
              </div>
              <div className="space-y-2">
                {SYSTEM_DESIGN_FUNDAMENTALS.quickDesignChecklist8.map((item, idx) => {
                  const checked = progress.checkedQuickIds.includes(idx);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleQuickItem(idx)}
                      className="w-full flex items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          checked
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                      <span
                        className={
                          checked
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Key Takeaways & Next Steps */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="space-y-2.5">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Key Takeaways
                </h4>
                <ul className="space-y-2">
                  {FINAL_KEY_TAKEAWAYS.map((t) => (
                    <li
                      key={t}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <Workflow className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Next Steps Action Plan
                </h4>
                <div className="space-y-2">
                  {FINAL_NEXT_STEPS.map((ns) => {
                    const done = progress.checkedNextStepIds.includes(ns.id);
                    return (
                      <button
                        key={ns.id}
                        type="button"
                        onClick={() => toggleNextStep(ns.id)}
                        className="w-full flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            done
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                        <div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {ns.title}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                            {ns.detail}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
