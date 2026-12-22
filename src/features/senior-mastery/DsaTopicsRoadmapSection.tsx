import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  Search,
} from 'lucide-react';
import {
  GUIDE_LEVEL_META,
  GUIDE_TOPIC_BY_ID,
  SENIOR_MASTERY_GUIDE,
  computeGuideLevelCounts,
  computeRoadmapLayers,
  filterGuideTopics,
  type GuideLevel,
  type GuideTopic,
} from '../../data/seniorMasteryGuide';
import { GuideCodeBlock } from './GuideCodeBlock';

interface DsaTopicsRoadmapSectionProps {
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  masteredTopics: Record<string, boolean>;
  onToggleTopicMastered: (topicId: string) => void;
}

const DIFFICULTY_TEXT: Record<string, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function DsaTopicsRoadmapSection({
  selectedTopicId,
  onSelectTopic,
  masteredTopics,
  onToggleTopicMastered,
}: DsaTopicsRoadmapSectionProps) {
  const topics = SENIOR_MASTERY_GUIDE.topics;
  const edges = SENIOR_MASTERY_GUIDE.roadmapEdges;
  const levelCounts = useMemo(() => computeGuideLevelCounts(topics), [topics]);
  const layers = useMemo(() => computeRoadmapLayers(topics, edges), [topics, edges]);

  const [levelFilter, setLevelFilter] = useState<'All' | GuideLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOptimal, setShowOptimal] = useState(false);

  useEffect(() => {
    setShowOptimal(false);
  }, [selectedTopicId]);

  const filteredTopics = useMemo(
    () => filterGuideTopics(topics, levelFilter, searchQuery),
    [topics, levelFilter, searchQuery]
  );

  const activeTopic: GuideTopic =
    GUIDE_TOPIC_BY_ID.get(selectedTopicId) ?? filteredTopics[0] ?? topics[0];

  const activeIndex = topics.findIndex((t) => t.id === activeTopic.id);
  const prevTopic = activeIndex > 0 ? topics[activeIndex - 1] : null;
  const nextTopic = activeIndex >= 0 && activeIndex < topics.length - 1 ? topics[activeIndex + 1] : null;
  const isMastered = Boolean(masteredTopics[activeTopic.id]);

  // Compute SVG dependency roadmap coordinates from topological layers
  const roadmapLayout = useMemo(() => {
    const colGap = 192;
    const rowGap = 62;
    const nodeW = 152;
    const nodeH = 44;
    const padX = 20;
    const padY = 20;
    const maxRows = Math.max(1, ...layers.map((l) => l.topicIds.length));
    const width = padX * 2 + Math.max(1, layers.length - 1) * colGap + nodeW;
    const height = padY * 2 + Math.max(1, maxRows - 1) * rowGap + nodeH;

    const coords = new Map<string, { x: number; y: number }>();
    layers.forEach((layer, colIdx) => {
      const colHeight = (layer.topicIds.length - 1) * rowGap + nodeH;
      const offsetY = (height - colHeight) / 2;
      layer.topicIds.forEach((id, rowIdx) => {
        coords.set(id, { x: padX + colIdx * colGap, y: offsetY + rowIdx * rowGap });
      });
    });
    return { width, height, nodeW, nodeH, coords };
  }, [layers]);

  const prereqIds = useMemo(
    () => new Set(edges.filter((e) => e.to === activeTopic.id).map((e) => e.from)),
    [edges, activeTopic.id]
  );
  const unlockIds = useMemo(
    () => new Set(edges.filter((e) => e.from === activeTopic.id).map((e) => e.to)),
    [edges, activeTopic.id]
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* Dependency Roadmap SVG */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Topic Dependency Roadmap ({topics.length} Topics · {edges.length} Prerequisites)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Select any node to jump directly to its patterns, dry run, Java solution, and practice ladder.
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {Object.values(masteredTopics).filter(Boolean).length} / {topics.length} mastered
          </span>
        </div>

        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2">
          <svg
            viewBox={`0 0 ${roadmapLayout.width} ${roadmapLayout.height}`}
            className="min-w-[820px] w-full h-auto block"
            role="img"
            aria-label="DSA topic dependency roadmap graph"
          >
            <defs>
              <marker
                id="sm-edge-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-600" />
              </marker>
              <marker
                id="sm-edge-arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="fill-sky-600 dark:fill-sky-400" />
              </marker>
            </defs>

            {edges.map((edge) => {
              const from = roadmapLayout.coords.get(edge.from);
              const to = roadmapLayout.coords.get(edge.to);
              if (!from || !to) return null;
              const isRelated = edge.from === activeTopic.id || edge.to === activeTopic.id;
              const x1 = from.x + roadmapLayout.nodeW;
              const y1 = from.y + roadmapLayout.nodeH / 2;
              const x2 = to.x - 3;
              const y2 = to.y + roadmapLayout.nodeH / 2;
              const mx = (x1 + x2) / 2;
              return (
                <path
                  key={`${edge.from}-${edge.to}`}
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  fill="none"
                  strokeWidth={isRelated ? 2 : 1.15}
                  className={
                    isRelated
                      ? 'stroke-sky-600 dark:stroke-sky-400'
                      : 'stroke-slate-300 dark:stroke-slate-700'
                  }
                  markerEnd={isRelated ? 'url(#sm-edge-arrow-active)' : 'url(#sm-edge-arrow)'}
                />
              );
            })}

            {topics.map((topic) => {
              const pos = roadmapLayout.coords.get(topic.id);
              if (!pos) return null;
              const isActive = topic.id === activeTopic.id;
              const isDone = Boolean(masteredTopics[topic.id]);
              const isRelated = prereqIds.has(topic.id) || unlockIds.has(topic.id);
              return (
                <g
                  key={topic.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => onSelectTopic(topic.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTopic(topic.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${topic.order}. ${topic.title}${isDone ? ' (Mastered)' : ''}`}
                  className="cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-sky-500 focus-visible:outline-offset-2"
                >
                  <rect
                    width={roadmapLayout.nodeW}
                    height={roadmapLayout.nodeH}
                    rx={8}
                    strokeWidth={isActive ? 2 : 1}
                    className={
                      isActive
                        ? 'fill-sky-600 dark:fill-sky-500 stroke-sky-700 dark:stroke-sky-300'
                        : isDone
                          ? 'fill-emerald-50 dark:fill-emerald-950/60 stroke-emerald-400 dark:stroke-emerald-700'
                          : isRelated
                            ? 'fill-sky-50 dark:fill-sky-950/40 stroke-sky-400 dark:stroke-sky-700'
                            : 'fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700 hover:stroke-sky-500'
                    }
                  />
                  <text
                    x={10}
                    y={18}
                    className={`text-[10px] font-mono ${
                      isActive ? 'fill-sky-100 dark:fill-slate-950' : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {String(topic.order).padStart(2, '0')} · {topic.level}
                    {isDone ? ' ✓' : ''}
                  </text>
                  <text
                    x={10}
                    y={34}
                    className={`text-[11px] font-semibold ${
                      isActive ? 'fill-white dark:fill-slate-950' : 'fill-slate-900 dark:fill-slate-100'
                    }`}
                  >
                    {topic.shortTitle}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Level filter + Search + Topic selector grid */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => {
              const count = lvl === 'All' ? topics.length : levelCounts[lvl];
              const active = levelFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {lvl} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:max-w-sm">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="sm-topic-search" className="sr-only">
              Filter topics by name, pattern, or clue
            </label>
            <input
              id="sm-topic-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by topic, pattern, or clue (e.g. KMP, Trie, BFS)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            />
          </div>
        </div>

        {filteredTopics.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400 py-6 text-center">
            No topics match &ldquo;{searchQuery}&rdquo;. Try clearing the search or choosing All levels.
          </p>
        ) : (
          <div className="space-y-4">
            {GUIDE_LEVEL_META.map((meta) => {
              const items = filteredTopics.filter((t) => t.level === meta.id);
              if (items.length === 0) return null;
              return (
                <div key={meta.id} className="space-y-2">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {meta.label}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {items.map((t) => {
                      const active = t.id === activeTopic.id;
                      const done = Boolean(masteredTopics[t.id]);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onSelectTopic(t.id)}
                          aria-pressed={active}
                          className={`text-left rounded-lg border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                            active
                              ? 'border-sky-600 dark:border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            <span>
                              {String(t.order).padStart(2, '0')} · {t.week}
                            </span>
                            {done && (
                              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                                Done
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                            {t.shortTitle}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                            {t.patterns.length} patterns · {t.practice.length} practice
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Topic Deep Dive */}
      <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">Topic {activeTopic.order} of {topics.length}</span>
              <span aria-hidden="true">·</span>
              <span>{activeTopic.level}</span>
              <span aria-hidden="true">·</span>
              <span>{activeTopic.week}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              {activeTopic.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onToggleTopicMastered(activeTopic.id)}
            aria-pressed={isMastered}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              isMastered
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400'
            }`}
          >
            {isMastered ? (
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Circle className="w-4 h-4" aria-hidden="true" />
            )}
            {isMastered ? 'Mastered' : 'Mark Mastered'}
          </button>
        </div>

        {/* Analogy & Mental Model */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Plain-English Analogy
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeTopic.analogy}
            </p>
          </div>
          <div className="min-w-0">
            <GuideCodeBlock
              code={activeTopic.mentalModel}
              label="Visual Mental Model"
              language="diagram"
            />
          </div>
        </div>

        {/* Problem Indications */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            When to Recognize This Topic (Problem Indications)
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
            {activeTopic.indications.map((ind) => (
              <li key={ind}>{ind}</li>
            ))}
          </ul>
        </div>

        {/* Patterns Table */}
        <div className="space-y-2 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Core Patterns &amp; Complexity ({activeTopic.patterns.length})
          </h3>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Pattern
                  </th>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    When to Use
                  </th>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Time
                  </th>
                  <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Space
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {activeTopic.patterns.map((p) => (
                  <tr key={p.name}>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {p.name}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{p.when}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {p.time}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {p.space}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4-Stage Canonical Walkthrough */}
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Canonical Walkthrough: {activeTopic.problem.name}
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeTopic.problem.statement}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 space-y-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Stage 1: Edge Cases to Check First
            </h4>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
              {activeTopic.problem.edgeCases.map((ec) => (
                <li key={ec}>{ec}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Stage 2: Brute-Force Baseline
              </h4>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Time {activeTopic.problem.bruteForce.time} · Space {activeTopic.problem.bruteForce.space}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {activeTopic.problem.bruteForce.idea}
            </p>
            <GuideCodeBlock
              code={activeTopic.problem.bruteForce.code}
              label="Brute-Force Java"
              language="java"
            />
          </div>

          <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-4 space-y-1">
            <h4 className="text-sm font-semibold text-sky-900 dark:text-sky-200">
              Stage 3: Bottleneck &amp; Pattern Match
            </h4>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {activeTopic.problem.bottleneck}
            </p>
          </div>

          {/* Dry Run Table */}
          <div className="space-y-2 min-w-0">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeTopic.problem.dryRunTitle}
            </h4>
            <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                  <tr>
                    {activeTopic.problem.dryRunColumns.map((col) => (
                      <th
                        key={col}
                        className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                  {activeTopic.problem.dryRunRows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className="py-2 px-3 text-slate-800 dark:text-slate-200 whitespace-nowrap"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stage 4: Optimal Reveal */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Stage 4: Optimal Solution (Active Recall)
                </h4>
                <p className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Time {activeTopic.problem.optimal.time} · Space {activeTopic.problem.optimal.space}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOptimal((v) => !v)}
                aria-expanded={showOptimal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {showOptimal ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    Hide Optimal Java
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    Reveal Optimal Java
                  </>
                )}
              </button>
            </div>
            {showOptimal && (
              <div className="space-y-2">
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {activeTopic.problem.optimal.idea}
                </p>
                <GuideCodeBlock
                  code={activeTopic.problem.optimal.code}
                  label="Optimal Java Solution"
                  language="java"
                />
              </div>
            )}
          </div>
        </div>

        {/* Reusable Java Template */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Reusable Template: {activeTopic.templateTitle}
          </h3>
          <GuideCodeBlock
            code={activeTopic.templateCode}
            label={activeTopic.templateTitle}
            language="java"
          />
        </div>

        {/* Practice Ladder */}
        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Practice Ladder ({activeTopic.practice.length} Problems)
          </h3>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Problem
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Difficulty
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Hint
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {activeTopic.practice.map((item) => (
                  <tr key={item.name}>
                    <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {item.name}
                    </td>
                    <td
                      className={`py-2 px-3 font-medium whitespace-nowrap ${
                        DIFFICULTY_TEXT[item.difficulty] ?? 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.difficulty}
                    </td>
                    <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{item.hint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Prev / Next Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          {prevTopic ? (
            <button
              type="button"
              onClick={() => onSelectTopic(prevTopic.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              {prevTopic.order}. {prevTopic.shortTitle}
            </button>
          ) : (
            <span />
          )}
          {nextTopic && (
            <button
              type="button"
              onClick={() => onSelectTopic(nextTopic.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {nextTopic.order}. {nextTopic.shortTitle}
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
