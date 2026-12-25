import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Database,
  GitFork,
  Layers,
  Network,
  Plus,
  RotateCcw,
  Search,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  buildAppIntelligenceEngine,
  DEFAULT_PASS_CONFIG,
  formatRelation,
  getDsaCorpusCoverageAudit,
  type GenericIntelligenceEngine,
  type IntelligenceQueryResult,
  type PassId,
  type PassToggleConfig,
} from '../../../core/intelligence-engine';
import type { CustomConceptInput } from '../../../core/intelligent-engine/intelligent-engine.types';
import type { GlobalSearchAction } from '../../../utils/globalSearchEngine';
import { KnowledgeGraphSvg } from './KnowledgeGraphSvg';

interface MultiPassIntelligencePanelProps {
  customConcepts: CustomConceptInput[];
  masterySnapshot: Record<string, number>;
  onOpenAction?: (action: GlobalSearchAction, title: string, nodeId: string) => void;
}

const STARTER_QUERIES: Array<{ q: string; note: string }> = [
  { q: 'double payment idempotent', note: 'System + Game' },
  { q: 'kubernets pod crash', note: 'Typo N-Gram' },
  { q: 'sliding window subarray', note: 'DSA + Practice' },
  { q: 'B+ tree slow query index', note: 'DB + SQL' },
  { q: 'consistent hashing ring', note: 'Blueprint' },
];

const PASS_TOGGLE_META: Array<{ id: PassId; short: string; label: string }> = [
  { id: 'nlp', short: 'P1', label: 'NLP' },
  { id: 'cag', short: 'P2', label: 'CAG Cache' },
  { id: 'lexicalNgram', short: 'P3', label: 'BM25 + N-Gram' },
  { id: 'knowledgeGraph', short: 'P4', label: 'KG PageRank' },
  { id: 'kag', short: 'P5', label: 'KAG Ground' },
  { id: 'reliabilityFusion', short: 'P6', label: 'RRF + MMR' },
];

export function MultiPassIntelligencePanel({
  customConcepts,
  masterySnapshot,
  onOpenAction,
}: MultiPassIntelligencePanelProps) {
  const overlaySignature = useMemo(
    () =>
      JSON.stringify({
        customConcepts: customConcepts.map((c) => `${c.id}:${c.title}:${c.invariantRule}`),
        masterySnapshot,
      }),
    [customConcepts, masterySnapshot]
  );
  const lastOverlaySigRef = useRef<string>(overlaySignature);

  const [engine, setEngine] = useState<GenericIntelligenceEngine<GlobalSearchAction>>(() =>
    buildAppIntelligenceEngine({ customConcepts, masterySnapshot })
  );
  const [engineRevision, setEngineRevision] = useState(0);

  // Re-sync engine only when overlay content actually changes after initial mount
  useEffect(() => {
    if (lastOverlaySigRef.current === overlaySignature) return;
    lastOverlaySigRef.current = overlaySignature;
    const rebuilt = buildAppIntelligenceEngine({ customConcepts, masterySnapshot });
    setEngine(rebuilt);
    setEngineRevision((r) => r + 1);
  }, [overlaySignature, customConcepts, masterySnapshot]);

  const [queryInput, setQueryInput] = useState('double payment idempotent');
  const [activeQuery, setActiveQuery] = useState('double payment idempotent');
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [seedNodeId, setSeedNodeId] = useState<string | null>(null);
  const [passConfig, setPassConfig] = useState<PassToggleConfig>({ ...DEFAULT_PASS_CONFIG });
  const [runCounter, setRunCounter] = useState(0);
  const [sideTab, setSideTab] = useState<'graph' | 'cache' | 'ingest'>('graph');
  const [expandedResultId, setExpandedResultId] = useState<string | null>(null);

  // Generic custom ingestion state
  const [ingestTitle, setIngestTitle] = useState('');
  const [ingestDomain, setIngestDomain] = useState('custom-domain');
  const [ingestText, setIngestText] = useState('');
  const [ingestTags, setIngestTags] = useState('');
  const [ingestMessage, setIngestMessage] = useState<string | null>(null);
  const [ingestError, setIngestError] = useState<string | null>(null);

  const runResult: IntelligenceQueryResult<GlobalSearchAction> = useMemo(() => {
    void engineRevision;
    void runCounter;
    return engine.query(activeQuery, {
      domain: selectedDomain,
      limit: 12,
      passes: passConfig,
      seedNodeIds: seedNodeId ? [seedNodeId] : undefined,
    });
  }, [engine, engineRevision, runCounter, activeQuery, selectedDomain, passConfig, seedNodeId]);

  const telemetry = useMemo(() => {
    void engineRevision;
    void runCounter;
    return engine.getTelemetry();
  }, [engine, engineRevision, runCounter]);

  const coverageAudit = useMemo(() => {
    void engineRevision;
    return getDsaCorpusCoverageAudit(engine);
  }, [engine, engineRevision]);

  const cacheEntries = useMemo(() => {
    void engineRevision;
    void runCounter;
    return engine.inspectCache(12);
  }, [engine, engineRevision, runCounter]);

  const feedbackEntries = useMemo(() => {
    void engineRevision;
    void runCounter;
    return engine.listFeedback();
  }, [engine, engineRevision, runCounter]);

  const handleRunQuery = useCallback((nextQuery?: string) => {
    const q = typeof nextQuery === 'string' ? nextQuery : queryInput;
    setQueryInput(q);
    setActiveQuery(q);
    setSeedNodeId(null);
    setRunCounter((c) => c + 1);
  }, [queryInput]);

  const handleTogglePass = (id: PassId) => {
    setPassConfig((prev) => ({ ...prev, [id]: !prev[id] }));
    setRunCounter((c) => c + 1);
  };

  const handleBoostNode = (nodeId: string) => {
    engine.recordFeedback(nodeId, 8);
    setRunCounter((c) => c + 1);
  };

  const handleFocusGraphNode = (nodeId: string) => {
    setSeedNodeId(nodeId);
    const node = engine.getNode(nodeId);
    if (node && !activeQuery.trim()) {
      setExpandedResultId(nodeId);
    }
    setRunCounter((c) => c + 1);
  };

  const handleIngestCustom = () => {
    setIngestError(null);
    setIngestMessage(null);
    const trimmedTitle = ingestTitle.trim();
    const trimmedText = ingestText.trim();
    if (!trimmedTitle || !trimmedText) {
      setIngestError('Enter both a title and description text before ingesting into the graph.');
      return;
    }

    try {
      const tags = ingestTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const created = engine.ingestPlainText({
        title: trimmedTitle,
        text: trimmedText,
        domain: ingestDomain.trim() || 'custom-domain',
        tags,
      });
      setIngestMessage(
        `Added "${created.title}" with ${created.tags.length} auto-extracted NLP keywords and rebuilt weighted graph edges.`
      );
      setIngestTitle('');
      setIngestText('');
      setIngestTags('');
      setSelectedDomain('all');
      setQueryInput(created.title);
      setActiveQuery(created.title);
      setSeedNodeId(created.id);
      setSideTab('graph');
      setEngineRevision((r) => r + 1);
    } catch (err) {
      setIngestError(err instanceof Error ? err.message : 'Unable to ingest custom knowledge item.');
    }
  };

  const handleClearCustom = () => {
    const removed = engine.removeCustomNodes();
    if (removed > 0) {
      setSeedNodeId(null);
      setIngestMessage(`Removed ${removed} custom ingested node${removed > 1 ? 's' : ''} and restored the base graph.`);
      setEngineRevision((r) => r + 1);
    }
  };

  const handleResetAll = () => {
    setPassConfig({ ...DEFAULT_PASS_CONFIG });
    setSelectedDomain('all');
    setSeedNodeId(null);
    engine.clearFeedback();
    setRunCounter((c) => c + 1);
  };

  return (
    <div className="space-y-4">
      {/* Unified Engine Summary & Metrics Row (unboxed tabular metadata) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Multi-Pass Algorithmic Intelligence Engine
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              Combines NLP transforms, CAG context cache, BM25/TF-IDF + N-Gram fuzzy search, Knowledge Graph PageRank/PPR, KAG grounding, and RRF reliability fusion — zero LLM or external model.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
            <span className="whitespace-nowrap">{telemetry.nodeCount.toLocaleString()} nodes</span>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline dark:text-slate-700">·</span>
            <span className="whitespace-nowrap">{telemetry.edgeCount.toLocaleString()} edges</span>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline dark:text-slate-700">·</span>
            <span className="whitespace-nowrap">{telemetry.clusterCount} clusters</span>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline dark:text-slate-700">·</span>
            <span className="whitespace-nowrap">
              {telemetry.cacheHits + telemetry.cacheNearHits === 0
                ? 'Cache: Cold (0 hits)'
                : `Cache ${telemetry.cacheHitRatePct}%`}
            </span>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline dark:text-slate-700">·</span>
            <span className="whitespace-nowrap">{runResult.totalDurationMs.toFixed(1)} ms</span>
          </div>
        </div>

        {/* Live DSA, Algorithm & Code Coverage Verification Strip */}
        <div
          aria-label="DSA, algorithm, and code intelligence coverage"
          className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800"
        >
          {coverageAudit.layers.map((layer) => (
            <div
              key={layer.key}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-2.5 py-1.5 text-[11px] min-w-0"
            >
              <div className="flex items-center justify-between gap-1 font-mono">
                <span className="truncate font-semibold text-slate-700 dark:text-slate-300">
                  {layer.label.replace('DSA ', '').replace(' Catalog', '').replace(' Roadmap', '').replace(' Missions', '')}
                </span>
                <span
                  className={
                    layer.coveragePct === 100
                      ? 'font-bold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0'
                      : 'font-bold text-amber-700 dark:text-amber-400 tabular-nums shrink-0'
                  }
                >
                  {layer.coveragePct}%
                </span>
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                {layer.linkedCount}/{layer.indexedCount} linked
              </div>
            </div>
          ))}
        </div>

        {/* Query Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRunQuery();
          }}
          className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <div className="relative min-w-0 flex-1">
            <label htmlFor="multi-pass-query" className="sr-only">
              Query the multi-pass intelligence engine
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="multi-pass-query"
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Ask any concept, typo, problem, or custom domain phrase..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <label htmlFor="multi-pass-domain" className="sr-only">
            Filter by domain
          </label>
          <select
            id="multi-pass-domain"
            value={selectedDomain}
            onChange={(e) => {
              setSelectedDomain(e.target.value);
              setRunCounter((c) => c + 1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All domains ({telemetry.nodeCount})</option>
            {telemetry.domains.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name} ({d.count})
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            Run Pipeline
          </button>
        </form>

        {/* Starter queries */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Try:</span>
          {STARTER_QUERIES.map((item) => (
            <button
              key={item.q}
              type="button"
              onClick={() => handleRunQuery(item.q)}
              className={`whitespace-nowrap shrink-0 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                activeQuery === item.q
                  ? 'border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
              }`}
            >
              {item.q}
              <span className="ml-1 text-slate-400 dark:text-slate-500">· {item.note}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive 6-Pass Execution Pipeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Algorithm Pass Pipeline ({runResult.activePassCount}/6 active)
            </h3>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any pass to toggle it on or off and compare output reliability
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPassConfig((prev) => ({ ...prev, enableMmrDiversity: !prev.enableMmrDiversity }));
                setRunCounter((c) => c + 1);
              }}
              className={`whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                passConfig.enableMmrDiversity
                  ? 'border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-200'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
              }`}
            >
              MMR Diversity: {passConfig.enableMmrDiversity ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {runResult.traces.map((trace) => {
            const meta = PASS_TOGGLE_META.find((m) => m.id === trace.id);
            const statusText =
              trace.status === 'hit'
                ? 'L1 Exact Hit'
                : trace.status === 'near_hit'
                  ? 'L2 Near Hit'
                  : trace.status === 'bypassed'
                    ? 'Disabled'
                    : trace.status === 'skipped'
                      ? 'Idle'
                      : 'Active';
            return (
              <button
                key={trace.id}
                type="button"
                onClick={() => handleTogglePass(trace.id)}
                aria-pressed={trace.enabled}
                className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition-colors ${
                  trace.enabled
                    ? trace.status === 'hit' || trace.status === 'near_hit'
                      ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/40'
                      : 'border-slate-200 bg-slate-50/80 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-950/80'
                    : 'border-dashed border-slate-300 bg-white opacity-65 hover:opacity-100 dark:border-slate-700 dark:bg-slate-900'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1 text-[11px] font-semibold">
                  <span className="truncate text-slate-900 dark:text-slate-100">
                    {meta?.short ?? `P${trace.order}`}. {meta?.label ?? trace.title}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] font-normal tabular-nums text-slate-500 dark:text-slate-400">
                    {trace.durationMs.toFixed(1)}ms
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-slate-600 dark:text-slate-400">
                  {trace.outputSummary}
                </p>
                <div className="mt-2 flex items-center justify-between gap-1 font-mono text-[10px] tabular-nums">
                  <span
                    className={
                      trace.status === 'hit' || trace.status === 'near_hit'
                        ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                        : trace.enabled
                          ? 'text-sky-700 dark:text-sky-400'
                          : 'text-slate-500'
                    }
                  >
                    {statusText}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{trace.metricLabel}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Split: Results & KAG Brief (Left) | Graph / Cache / Ingest (Right) */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Left 7 Cols: Grounded Brief + Ranked Multi-Pass Results */}
        <div className="space-y-4 lg:col-span-7">
          {/* Zero-LLM KAG Synthesis Brief */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="text-sky-700 dark:text-sky-400">Zero-LLM KAG Brief</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {runResult.synthesis.reliabilityLabel} reliability ({runResult.synthesis.overallConfidencePct}%)
                  </span>
                  {seedNodeId && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => handleRunQuery(activeQuery)}
                        className="text-sky-600 hover:underline dark:text-sky-400"
                      >
                        Clear graph focus
                      </button>
                    </>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {runResult.synthesis.headline}
                </h3>
              </div>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {runResult.synthesis.anchorSummary}
            </p>

            {runResult.synthesis.coverageNotes.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                {runResult.synthesis.coverageNotes.map((note, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                    )}
                    <span>{note}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Structured Multi-Hop Linked Groups */}
            {(runResult.synthesis.prerequisites.length > 0 ||
              runResult.synthesis.deepDives.length > 0 ||
              runResult.synthesis.practiceLinks.length > 0) && (
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-3 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    Prerequisites
                  </div>
                  {runResult.synthesis.prerequisites.length === 0 ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Foundational node — no prior concept required
                    </p>
                  ) : (
                    runResult.synthesis.prerequisites.slice(0, 3).map((link) => (
                      <button
                        key={link.nodeId}
                        type="button"
                        onClick={() => handleFocusGraphNode(link.nodeId)}
                        className="block w-full truncate text-left text-[11px] text-slate-700 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400"
                      >
                        {link.title}
                      </button>
                    ))
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    Deep Dives
                  </div>
                  {runResult.synthesis.deepDives.length === 0 ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      No direct deep-dive edge yet
                    </p>
                  ) : (
                    runResult.synthesis.deepDives.slice(0, 3).map((link) => (
                      <button
                        key={link.nodeId}
                        type="button"
                        onClick={() => handleFocusGraphNode(link.nodeId)}
                        className="block w-full truncate text-left text-[11px] text-slate-700 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-400"
                      >
                        {link.title}
                      </button>
                    ))
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Practice Games
                  </div>
                  {runResult.synthesis.practiceLinks.length === 0 ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Open Games Arcade for general drills
                    </p>
                  ) : (
                    runResult.synthesis.practiceLinks.slice(0, 3).map((link) => (
                      <button
                        key={link.nodeId}
                        type="button"
                        onClick={() => {
                          const n = engine.getNode(link.nodeId);
                          if (n?.action && onOpenAction) {
                            onOpenAction(n.action, n.title, n.id);
                          } else {
                            handleFocusGraphNode(link.nodeId);
                          }
                        }}
                        className="block w-full truncate text-left text-[11px] text-slate-700 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
                      >
                        {link.title}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {runResult.synthesis.reasoningPaths.length > 0 && (
              <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                <div className="mb-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Graph Reasoning Paths
                </div>
                <div className="space-y-0.5 font-mono text-[10.5px] text-slate-600 dark:text-slate-400">
                  {runResult.synthesis.reasoningPaths.slice(0, 3).map((p, idx) => (
                    <div key={idx} className="truncate">
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Ranked Results Table / List */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Ranked Output ({runResult.results.length} of {runResult.candidateCount} candidates)
              </h3>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                Sorted by fused multi-pass score
              </span>
            </div>

            {runResult.results.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No matching nodes found
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Enable NLP Expansion or switch domain filter to All domains, or ingest new custom text on the right.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {runResult.results.map((item) => {
                  const b = item.breakdown;
                  const expanded = expandedResultId === item.node.id;
                  const hasFeedback = b.feedbackBoost !== 0;
                  return (
                    <div key={item.node.id} className="px-4 py-3 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                              #{item.rank}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleFocusGraphNode(item.node.id)}
                              className="text-left text-sm font-semibold text-slate-900 hover:text-sky-600 dark:text-slate-100 dark:hover:text-sky-400"
                            >
                              {item.node.title}
                            </button>
                            {item.node.isCustom && (
                              <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                                · Custom
                              </span>
                            )}
                          </div>

                          <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {item.node.summary}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                            <span className="font-sans font-medium text-sky-700 dark:text-sky-400">
                              {item.node.sourceLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{b.primarySignal}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                b.reliabilityLabel === 'High'
                                  ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                                  : b.reliabilityLabel === 'Medium'
                                    ? 'text-amber-700 dark:text-amber-400'
                                    : ''
                              }
                            >
                              <span title="Active retrieval passes that matched this node">
                                {b.confidencePct}% ({b.agreementCount} of {b.agreementTotal} matching passes)
                              </span>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>hop {b.hopDistance}</span>
                            {hasFeedback && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-sky-700 dark:text-sky-400">
                                  boost +{b.feedbackBoost}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleBoostNode(item.node.id)}
                            title="Boost this node weight for future passes"
                            aria-label={`Boost weight for ${item.node.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-400"
                          >
                            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedResultId(expanded ? null : item.node.id)}
                            aria-expanded={expanded}
                            className="whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:text-slate-300"
                          >
                            {expanded ? 'Hide Scores' : 'Scores'}
                          </button>
                          {item.node.action && onOpenAction && (
                            <button
                              type="button"
                              onClick={() => onOpenAction(item.node.action!, item.node.title, item.node.id)}
                              aria-label={`Open ${item.node.title}`}
                              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 text-[11px] font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                            >
                              Open
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {expanded && (
                        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3 sm:grid-cols-4 dark:border-slate-800">
                          {[
                            { label: 'Exact / Phrase', val: b.exactScore },
                            { label: 'BM25 Lexical', val: b.bm25Score },
                            { label: 'TF-IDF Cosine', val: b.tfidfScore },
                            { label: 'N-Gram Fuzzy', val: b.ngramFuzzyScore },
                            { label: 'Graph PPR', val: b.graphPprScore },
                            { label: 'Global PageRank', val: b.globalAuthorityScore },
                            { label: 'KAG Support', val: b.kagSupportScore },
                            { label: 'RRF Fusion', val: b.rrfScore },
                          ].map((metric) => (
                            <div key={metric.label} className="space-y-1">
                              <div className="flex items-center justify-between font-mono text-[10.5px] tabular-nums">
                                <span className="text-slate-500 dark:text-slate-400">{metric.label}</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                  {metric.val.toFixed(1)}
                                </span>
                              </div>
                              <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div
                                  className="h-full bg-sky-600 dark:bg-sky-400"
                                  style={{ width: `${Math.min(100, Math.max(0, metric.val))}%` }}
                                />
                              </div>
                            </div>
                          ))}
                          {item.neighbors.length > 0 && (
                            <div className="col-span-full pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">Connected neighbors: </span>
                              {item.neighbors
                                .slice(0, 4)
                                .map((n) => `${n.title} (${formatRelation(n.relation)})`)
                                .join(' · ')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right 5 Cols: Interactive Graph | CAG Cache & Feedback | Generic Custom Ingestion */}
        <aside className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="mb-3 flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setSideTab('graph')}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sideTab === 'graph'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              Graph ({runResult.subgraph.nodes.length})
            </button>
            <button
              type="button"
              onClick={() => setSideTab('cache')}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sideTab === 'cache'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              CAG ({telemetry.cacheEntries})
            </button>
            <button
              type="button"
              onClick={() => setSideTab('ingest')}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                sideTab === 'ingest'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Ingest Data
            </button>
          </div>

          {sideTab === 'graph' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span>Click any node to re-center the Personalized PageRank walk.</span>
                <span className="shrink-0 font-mono text-[11px] tabular-nums">
                  {runResult.subgraph.edges.length} edges
                </span>
              </div>
              <KnowledgeGraphSvg subgraph={runResult.subgraph} onSelectNode={handleFocusGraphNode} />

              <div className="space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <GitFork className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                  Graph Edge Breakdown
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-400">
                  {Object.entries(telemetry.edgesByRelation)
                    .sort((a, b) => b[1] - a[1])
                    .map(([rel, count]) => (
                      <div key={rel} className="flex items-center justify-between">
                        <span className="truncate">{formatRelation(rel as never)}</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {count.toLocaleString()}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {sideTab === 'cache' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-400">
                <span>
                  L1 Hits: {telemetry.cacheHits} · L2 Near: {telemetry.cacheNearHits} · Miss: {telemetry.cacheMisses}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    engine.clearCache();
                    setRunCounter((c) => c + 1);
                  }}
                  className="inline-flex items-center gap-1 font-sans text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  Clear
                </button>
              </div>

              {cacheEntries.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No CAG entries cached yet. Run a query to warm the deterministic cache.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {cacheEntries.map((entry) => (
                    <button
                      key={entry.canonicalKey}
                      type="button"
                      onClick={() => handleRunQuery(entry.originalQuery)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {entry.originalQuery}
                        </div>
                        <div className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {entry.topNodeIds.length} anchors · scope={entry.domain}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10.5px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {entry.hitCount} hits
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Layers className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    Feedback Weight Adjustments ({feedbackEntries.length})
                  </span>
                  {feedbackEntries.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        engine.clearFeedback();
                        setRunCounter((c) => c + 1);
                      }}
                      className="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {feedbackEntries.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Click the thumbs-up button on any ranked result to deterministically boost its node weight on future runs.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {feedbackEntries.map((fb) => (
                      <div key={fb.nodeId} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-slate-700 dark:text-slate-300">{fb.title}</span>
                        <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                          +{fb.delta}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {sideTab === 'ingest' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Prove the engine is domain-generic: add any custom text (medicine, finance, coffee, logistics, or notes). NLP automatically extracts keywords and wires weighted graph edges.
              </p>
              <div className="space-y-2.5">
                <div>
                  <label htmlFor="ingest-title" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Node Title
                  </label>
                  <input
                    id="ingest-title"
                    type="text"
                    value={ingestTitle}
                    onChange={(e) => setIngestTitle(e.target.value)}
                    placeholder="e.g. Solar Microgrid Battery Balancing"
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ingest-domain" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Domain
                    </label>
                    <input
                      id="ingest-domain"
                      type="text"
                      value={ingestDomain}
                      onChange={(e) => setIngestDomain(e.target.value)}
                      placeholder="energy"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label htmlFor="ingest-tags" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Optional Tags (comma-separated)
                    </label>
                    <input
                      id="ingest-tags"
                      type="text"
                      value={ingestTags}
                      onChange={(e) => setIngestTags(e.target.value)}
                      placeholder="battery, inverter, load"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="ingest-text" className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Knowledge Text
                  </label>
                  <textarea
                    id="ingest-text"
                    rows={4}
                    value={ingestText}
                    onChange={(e) => setIngestText(e.target.value)}
                    placeholder="Describe concepts, rules, relationships, or domain facts..."
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                {ingestError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {ingestError}
                  </p>
                )}
                {ingestMessage && (
                  <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {ingestMessage}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleIngestCustom}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Ingest &amp; Rebuild Graph
                  </button>
                  {telemetry.customNodeCount > 0 && (
                    <button
                      type="button"
                      onClick={handleClearCustom}
                      className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                    >
                      Remove {telemetry.customNodeCount} custom
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
