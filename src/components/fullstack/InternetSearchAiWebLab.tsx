import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Cpu,
  Globe,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Workflow,
} from 'lucide-react';
import {
  AI_WEB_COMPARISON_ROWS,
  BENGALURU_WEATHER_WALKTHROUGH,
  CRP_6_STAGES,
  HANDS_ON_ZOOM_LABS,
  INVERTED_INDEX_CORPUS,
  WEB_LIFECYCLE_5_PARTS,
  type WebLifecyclePartId,
  type ZoomLabId,
} from '../../data/internetSearchAiWebData';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { CopyButton } from '../ui';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type LabWorkspaceTab = 'five-parts' | 'bengaluru-sim' | 'search-sandbox' | 'hands-on-labs';

interface WebLifecycleProgress {
  completedPartIds: string[];
  completedLabIds: string[];
}

const INITIAL_PROGRESS: WebLifecycleProgress = {
  completedPartIds: [],
  completedLabIds: [],
};

function sanitizeProgress(raw: WebLifecycleProgress | null | undefined): WebLifecycleProgress {
  return {
    completedPartIds: Array.isArray(raw?.completedPartIds) ? raw.completedPartIds : [],
    completedLabIds: Array.isArray(raw?.completedLabIds) ? raw.completedLabIds : [],
  };
}

const SAMPLE_SANDBOX_QUERIES = [
  'weather in Bengaluru',
  'bangalore monsoon climate',
  'running trainers footwear',
  'tcp encryption ssl',
];

export function InternetSearchAiWebLab() {
  const [workspaceTab, setWorkspaceTab] = useState<LabWorkspaceTab>('five-parts');
  const [selectedPartId, setSelectedPartId] = useState<WebLifecyclePartId>('part-1-networking');
  const [selectedCrpStep, setSelectedCrpStep] = useState<number>(1);

  // Bengaluru <500ms interactive simulator state
  const [activeHopIndex, setActiveHopIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Inverted index vs semantic search sandbox state
  const [sandboxQuery, setSandboxQuery] = useState<string>('bangalore monsoon climate');

  // Hands-on zoom lab selector
  const [selectedLabId, setSelectedLabId] = useState<ZoomLabId>('lab-networking');

  const [rawProgress, setProgress] = useAccountState<WebLifecycleProgress>(
    'internet-search-ai-web-progress',
    INITIAL_PROGRESS,
    'patternforge_internet_search_ai_web_v1'
  );
  const progress = sanitizeProgress(rawProgress);

  const completedParts = useMemo(
    () => new Set(progress.completedPartIds),
    [progress.completedPartIds]
  );
  const completedLabs = useMemo(() => new Set(progress.completedLabIds), [progress.completedLabIds]);

  const activePart =
    WEB_LIFECYCLE_5_PARTS.find((p) => p.id === selectedPartId) ?? WEB_LIFECYCLE_5_PARTS[0];
  const activeCrp = CRP_6_STAGES.find((s) => s.step === selectedCrpStep) ?? CRP_6_STAGES[0];
  const activeHop =
    BENGALURU_WEATHER_WALKTHROUGH[activeHopIndex] ?? BENGALURU_WEATHER_WALKTHROUGH[0];
  const activeZoomLab =
    HANDS_ON_ZOOM_LABS.find((l) => l.id === selectedLabId) ?? HANDS_ON_ZOOM_LABS[0];

  const totalDurationMs =
    BENGALURU_WEATHER_WALKTHROUGH[BENGALURU_WEATHER_WALKTHROUGH.length - 1]?.cumulativeMs ?? 438;

  useEffect(() => {
    if (!isPlaying) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setInterval(
      () => {
        setActiveHopIndex((prev) => {
          if (prev + 1 >= BENGALURU_WEATHER_WALKTHROUGH.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      },
      prefersReduced ? 2600 : 1500
    );
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePartComplete = (id: string) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.completedPartIds.includes(id);
      return {
        ...cur,
        completedPartIds: exists
          ? cur.completedPartIds.filter((x) => x !== id)
          : [...cur.completedPartIds, id],
      };
    });
  };

  const toggleLabComplete = (id: string) => {
    setProgress((prev) => {
      const cur = sanitizeProgress(prev);
      const exists = cur.completedLabIds.includes(id);
      return {
        ...cur,
        completedLabIds: exists
          ? cur.completedLabIds.filter((x) => x !== id)
          : [...cur.completedLabIds, id],
      };
    });
  };

  // Interactive Inverted Index vs AI Semantic Search calculation
  const sandboxResults = useMemo(() => {
    const terms = sandboxQuery
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1);

    const exactMatches = INVERTED_INDEX_CORPUS.map((doc) => {
      const matchedTokens = terms.filter((t) => doc.tokens.includes(t));
      return { doc, matchedTokens, score: matchedTokens.length };
    })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);

    const semanticMatches = INVERTED_INDEX_CORPUS.map((doc) => {
      const exactHits = terms.filter((t) => doc.tokens.includes(t));
      const semanticHits = terms.filter(
        (t) =>
          !doc.tokens.includes(t) &&
          doc.semanticTags.some((tag) => tag.includes(t) || t.includes(tag))
      );
      const rawScore = exactHits.length * 0.42 + semanticHits.length * 0.36;
      const similarity = rawScore > 0 ? Math.min(0.98, 0.54 + rawScore) : 0;
      return { doc, exactHits, semanticHits, similarity };
    })
      .filter((r) => r.similarity > 0)
      .sort((a, b) => b.similarity - a.similarity);

    return { terms, exactMatches, semanticMatches };
  }, [sandboxQuery]);

  const totalItems = WEB_LIFECYCLE_5_PARTS.length + HANDS_ON_ZOOM_LABS.length;
  const doneItems = progress.completedPartIds.length + progress.completedLabIds.length;
  const pct = Math.round((doneItems / Math.max(1, totalItems)) * 100);

  const webSubject =
    workspaceTab === 'five-parts'
      ? `Web Lifecycle Part 0${activePart.partNumber}: ${activePart.title}`
      : workspaceTab === 'bengaluru-sim'
        ? `Live Request Trace · Hop ${activeHopIndex + 1} (${activeHop.cumulativeMs}ms)`
        : workspaceTab === 'search-sandbox'
          ? `Inverted Index vs AI Vector Search ("${sandboxQuery}")`
          : `Hands-On Web Internals Lab (${activeZoomLab.id})`;

  const webHint =
    workspaceTab === 'five-parts'
      ? `dns tls http cdn browser rendering ${activePart.title} ${activePart.summary}`
      : `internet dns tls cdn search vector embedding browser dom critical rendering path ${workspaceTab} ${sandboxQuery}`;

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="fullstack-network"
        subjectLabel={webSubject}
        contextHint={webHint}
        variant="compact"
      />
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>End-to-End Modern Web Architecture</span>
              <span aria-hidden="true">·</span>
              <span>Subsea Cables → DNS/TCP/TLS → Google AI Search → CDN/Backend → 120 FPS Pixels</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">5 Parts · 4 Hands-On Labs</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              How the Internet, AI Search, Backend Forwarding &amp; Browser Rendering Work
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Trace every millisecond from pressing Enter to seeing painted pixels—covering physical
              subsea cables, DNS/TCP/TLS handshakes, crawling &amp; inverted indexes, CDN/WAF/Redis
              forwarding, Chrome’s Critical Rendering Path, and how modern AI embeds across every
              layer.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0 min-w-[240px]">
            <div className="w-full space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Lifecycle Mastery</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {progress.completedPartIds.length}/5 parts · {progress.completedLabIds.length}/4
                  labs ({pct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Workspace Mode Switcher */}
        <div
          role="tablist"
          aria-label="Internet to Pixels Learning Views"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { id: 'five-parts', label: '5-Part Technical Deep Dive', icon: Globe },
              {
                id: 'bengaluru-sim',
                label: 'Live Walkthrough: "weather in Bengaluru" (< 500ms)',
                icon: Workflow,
              },
              {
                id: 'search-sandbox',
                label: 'Inverted Index vs. AI Vector Search Sandbox',
                icon: Search,
              },
              { id: 'hands-on-labs', label: '4 Hands-On Code & CLI Labs', icon: Code2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = workspaceTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setWorkspaceTab(tab.id)}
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

      {/* ==================== VIEW 1: 5-PART TECHNICAL DEEP DIVE ==================== */}
      {workspaceTab === 'five-parts' && (
        <div className="space-y-5">
          {/* 5-Part Progression Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {WEB_LIFECYCLE_5_PARTS.map((part) => {
              const selected = part.id === activePart.id;
              const done = completedParts.has(part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPartId(part.id)}
                  className={`text-left rounded-xl border p-3.5 transition-colors space-y-1 ${
                    selected
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>Part 0{part.partNumber}</span>
                    {done && (
                      <span className="font-sans text-emerald-600 dark:text-emerald-400 font-semibold">
                        Done
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {part.shortTitle}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {part.latencySlice}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Part Content */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span>Part 0{activePart.partNumber} of 05</span>
                  <span aria-hidden="true">·</span>
                  <span>Typical Latency Budget: {activePart.latencySlice}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                  {activePart.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePart.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => togglePartComplete(activePart.id)}
                aria-pressed={completedParts.has(activePart.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                  completedParts.has(activePart.id)
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {completedParts.has(activePart.id) ? 'Part Mastered' : 'Mark Part Complete'}
              </button>
            </div>

            {/* Mermaid Architecture Flow */}
            <FlightMermaidViewer
              title={activePart.mermaidTitle}
              subtitle={activePart.mermaidSubtitle}
              mermaidCode={activePart.mermaidCode}
              trafficDomain="system-design"
            />

            {/* Concept Breakdown Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activePart.concepts.map((concept) => (
                <article
                  key={concept.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-5 space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{concept.subtitle}</span>
                      <span className="font-mono text-sky-700 dark:text-sky-400">
                        {concept.exampleBadge}
                      </span>
                    </div>
                    <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {concept.title}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {concept.explanation}
                  </p>
                  <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {concept.mechanics.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Interactive 6-Stage Critical Rendering Path Inspector on Part 4 */}
            {activePart.id === 'part-4-browser-crp' && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="space-y-1">
                  <h4 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                    Interactive 6-Stage Critical Rendering Path Inspector
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any browser stage below to inspect exact inputs, outputs, rendering
                    engine, and Core Web Vitals bottleneck risks.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {CRP_6_STAGES.map((st) => (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setSelectedCrpStep(st.step)}
                      className={`text-left rounded-lg border p-3 transition-colors ${
                        selectedCrpStep === st.step
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-[11px] font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
                        Stage 0{st.step}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5 leading-snug">
                        {st.name}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Stage 0{activeCrp.step}: {activeCrp.name}
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Engine: {activeCrp.engine}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeCrp.detail}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <div className="font-semibold text-slate-500 dark:text-slate-400">Input</div>
                      <div className="text-slate-900 dark:text-slate-100 mt-1">
                        {activeCrp.input}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <div className="font-semibold text-slate-500 dark:text-slate-400">Output</div>
                      <div className="text-slate-900 dark:text-slate-100 mt-1">
                        {activeCrp.output}
                      </div>
                    </div>
                    <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-3">
                      <div className="font-semibold text-amber-800 dark:text-amber-300">
                        Performance Bottleneck Risk
                      </div>
                      <div className="text-amber-950 dark:text-amber-200 mt-1 leading-relaxed">
                        {activeCrp.bottleneckRisk}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Traditional vs Modern AI Web Comparison Table on Part 5 */}
            {activePart.id === 'part-5-ai-web' && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-base font-display font-bold text-slate-900 dark:text-slate-100">
                  Traditional Web vs. Modern AI-Driven Web (Layer-by-Layer Matrix)
                </h4>
                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                        <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                          Web Layer
                        </th>
                        <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                          Traditional Approach
                        </th>
                        <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                          Modern AI-Driven Approach
                        </th>
                        <th className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                          Real-World Systems
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {AI_WEB_COMPARISON_ROWS.map((row) => (
                        <tr key={row.layer}>
                          <td className="px-3.5 py-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {row.layer}
                          </td>
                          <td className="px-3.5 py-3 text-slate-600 dark:text-slate-400 leading-relaxed">
                            {row.traditional}
                          </td>
                          <td className="px-3.5 py-3 text-slate-800 dark:text-slate-200 leading-relaxed">
                            {row.modernAi}
                          </td>
                          <td className="px-3.5 py-3 font-mono text-[11px] text-sky-700 dark:text-sky-400 leading-relaxed">
                            {row.productionExamples}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== VIEW 2: LIVE "WEATHER IN BENGALURU" <500MS WALKTHROUGH ==================== */}
      {workspaceTab === 'bengaluru-sim' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
                Query: &ldquo;weather in Bengaluru&rdquo; · Total End-to-End Time: {totalDurationMs}
                ms (&lt; 500ms budget)
              </div>
              <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                Live Millisecond Latency Waterfall — From Enter Key to 7-Day Forecast Pixels
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (activeHopIndex >= BENGALURU_WEATHER_WALKTHROUGH.length - 1) {
                    setActiveHopIndex(0);
                  }
                  setIsPlaying((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    {activeHopIndex >= BENGALURU_WEATHER_WALKTHROUGH.length - 1
                      ? 'Replay Walkthrough'
                      : 'Animate <500ms Flow'}
                  </>
                )}
              </button>
              <button
                type="button"
                aria-label="Previous hop"
                disabled={activeHopIndex === 0}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveHopIndex((i) => Math.max(0, i - 1));
                }}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next hop"
                disabled={activeHopIndex >= BENGALURU_WEATHER_WALKTHROUGH.length - 1}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveHopIndex((i) =>
                    Math.min(BENGALURU_WEATHER_WALKTHROUGH.length - 1, i + 1)
                  );
                }}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Reset walkthrough"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveHopIndex(0);
                }}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Cumulative Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
              <span>
                Hop {activeHop.stageNumber} / {BENGALURU_WEATHER_WALKTHROUGH.length} ·{' '}
                {activeHop.phase}
              </span>
              <span>
                Elapsed: <strong className="text-slate-900 dark:text-slate-100">{activeHop.cumulativeMs} ms</strong> / 500 ms budget
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                style={{ width: `${Math.min(100, (activeHop.cumulativeMs / 500) * 100)}%` }}
              />
            </div>
          </div>

          {/* Active Hop Wire-Level Inspector */}
          <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/40 dark:bg-sky-950/20 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-sky-700 dark:text-sky-400">
                  {activeHop.actor}
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {activeHop.stageNumber}. {activeHop.title}
                </h4>
              </div>
              <div className="text-sm font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                +{activeHop.durationMs} ms
              </div>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeHop.summary}
            </p>
            <div className="rounded-lg bg-slate-950 text-sky-300 font-mono text-xs px-4 py-3 overflow-x-auto">
              {activeHop.wireInspect}
            </div>
          </div>

          {/* Full 8-Hop Clickable Waterfall Table */}
          <div className="space-y-2">
            {BENGALURU_WEATHER_WALKTHROUGH.map((hop, idx) => {
              const isCurrent = idx === activeHopIndex;
              const isPast = idx < activeHopIndex;
              const offsetPct = ((hop.cumulativeMs - hop.durationMs) / 500) * 100;
              const widthPct = Math.max(3, (hop.durationMs / 500) * 100);
              return (
                <button
                  key={hop.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveHopIndex(idx);
                  }}
                  className={`w-full text-left rounded-lg border px-4 py-3 transition-colors grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)_90px] items-center gap-3 ${
                    isCurrent
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                      : isPast
                        ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {hop.phase}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {hop.stageNumber}. {hop.title}
                    </div>
                  </div>

                  <div className="h-3 rounded bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                    <div
                      className={`h-full rounded absolute top-0 ${
                        isCurrent
                          ? 'bg-sky-600 dark:bg-sky-400'
                          : isPast
                            ? 'bg-emerald-500'
                            : 'bg-slate-400 dark:bg-slate-600'
                      }`}
                      style={{ left: `${offsetPct}%`, width: `${widthPct}%` }}
                    />
                  </div>

                  <div className="text-right text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    +{hop.durationMs}ms ({hop.cumulativeMs}ms)
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== VIEW 3: INVERTED INDEX VS AI VECTOR SEARCH SANDBOX ==================== */}
      {workspaceTab === 'search-sandbox' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="space-y-1.5">
            <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
              Interactive Sandbox: Classic Inverted Index vs. AI Vector Semantic Search
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Type a query with synonyms (like &ldquo;bangalore monsoon&rdquo; or &ldquo;running
              trainers&rdquo;) to see where exact Inverted Index posting lists return zero hits
              while BERT/MUM semantic vector matching retrieves the exact right document.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3.5 top-3 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={sandboxQuery}
                onChange={(e) => setSandboxQuery(e.target.value)}
                aria-label="Test search query"
                placeholder="Try: bangalore monsoon, running trainers, tcp encryption..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Sample Queries:</span>
            {SAMPLE_SANDBOX_QUERIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setSandboxQuery(q)}
                className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${
                  sandboxQuery === q
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                }`}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Left: Classic Inverted Index */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  1. Traditional Inverted Index (Exact Keyword Posting Lists)
                </h4>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {sandboxResults.exactMatches.length} hit(s)
                </span>
              </div>

              {sandboxResults.exactMatches.length === 0 ? (
                <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <strong>0 Exact Matches:</strong> None of the literal tokens (
                  <span className="font-mono">{sandboxResults.terms.join(', ') || 'empty'}</span>)
                  exist verbatim in the indexed word table—this is the exact vocabulary-mismatch
                  problem AI embeddings solve.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {sandboxResults.exactMatches.map(({ doc, matchedTokens }) => (
                    <div
                      key={doc.docId}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <span>{doc.docId} · {doc.url}</span>
                        <span className="text-emerald-700 dark:text-emerald-400">
                          Matched: {matchedTokens.join(', ')}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {doc.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{doc.snippet}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Modern AI Vector Semantic Search */}
            <div className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/30 dark:bg-sky-950/20 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  2. AI Vector Embeddings (Semantic Cosine Similarity)
                </h4>
                <span className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400">
                  {sandboxResults.semanticMatches.length} hit(s)
                </span>
              </div>

              {sandboxResults.semanticMatches.length === 0 ? (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs text-slate-600 dark:text-slate-400">
                  Try querying about Bengaluru weather, marathon shoes, TCP/TLS, or browser layout.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {sandboxResults.semanticMatches.map(
                    ({ doc, exactHits, semanticHits, similarity }) => (
                      <div
                        key={doc.docId}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                          <span className="text-slate-500 dark:text-slate-400">{doc.url}</span>
                          <span className="font-semibold text-sky-700 dark:text-sky-400">
                            cos(q, d) = {similarity.toFixed(2)}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {doc.title}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{doc.snippet}</p>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {exactHits.length > 0 && <span>Exact: [{exactHits.join(', ')}] </span>}
                          {semanticHits.length > 0 && (
                            <span className="text-emerald-700 dark:text-emerald-400">
                              Semantic Synonyms: [{semanticHits.join(', ')}]
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ==================== VIEW 4: 4 HANDS-ON DEEP-DIVE LABS ==================== */}
      {workspaceTab === 'hands-on-labs' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {HANDS_ON_ZOOM_LABS.map((lab) => {
              const active = lab.id === activeZoomLab.id;
              const done = completedLabs.has(lab.id);
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => setSelectedLabId(lab.id)}
                  className={`text-left rounded-xl border p-3.5 transition-colors space-y-1 ${
                    active
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="truncate">{lab.focusLayer}</span>
                    {done && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                        Done
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {lab.shortTitle}
                  </div>
                </button>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="p-6 space-y-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex items-center gap-2 text-xs text-sky-700 dark:text-sky-400 font-medium">
                    <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeZoomLab.focusLayer}</span>
                  </div>
                  <h3 className="text-xl font-display font-bold text-slate-900 dark:text-slate-100">
                    {activeZoomLab.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeZoomLab.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLabComplete(activeZoomLab.id)}
                  aria-pressed={completedLabs.has(activeZoomLab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                    completedLabs.has(activeZoomLab.id)
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {completedLabs.has(activeZoomLab.id) ? 'Lab Completed' : 'Mark Lab Complete'}
                </button>
              </div>

              <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeZoomLab.keyInsights.map((insight) => (
                  <li key={insight}>{insight}</li>
                ))}
              </ul>
            </div>

            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {activeZoomLab.codeTitle} · <span className="font-mono">{activeZoomLab.language}</span>
              </span>
              <CopyButton text={activeZoomLab.code} label="Copy Code" />
            </div>

            <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{activeZoomLab.code}</code>
            </pre>
          </section>
        </div>
      )}
    </div>
  );
}
