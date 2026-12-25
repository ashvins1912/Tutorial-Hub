import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowRight,
  Clock,
  CornerDownLeft,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { CustomPattern28Problem } from '../../data/dsa28Patterns';
import type {
  GlobalSearchCategory,
  GlobalSearchDocument,
  GlobalSearchResult,
  HybridGlobalSearchIndex,
  MatchReasonLabel,
  SearchMatchMode,
} from '../../utils/globalSearchEngine';
import type { GenericIntelligenceEngine } from '../../core/intelligence-engine';
import type { GlobalSearchAction } from '../../utils/globalSearchEngine';

interface GlobalFixedSearchProps {
  inlineLauncher?: boolean;
  customProblems: CustomPattern28Problem[];
  onNavigate: (doc: GlobalSearchDocument) => void;
}

const MATCH_MODES: Array<{ id: SearchMatchMode; label: string; hint: string }> = [
  { id: 'engine', label: 'Multi-Pass KAG', hint: 'NLP + CAG cache + BM25/N-Gram + Knowledge Graph PageRank + KAG' },
  { id: 'hybrid', label: 'Smart Hybrid', hint: 'Blends exact, word, n-gram typo, and semantic context' },
  { id: 'context', label: 'Context', hint: 'Finds related concepts by intent and domain meaning' },
  { id: 'ngram', label: 'N-Gram Fuzzy', hint: 'Matches typos and partial spellings via 2/3-grams' },
  { id: 'word', label: 'Exact Word', hint: 'Strict word and phrase matching' },
];

const CATEGORY_FILTERS: Array<{ id: GlobalSearchCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'studios', label: 'Studios' },
  { id: 'dsa', label: 'DSA & Algos' },
  { id: 'system-design', label: 'System Design' },
  { id: 'ai', label: 'AI & Spring AI' },
  { id: 'cloud-devops', label: 'Cloud & DevOps' },
  { id: 'os-db', label: 'OS & Databases' },
  { id: 'network-web', label: 'Networking & Web' },
  { id: 'ood-lang', label: 'OOD & Languages' },
  { id: 'desi', label: 'Desi Analogies' },
];

const STARTER_QUERIES: Array<{ query: string; note: string }> = [
  { query: 'kubernets', note: 'Typo N-Gram' },
  { query: 'double payment', note: 'Context' },
  { query: 'Spring AI MCP', note: 'Exact + Word' },
  { query: 'WireGuard VPN', note: 'Networking' },
  { query: 'BookMyShow', note: 'System Design' },
  { query: 'Sliding Window', note: 'DSA Pattern' },
  { query: 'B+ Tree', note: 'DB Internals' },
  { query: 'Deadlock', note: 'OS & DB' },
];

const RECENT_STORAGE_KEY = 'patternforge_global_search_recent_v1';

function loadRecentQueries(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

function saveRecentQuery(query: string): string[] {
  const cleaned = query.trim();
  if (cleaned.length < 2) return loadRecentQueries();
  const existing = loadRecentQueries().filter((q) => q.toLowerCase() !== cleaned.toLowerCase());
  const next = [cleaned, ...existing].slice(0, 6);
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

function highlightText(text: string, terms: string[]): ReactNode {
  const cleanTerms = terms
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .sort((a, b) => b.length - a.length);

  if (cleanTerms.length === 0) return text;

  const escaped = cleanTerms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) => {
    const isMatch = cleanTerms.some((t) => t.toLowerCase() === part.toLowerCase());
    if (!isMatch) return <span key={idx}>{part}</span>;
    return (
      <mark
        key={idx}
        className="rounded-xs bg-sky-100 px-0.5 text-sky-950 dark:bg-sky-900/70 dark:text-sky-100"
      >
        {part}
      </mark>
    );
  });
}

export function GlobalFixedSearch({ customProblems, onNavigate, inlineLauncher }: GlobalFixedSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [matchMode, setMatchMode] = useState<SearchMatchMode>('engine');
  const [category, setCategory] = useState<GlobalSearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentQueries, setRecentQueries] = useState<string[]>(() =>
    typeof window !== 'undefined' ? loadRecentQueries() : []
  );
  const [searchIndex, setSearchIndex] = useState<HybridGlobalSearchIndex | null>(null);
  const [intelligenceEngine, setIntelligenceEngine] =
    useState<GenericIntelligenceEngine<GlobalSearchAction> | null>(null);
  const [isLoadingIndex, setIsLoadingIndex] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultsContainerRef = useRef<HTMLDivElement | null>(null);

  // Lazily build both the unified search index and the zero-LLM multi-pass intelligence engine on first open
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setIsLoadingIndex(true);
    void Promise.all([
      import('../../data/globalSearchCatalog'),
      import('../../core/intelligence-engine/appCorpusAdapter'),
    ])
      .then(([catalogMod, engineMod]) => {
        if (cancelled) return;
        const idx = catalogMod.getGlobalSearchIndex(customProblems);
        setSearchIndex(idx);
        const eng =
          customProblems.length === 0
            ? engineMod.getAppIntelligenceEngine()
            : engineMod.buildAppIntelligenceEngine({ customProblems });
        setIntelligenceEngine(eng);
        setIsLoadingIndex(false);
      })
      .catch(() => {
        if (!cancelled) setIsLoadingIndex(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, customProblems]);

  // Global keyboard shortcut: Cmd/Ctrl + K or "/" outside editable fields
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      if (event.key === '/' && !open) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        const isEditable =
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          Boolean(target?.isContentEditable);
        if (!isEditable) {
          event.preventDefault();
          setOpen(true);
        }
      }
    };

    const handleExternalOpen = () => setOpen(true);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('patternforge:open-global-search', handleExternalOpen);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('patternforge:open-global-search', handleExternalOpen);
    };
  }, [open]);

  // Auto-focus input when opened
  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  const results: GlobalSearchResult[] = useMemo(() => {
    if (matchMode === 'engine' && intelligenceEngine) {
      const out = intelligenceEngine.query(query, {
        domain: category,
        limit: 36,
      });
      const reasonMap: Record<string, MatchReasonLabel> = {
        Exact: 'Exact',
        Lexical: 'Word',
        'N-Gram': 'N-Gram',
        Graph: 'Graph',
        KAG: 'KAG',
        CAG: 'Context',
        'Multi-Pass': 'Multi-Pass',
      };
      return out.results
        .filter((r) => Boolean(r.node.action))
        .map((r) => ({
          doc: {
            id: r.node.id,
            title: r.node.title,
            subtitle: r.node.subtitle,
            summary: r.node.summary,
            studioLabel: r.node.sourceLabel,
            category: (r.node.domain as Exclude<GlobalSearchCategory, 'all'>) || 'studios',
            keywords: r.node.tags,
            action: r.node.action!,
          },
          score: r.breakdown.finalScore,
          confidencePct: r.breakdown.confidencePct,
          primaryReason: reasonMap[r.breakdown.primarySignal] ?? 'Multi-Pass',
          matchedTerms: r.breakdown.matchedTerms,
          ngramOverlapPct: Math.round(r.breakdown.ngramFuzzyScore),
          contextMatches: r.breakdown.explanationPath.slice(0, 1),
          agreementCount: r.breakdown.agreementCount,
          agreementTotal: r.breakdown.agreementTotal,
          hopDistance: r.breakdown.hopDistance,
          cacheStatus: out.cag.status,
        }));
    }
    if (!searchIndex) return [];
    return searchIndex.search(query, {
      mode: matchMode,
      category,
      limit: 36,
    });
  }, [searchIndex, intelligenceEngine, query, matchMode, category]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, matchMode, category]);

  const handleSelectResult = useCallback(
    (result: GlobalSearchResult) => {
      if (query.trim().length >= 2) {
        setRecentQueries(saveRecentQuery(query));
      }
      setOpen(false);
      onNavigate(result.doc);
    },
    [onNavigate, query]
  );

  // Keyboard navigation inside the open modal
  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((prev) =>
        results.length === 0 ? 0 : (prev - 1 + results.length) % results.length
      );
      return;
    }
    if (event.key === 'Enter' && results[selectedIndex]) {
      event.preventDefault();
      handleSelectResult(results[selectedIndex]);
    }
  };

  // Scroll highlighted result into view on keyboard navigation
  useEffect(() => {
    if (!open || !resultsContainerRef.current) return;
    const activeEl = resultsContainerRef.current.querySelector<HTMLElement>(
      `[data-search-index="${selectedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [open, selectedIndex]);

  const activeModeMeta = MATCH_MODES.find((m) => m.id === matchMode) ?? MATCH_MODES[0];

  return (
    <>
      {/* Leave the lesson controls unobstructed in guided study. */}
      <div className={inlineLauncher
        ? 'mx-auto flex w-full max-w-[1920px] justify-end px-3 pt-3 sm:px-6'
        : 'hidden fixed bottom-5 right-5 z-40 lg:block'}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open global search across all studios, topics, and algorithms"
          className="group flex h-11 items-center gap-2.5 rounded-xl border border-slate-300 bg-white/95 px-3.5 text-left text-slate-800 shadow-lg backdrop-blur-sm transition-colors hover:border-sky-500 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100 dark:hover:border-sky-400"
        >
          <Search
            className="h-4 w-4 shrink-0 text-sky-600 transition-transform group-hover:scale-105 dark:text-sky-400"
            aria-hidden="true"
          />
          <span className="whitespace-nowrap text-xs font-semibold sm:text-sm">
            Global Search
          </span>
          <span
            aria-hidden="true"
            className="hidden text-xs text-slate-400 md:inline dark:text-slate-500"
          >
            ·
          </span>
          <span className="hidden whitespace-nowrap font-mono text-[11px] font-medium text-slate-500 md:inline dark:text-slate-400">
            Ctrl K / /
          </span>
        </button>
      </div>

      {/* Fixed Centered Global Search Command Overlay */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global Search"
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 px-3 pt-[6vh] backdrop-blur-xs sm:px-6 sm:pt-[8vh]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <Search className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search any topic, algorithm, typo, or concept (e.g. kubernets, double payment, B+ tree, Spring AI)..."
                aria-label="Search across all content"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="shrink-0 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Esc
              </button>
            </div>

            {/* Matching Strategy Switcher & Scope Filters */}
            <div className="space-y-2.5 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800/80">
                  {MATCH_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMatchMode(m.id)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        matchMode === m.id
                          ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-sky-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{activeModeMeta.hint}</span>
                </div>
              </div>

              {/* Category Filter Strip */}
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      category === cat.id
                        ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Starter & Recent Queries (when query is empty) */}
            {!query.trim() && (
              <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                {recentQueries.length > 0 && (
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Recent:
                    </span>
                    {recentQueries.map((rq) => (
                      <button
                        key={rq}
                        type="button"
                        onClick={() => setQuery(rq)}
                        className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-400"
                      >
                        {rq}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Try searching:
                  </span>
                  {STARTER_QUERIES.map((item) => (
                    <button
                      key={item.query}
                      type="button"
                      onClick={() => setQuery(item.query)}
                      className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-sky-500 hover:bg-sky-50 hover:text-sky-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-sky-400 dark:hover:bg-sky-950/50"
                    >
                      {item.query}
                      <span className="ml-1.5 text-slate-400 dark:text-slate-500">
                        · {item.note}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Results List */}
            <div
              ref={resultsContainerRef}
              className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80"
            >
              {isLoadingIndex && !searchIndex ? (
                <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  Building global search index across all studios and topics...
                </div>
              ) : results.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    No matches found for &ldquo;{query}&rdquo; in {activeModeMeta.label} mode
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Switch to Smart Hybrid or N-Gram Fuzzy to tolerate spelling mistakes, or reset the domain filter to All.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    {matchMode !== 'hybrid' && (
                      <button
                        type="button"
                        onClick={() => setMatchMode('hybrid')}
                        className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
                      >
                        Switch to Smart Hybrid
                      </button>
                    )}
                    {category !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setCategory('all')}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Search All Domains
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                results.map((item, index) => {
                  const isSelected = index === selectedIndex;
                  const termsToHighlight = query.trim()
                    ? [query.trim(), ...item.matchedTerms]
                    : [];

                  return (
                    <button
                      key={item.doc.id}
                      type="button"
                      data-search-index={index}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => handleSelectResult(item)}
                      className={`flex w-full items-start justify-between gap-4 px-4 py-3 text-left transition-colors ${
                        isSelected
                          ? 'bg-sky-50/90 dark:bg-sky-950/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {highlightText(item.doc.title, termsToHighlight)}
                          </span>
                          {item.doc.subtitle && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {item.doc.subtitle}
                            </span>
                          )}
                        </div>

                        <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {highlightText(item.doc.summary, termsToHighlight)}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-sky-700 dark:text-sky-400">
                            {item.doc.studioLabel}
                          </span>
                          {query.trim() && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {item.primaryReason} match ({item.confidencePct}%)
                              </span>
                            </>
                          )}
                          {query.trim() && item.agreementCount !== undefined && item.agreementTotal !== undefined && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums" title="Number of active retrieval signals agreeing on this result">
                                {item.agreementCount} of {item.agreementTotal} matching passes · hop {item.hopDistance ?? 0}
                              </span>
                            </>
                          )}
                          {query.trim() && (item.cacheStatus === 'EXACT_HIT' || item.cacheStatus === 'NEAR_HIT') && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-emerald-700 dark:text-emerald-400">
                                CAG {item.cacheStatus === 'EXACT_HIT' ? 'hit' : 'near'}
                              </span>
                            </>
                          )}
                          {query.trim() && item.ngramOverlapPct >= 28 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                N-Gram {item.ngramOverlapPct}%
                              </span>
                            </>
                          )}
                          {item.contextMatches.length > 0 && query.trim() && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate max-w-[320px]">
                                {item.agreementTotal !== undefined ? item.contextMatches[0] : `Context: ${item.contextMatches[0]}`}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center self-center pt-0.5 text-slate-400 dark:text-slate-500">
                        {isSelected ? (
                          <CornerDownLeft className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                        ) : (
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Clean Footer Guidance */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
                <span>
                  {searchIndex ? `${searchIndex.size.toLocaleString()} indexed items` : 'Loading index'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{results.length} shown</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span>↑↓ navigate</span>
                <span>↵ open</span>
                <span>Esc close</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
