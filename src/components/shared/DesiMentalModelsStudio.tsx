import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Layers,
  Lightbulb,
  ListChecks,
  MessageSquareQuote,
  Search,
  ShieldCheck,
  Table2,
  Wrench,
} from 'lucide-react';
import {
  DESI_DOMAINS,
  DESI_MENTAL_MODEL_TOPICS,
  type DesiDomainId,
} from '../../data/desiMentalModelsData';
import { getDesiPracticalGuide } from '../../data/desiPracticalGuides';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { CopyButton } from '../ui';
import { DesiRichText } from './DesiRichText';

interface DesiMentalModelsStudioProps {
  initialDomain?: DesiDomainId | 'all';
  requestedTopicId?: string | null;
}

type MasteryFilter = 'all' | 'remaining' | 'mastered';
type LayerFocus = 'all' | 1 | 'practical' | 2 | 3 | 4 | 5;

const LAYER_TABS: { id: LayerFocus; label: string }[] = [
  { id: 'all', label: 'All Layers' },
  { id: 1, label: '01 Story' },
  { id: 'practical', label: 'Walkthrough & Check' },
  { id: 2, label: '02 Mapping' },
  { id: 3, label: '03 Internals' },
  { id: 4, label: '04 Code' },
  { id: 5, label: '05 IPL Scale' },
];

export const DesiMentalModelsStudio: React.FC<DesiMentalModelsStudioProps> = ({
  initialDomain = 'all',
  requestedTopicId = null,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<DesiDomainId | 'all'>(initialDomain);
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [layerFocus, setLayerFocus] = useState<LayerFocus>('all');
  const [search, setSearch] = useState('');
  const [showCheckAnswer, setShowCheckAnswer] = useState(false);
  const [masteredIds, setMasteredIds] = useAccountState<string[]>(
    'desi-mental-models-mastered',
    [],
    'patternforge_desi_mental_models_v1'
  );

  const safeMastered = useMemo(
    () => (Array.isArray(masteredIds) ? masteredIds : []),
    [masteredIds]
  );
  const masteredSet = useMemo(() => new Set(safeMastered), [safeMastered]);

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DESI_MENTAL_MODEL_TOPICS.filter((topic) => {
      if (selectedDomain !== 'all' && topic.domain !== selectedDomain) return false;
      if (masteryFilter === 'mastered' && !masteredSet.has(topic.id)) return false;
      if (masteryFilter === 'remaining' && masteredSet.has(topic.id)) return false;
      if (!q) return true;
      const guide = getDesiPracticalGuide(topic.id);
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.analogyTagline.toLowerCase().includes(q) ||
        topic.domainLabel.toLowerCase().includes(q) ||
        topic.codeFileName.toLowerCase().includes(q) ||
        topic.desiStory.some((p) => p.toLowerCase().includes(q)) ||
        topic.mappingTable.some(
          (row) =>
            row.indianElement.toLowerCase().includes(q) ||
            row.technicalComponent.toLowerCase().includes(q)
        ) ||
        Boolean(
          guide &&
            (guide.simpleOneLiner.toLowerCase().includes(q) ||
              guide.whenToUse.toLowerCase().includes(q) ||
              guide.interviewAnswer.toLowerCase().includes(q) ||
              guide.walkthroughSteps.some((s) => s.toLowerCase().includes(q)))
        )
      );
    });
  }, [selectedDomain, masteryFilter, masteredSet, search]);

  const [selectedTopicId, setSelectedTopicId] = useState<string>(() => {
    if (requestedTopicId && DESI_MENTAL_MODEL_TOPICS.some((t) => t.id === requestedTopicId)) {
      return requestedTopicId;
    }
    const firstMatch =
      initialDomain === 'all'
        ? DESI_MENTAL_MODEL_TOPICS[0]
        : DESI_MENTAL_MODEL_TOPICS.find((t) => t.domain === initialDomain) ??
          DESI_MENTAL_MODEL_TOPICS[0];
    return firstMatch.id;
  });

  const [lastRequestedTopicId, setLastRequestedTopicId] = useState<string | null>(requestedTopicId);
  if (requestedTopicId && requestedTopicId !== lastRequestedTopicId) {
    setLastRequestedTopicId(requestedTopicId);
    const target = DESI_MENTAL_MODEL_TOPICS.find((t) => t.id === requestedTopicId);
    if (target) {
      setSelectedDomain('all');
      setMasteryFilter('all');
      setLayerFocus('all');
      setSearch('');
      setSelectedTopicId(target.id);
    }
  }

  const activeTopicIndex = filteredTopics.findIndex((t) => t.id === selectedTopicId);
  const activeTopic =
    (activeTopicIndex >= 0 ? filteredTopics[activeTopicIndex] : filteredTopics[0]) ??
    DESI_MENTAL_MODEL_TOPICS[0];
  const resolvedIndex = Math.max(
    0,
    filteredTopics.findIndex((t) => t.id === activeTopic.id)
  );

  const [lastActiveTopicId, setLastActiveTopicId] = useState(activeTopic.id);
  if (activeTopic.id !== lastActiveTopicId) {
    setLastActiveTopicId(activeTopic.id);
    if (showCheckAnswer) {
      setShowCheckAnswer(false);
    }
  }

  const practicalGuide = useMemo(
    () => getDesiPracticalGuide(activeTopic.id),
    [activeTopic.id]
  );

  const totalTopics = DESI_MENTAL_MODEL_TOPICS.length;
  const masteryPct = Math.round((safeMastered.length / Math.max(1, totalTopics)) * 100);

  const domainCoverage = useMemo(
    () =>
      DESI_DOMAINS.map((dom) => {
        const items = DESI_MENTAL_MODEL_TOPICS.filter((t) => t.domain === dom.id);
        const done = items.filter((t) => masteredSet.has(t.id)).length;
        return { ...dom, total: items.length, done };
      }),
    [masteredSet]
  );

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    });
  };

  const handleDomainChange = (domain: DesiDomainId | 'all') => {
    setSelectedDomain(domain);
    const firstInDomain =
      domain === 'all'
        ? DESI_MENTAL_MODEL_TOPICS[0]
        : DESI_MENTAL_MODEL_TOPICS.find((t) => t.domain === domain);
    if (firstInDomain) {
      setSelectedTopicId(firstInDomain.id);
    }
  };

  const showLayer = (n: 1 | 'practical' | 2 | 3 | 4 | 5) =>
    layerFocus === 'all' || layerFocus === n;

  return (
    <div className="space-y-6">
      {/* Studio Editorial Header + 100% 7-Domain Coverage Tracker */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                Desi Mental Models · Practical 5-Layer Engineering Guide
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {DESI_DOMAINS.length} Domains · {totalTopics} Production Concepts
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Everyday Indian Analogies Mapped 1-to-1 to Production Engineering
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Every concept starts in plain everyday English with a real-world Indian analogy, a
              concrete 3-step numerical walkthrough, clear &quot;Use When vs. Avoid When&quot; rules,
              a 30-second interview takeaway, and an active self-check before diving into internals,
              Mermaid diagrams, production code, and IPL-final scale checks.
            </p>
          </div>

          <div className="w-full lg:w-64 shrink-0 space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Overall Mastery</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {safeMastered.length}/{totalTopics} ({masteryPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-600 dark:bg-amber-400 transition-all duration-300"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any domain tile below to filter and track completion to 100%.
            </p>
          </div>
        </div>

        {/* 7-Domain Coverage Matrix Strip */}
        <div
          role="tablist"
          aria-label="Filter Desi Mental Models by Domain"
          className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedDomain === 'all'}
            onClick={() => handleDomainChange('all')}
            className={`rounded-lg border p-2.5 text-left transition-colors ${
              selectedDomain === 'all'
                ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/35 text-slate-900 dark:text-slate-100'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="text-xs font-semibold truncate">All 7 Domains</div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
              {safeMastered.length}/{totalTopics} done
            </div>
          </button>

          {domainCoverage.map((dom) => {
            const active = selectedDomain === dom.id;
            const complete = dom.done === dom.total && dom.total > 0;
            return (
              <button
                key={dom.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleDomainChange(dom.id)}
                className={`rounded-lg border p-2.5 text-left transition-colors ${
                  active
                    ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/35 text-slate-900 dark:text-slate-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold truncate">{dom.shortLabel}</span>
                  {complete && (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                  {dom.done}/{dom.total} done
                </div>
              </button>
            );
          })}
        </div>

        {/* Search + Status Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Dabbawala, UPI, MVCC, LoRA, Kafka, gRPC, Fiber..."
              aria-label="Search all 60 Desi Mental Models"
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              {(['all', 'remaining', 'mastered'] as MasteryFilter[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setMasteryFilter(mode)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors ${
                    masteryFilter === mode
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {filteredTopics.length === 0 ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            No topics match the current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedDomain('all');
              setMasteryFilter('all');
            }}
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
          >
            Show all {totalTopics} Desi Mental Models
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start">
          {/* Left Topic Sidebar */}
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Topics ({filteredTopics.length})
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Practical + 5 Layers
              </span>
            </div>

            <div className="max-h-[780px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredTopics.map((topic, idx) => {
                const isSelected = topic.id === activeTopic.id;
                const done = masteredSet.has(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      isSelected
                        ? 'bg-amber-50/80 dark:bg-amber-950/35 text-slate-900 dark:text-slate-100'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                        {String(idx + 1).padStart(2, '0')} · {topic.domainLabel}
                      </span>
                      {done && (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-label="Mastered"
                        />
                      )}
                    </div>
                    <div className="text-xs font-semibold mt-1 leading-snug">
                      {topic.shortTitle}
                    </div>
                    <div className="text-[11px] text-amber-800 dark:text-amber-300/90 mt-0.5 line-clamp-2">
                      {topic.analogyTagline}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Detailed Content Canvas */}
          <main className="min-w-0 space-y-5">
            {/* Active Topic Title Header + Plain-English 1-Liner + Layer Focus Bar */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {activeTopic.domainLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{activeTopic.complexityOrSlo}</span>
                  </div>
                  <h3 className="text-lg sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                    {activeTopic.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-amber-800 dark:text-amber-300">
                    Mental Model: <DesiRichText text={activeTopic.analogyTagline} />
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleMastered(activeTopic.id)}
                  aria-pressed={masteredSet.has(activeTopic.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                    masteredSet.has(activeTopic.id)
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-500'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {masteredSet.has(activeTopic.id) ? 'Concept Mastered' : 'Mark Complete'}
                </button>
              </div>

              {practicalGuide && (
                <div className="rounded-lg border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/25 px-4 py-3 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  <span className="font-semibold text-amber-800 dark:text-amber-300">
                    In Simple Words:{' '}
                  </span>
                  <DesiRichText text={practicalGuide.simpleOneLiner} />
                </div>
              )}

              {/* Layer View Switcher */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  View:
                </span>
                {LAYER_TABS.map((tab) => (
                  <button
                    key={String(tab.id)}
                    type="button"
                    onClick={() => setLayerFocus(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      layerFocus === tab.id
                        ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </section>

            {/* LAYER 1: The Desi Mental Model */}
            {showLayer(1) && (
              <section className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/35 dark:bg-amber-950/15 p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <Lightbulb className="w-4 h-4" aria-hidden="true" />
                  <span>01. The Desi Mental Model (How to Imagine It)</span>
                </div>
                <div className="space-y-3 text-sm text-slate-800 dark:text-slate-200 leading-7">
                  {activeTopic.desiStory.map((para, idx) => (
                    <p key={idx}>
                      <DesiRichText text={para} />
                    </p>
                  ))}
                </div>
              </section>
            )}

            {/* PRACTICAL WALKTHROUGH, DECISION RULES & ACTIVE SELF-CHECK */}
            {showLayer('practical') && practicalGuide && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <ListChecks className="w-4 h-4" aria-hidden="true" />
                  <span>Practical Walkthrough, Decision Rules &amp; Quick Self-Check</span>
                </div>

                {/* 3-Step Worked Example */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Concrete 3-Step Example (See It Working)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {practicalGuide.walkthroughSteps.map((step, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5"
                      >
                        <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                          Step 0{idx + 1}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          <DesiRichText text={step} />
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Use When vs. Avoid When */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed">
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Use This When</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <DesiRichText text={practicalGuide.whenToUse} />
                    </p>
                  </div>
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 dark:text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Avoid / Pick Alternative When</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <DesiRichText text={practicalGuide.whenNotToUse} />
                    </p>
                  </div>
                </div>

                {/* 30-Second Interview Answer */}
                <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/45 dark:bg-sky-950/20 p-4 space-y-1.5 text-xs sm:text-sm leading-relaxed">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300">
                    <MessageSquareQuote className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>How to Explain It in an Interview (30 Seconds)</span>
                  </div>
                  <p className="text-slate-800 dark:text-slate-200">
                    <DesiRichText text={practicalGuide.interviewAnswer} />
                  </p>
                </div>

                {/* Interactive Self-Check */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      <HelpCircle
                        className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Test Your Understanding</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCheckAnswer((v) => !v)}
                      aria-expanded={showCheckAnswer}
                      className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-amber-500 transition-colors"
                    >
                      {showCheckAnswer ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          Hide Answer
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          Reveal Answer
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                    <DesiRichText text={practicalGuide.quickCheck.question} />
                  </p>
                  {showCheckAnswer && (
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                        Answer:{' '}
                      </span>
                      <DesiRichText text={practicalGuide.quickCheck.answer} />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* LAYER 2: Concept-to-Code Mapping Table */}
            {showLayer(2) && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                  <Table2 className="w-4 h-4" aria-hidden="true" />
                  <span>02. Concept-to-Code 1-to-1 Mapping</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs">
                        <th className="py-2.5 pr-4 font-semibold">Real-World Indian Element</th>
                        <th className="py-2.5 pr-4 font-semibold text-sky-700 dark:text-sky-400">
                          Technical Component
                        </th>
                        <th className="py-2.5 font-semibold">Role in the System</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {activeTopic.mappingTable.map((row) => (
                        <tr key={row.indianElement}>
                          <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                            <DesiRichText text={row.indianElement} />
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-emerald-800 dark:text-emerald-300">
                            {row.technicalComponent}
                          </td>
                          <td className="py-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            <DesiRichText text={row.roleInSystem} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* LAYER 3: Deep-Dive Technical Breakdown + Mermaid Diagram */}
            {showLayer(3) && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <Cpu className="w-4 h-4" aria-hidden="true" />
                  <span>03. Deep-Dive Technical Breakdown (Under the Hood)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeTopic.technicalBreakdownSteps.map((step, idx) => (
                    <div
                      key={step.stepTitle}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-1.5"
                    >
                      <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        Mechanic 0{idx + 1}
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        <DesiRichText text={step.stepTitle} />
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        <DesiRichText text={step.detail} />
                      </p>
                    </div>
                  ))}
                </div>

                <FlightMermaidViewer
                  title={activeTopic.mermaidTitle}
                  subtitle="Interactive Mermaid architecture & flow diagram tying the mental model directly to production runtime mechanics."
                  mermaidCode={activeTopic.mermaidCode}
                  trafficDomain={activeTopic.domain === 'devops' ? 'devops' : 'system-design'}
                  compact
                />
              </section>
            )}

            {/* LAYER 4: Hands-On Production Implementation */}
            {showLayer(4) && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
                      <Code2 className="w-4 h-4" aria-hidden="true" />
                      <span>04. Hands-On Production Implementation</span>
                    </div>
                    <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                      {activeTopic.codeFileName} · {activeTopic.codeLanguage}
                    </div>
                  </div>
                  <CopyButton
                    text={activeTopic.codeSnippet}
                    label="Copy Code"
                    copiedLabel="Copied"
                    size="xs"
                  />
                </div>
                <pre className="p-5 text-xs font-mono leading-relaxed text-sky-100 bg-slate-950 overflow-x-auto">
                  <code>{activeTopic.codeSnippet}</code>
                </pre>
              </section>
            )}

            {/* LAYER 5: Production Reality Check (IPL Final / Tatkal Rush) */}
            {showLayer(5) && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  <Flame className="w-4 h-4" aria-hidden="true" />
                  <span>05. Production Reality Check (IPL Final / Tatkal Rush Scale)</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs sm:text-sm leading-relaxed">
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800 dark:text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>What Breaks Under Tatkal / IPL Rush</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <DesiRichText text={activeTopic.productionReality.tatkalSpikeFailure} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>How Senior Engineers Fix It</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <DesiRichText text={activeTopic.productionReality.seniorEngineerFix} />
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                      <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Common Beginner &quot;Jugaad&quot; Mistake</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <DesiRichText text={activeTopic.productionReality.beginnerJugaadMistake} />
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Prev / Next Topic Footer */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={resolvedIndex <= 0}
                onClick={() => setSelectedTopicId(filteredTopics[resolvedIndex - 1].id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Previous Topic
              </button>

              <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {resolvedIndex + 1} / {filteredTopics.length}
                </span>
              </div>

              <button
                type="button"
                disabled={resolvedIndex >= filteredTopics.length - 1}
                onClick={() => setSelectedTopicId(filteredTopics[resolvedIndex + 1].id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap"
              >
                Next Topic
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </main>
        </div>
      )}
    </div>
  );
};
