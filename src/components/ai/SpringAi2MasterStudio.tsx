import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Layers,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sliders,
  Table2,
} from 'lucide-react';
import {
  SPRING_AI_2_MODULES,
  SPRING_AI_2_UPGRADE_MATRIX,
  type SpringAiModuleId,
} from '../../data/springAi2CurriculumData';
import { SPRING_AI_2_ADVANCED_DEPTH } from '../../data/springAi2AdvancedDepthData';
import { useAccountState } from '../../hooks/useAccountState';
import { FlightMermaidViewer } from '../flight/FlightMermaidViewer';
import { GoodBetterBestDepthPanel } from '../shared/GoodBetterBestDepthPanel';
import { CopyButton } from '../ui';
import { SpringAi2InteractivePlayground } from './SpringAi2InteractivePlayground';
import { InlineDesiMentalModelBanner } from '../shared/InlineDesiMentalModelBanner';

type CodeFileTab = 'java' | 'pom' | 'yml';

export const SpringAi2MasterStudio: React.FC<{initialItem?:string}> = ({initialItem}) => {
  const [activeModuleId, setActiveModuleId] = useState<SpringAiModuleId>(SPRING_AI_2_MODULES.find(m=>m.id===initialItem)?.id ?? SPRING_AI_2_MODULES[0].id);
  const [activeFrameIdx, setActiveFrameIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [codeTab, setCodeTab] = useState<CodeFileTab>('java');
  const [showUpgradeMatrix, setShowUpgradeMatrix] = useState<boolean>(false);
  const [masteredIds, setMasteredIds] = useAccountState<string[]>(
    'spring-ai-2-mastered',
    [],
    'patternforge_spring_ai_2_v1'
  );

  const safeMastered = useMemo(
    () => (Array.isArray(masteredIds) ? masteredIds : []),
    [masteredIds]
  );
  const masteredSet = useMemo(() => new Set(safeMastered), [safeMastered]);

  const activeIndex = SPRING_AI_2_MODULES.findIndex((m) => m.id === activeModuleId);
  const activeModule = SPRING_AI_2_MODULES[activeIndex] ?? SPRING_AI_2_MODULES[0];
  const activeDepth = SPRING_AI_2_ADVANCED_DEPTH[activeModule.id];
  const activeFrame =
    activeModule.section3Storyboard[activeFrameIdx] ?? activeModule.section3Storyboard[0];
  const isMastered = masteredSet.has(activeModule.id);
  const completionPct = Math.round((safeMastered.length / SPRING_AI_2_MODULES.length) * 100);

  // Auto-advance storyboard animation when playing
  useEffect(() => {
    if (!isPlaying) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const interval = window.setInterval(
      () => {
        setActiveFrameIdx((prev) => {
          if (prev + 1 >= activeModule.section3Storyboard.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      },
      reduced ? 3400 : 2100
    );
    return () => window.clearInterval(interval);
  }, [isPlaying, activeModule.section3Storyboard.length]);

  const selectModule = (id: SpringAiModuleId) => {
    setActiveModuleId(id);
    setActiveFrameIdx(0);
    setIsPlaying(false);
    setCodeTab('java');
  };

  const toggleMastered = (id: string) => {
    setMasteredIds((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    });
  };

  const activeCodeText =
    codeTab === 'java'
      ? activeModule.section5Code.javaCode
      : codeTab === 'pom'
        ? activeModule.section5Code.pomXml
        : activeModule.section5Code.applicationYml;

  const activeCodeLabel =
    codeTab === 'java'
      ? activeModule.section5Code.javaFileName
      : codeTab === 'pom'
        ? 'pom.xml (Spring AI 2.0.0 BOM)'
        : 'application.yml';

  return (
    <div className="space-y-6">
      <InlineDesiMentalModelBanner
        domain="ai-llm"
        subjectLabel={`Spring AI 2.x Module ${activeModule.number}: ${activeModule.title}`}
        contextHint={`spring ai ${activeModule.title} ${activeModule.springApis.join(' ')} ${activeModule.subtitle}`}
        variant="compact"
      />
      {/* Studio Overview Header */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                Spring AI 2.0 GA · Spring Boot 4 · Java 21 / 25 LTS (Late-2026 Edition)
              </span>
              <span aria-hidden="true">·</span>
              <span>10 Visual Modules</span>
              <span aria-hidden="true">·</span>
              <span>Good → Better → Best Architectures</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Interactive Spring AI 2.x Curriculum &amp; Principal Architecture Simulator
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Master zero-to-production Java AI engineering without Python detours. Every module
              pairs an everyday analogy with a live Mermaid DFD, an animated 5-frame JVM/packet
              storyboard, an interactive playground, runnable Spring Boot 4 code, Good → Better →
              Best production ladders, and late-2026 failure diagnostics.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0 min-w-[230px]">
            <div className="w-full space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Curriculum Mastery</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {safeMastered.length}/{SPRING_AI_2_MODULES.length} modules ({completionPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowUpgradeMatrix((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                showUpgradeMatrix
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
              {showUpgradeMatrix ? 'Hide Spring AI 2.x Changes' : 'What Changed in Spring AI 2.x'}
            </button>
          </div>
        </div>

        {/* Spring AI 1.x -> 2.x Upgrade Summary Table */}
        {showUpgradeMatrix && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-semibold">Capability</th>
                  <th className="py-2 pr-4 font-semibold">Legacy (0.8 / 1.0 Milestone)</th>
                  <th className="py-2 pr-4 font-semibold text-emerald-700 dark:text-emerald-400">
                    Spring AI 2.x (Spring Boot 4)
                  </th>
                  <th className="py-2 font-semibold">Production Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {SPRING_AI_2_UPGRADE_MATRIX.map((row) => (
                  <tr key={row.capability}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.capability}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                      {row.legacyPattern}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-emerald-800 dark:text-emerald-300">
                      {row.springAi2Pattern}
                    </td>
                    <td className="py-2.5 text-slate-700 dark:text-slate-300">
                      {row.productionBenefit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Ordered 10-Module Navigator Strip */}
        <div
          role="tablist"
          aria-label="Spring AI 2.x 10 Curriculum Modules"
          className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800"
        >
          {SPRING_AI_2_MODULES.map((mod) => {
            const selected = mod.id === activeModule.id;
            const done = masteredSet.has(mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectModule(mod.id)}
                className={`text-left rounded-lg border p-3 transition-colors ${
                  selected
                    ? 'border-emerald-500 bg-emerald-50/75 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                    Module {String(mod.number).padStart(2, '0')}
                  </span>
                  {done && (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-label="Module mastered"
                    />
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1 truncate">
                  {mod.shortTitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Module Header Card */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                Module {activeModule.number} of {SPRING_AI_2_MODULES.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {activeModule.springApis.join(' · ')}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-slate-100">
              {activeModule.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {activeModule.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleMastered(activeModule.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
              isMastered
                ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            {isMastered ? 'Module Mastered' : 'Mark Module Complete'}
          </button>
        </div>

        <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200">
          <strong className="font-semibold text-emerald-800 dark:text-emerald-300">
            Spring AI 2.x Convention:{' '}
          </strong>
          {activeModule.springAi2Highlight}
        </div>
      </section>

      {/* SECTION 1: Plain-English Mental Model & Analogy */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <Lightbulb className="w-4 h-4" aria-hidden="true" />
          <span>01. Plain-English Mental Model &amp; Everyday Analogy</span>
        </div>

        <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
          {activeModule.section1Analogy.headline}
        </h4>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs sm:text-sm leading-relaxed">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-1.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              How It Works in Plain English
            </div>
            <p className="text-slate-700 dark:text-slate-300">
              {activeModule.section1Analogy.plainEnglish}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/35 dark:bg-emerald-950/20 p-4 space-y-1.5">
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Everyday Real-World Analogy
            </div>
            <p className="text-slate-700 dark:text-slate-300">
              {activeModule.section1Analogy.everydayAnalogy}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 space-y-1.5">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Why Production Teams Care
            </div>
            <p className="text-slate-700 dark:text-slate-300">
              {activeModule.section1Analogy.whyItMatters}
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Production Takeaways
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700 dark:text-slate-300 leading-5">
            {activeModule.section1Analogy.keyTakeaways.map((item, idx) => (
              <li
                key={item}
                className="flex items-start gap-2 rounded-lg border border-slate-200 dark:border-slate-800 p-3"
              >
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SECTION 2: Mermaid.js Architecture & Data Flow Diagram */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
          <Layers className="w-4 h-4" aria-hidden="true" />
          <span>02. Mermaid.js Architecture &amp; Data Flow Diagram</span>
        </div>

        <FlightMermaidViewer
          title={activeModule.section2Diagram.title}
          subtitle={activeModule.section2Diagram.subtitle}
          mermaidCode={activeModule.section2Diagram.mermaidCode}
          trafficDomain="system-design"
          compact
        />
      </section>

      {/* SECTION 3: Frame-by-Frame Visual Animation Storyboard (Frames 1 to 5) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <Cpu className="w-4 h-4" aria-hidden="true" />
              <span>03. Frame-by-Frame Visual Animation Storyboard (Frames 1–5)</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Step through or animate exact packet/token movement, JVM bean transitions, and memory
              state changes.
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeFrameIdx >= activeModule.section3Storyboard.length - 1) {
                  setActiveFrameIdx(0);
                }
                setIsPlaying((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  {activeFrameIdx >= activeModule.section3Storyboard.length - 1
                    ? 'Replay Frames'
                    : 'Animate Execution'}
                </>
              )}
            </button>
            <button
              type="button"
              aria-label="Previous frame"
              disabled={activeFrameIdx === 0}
              onClick={() => {
                setIsPlaying(false);
                setActiveFrameIdx((i) => Math.max(0, i - 1));
              }}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-35"
            >
              <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next frame"
              disabled={activeFrameIdx >= activeModule.section3Storyboard.length - 1}
              onClick={() => {
                setIsPlaying(false);
                setActiveFrameIdx((i) =>
                  Math.min(activeModule.section3Storyboard.length - 1, i + 1)
                );
              }}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-35"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Reset storyboard"
              onClick={() => {
                setIsPlaying(false);
                setActiveFrameIdx(0);
              }}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 5-Frame Visual Pipeline Stage */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {activeModule.section3Storyboard.map((frame, idx) => {
            const isCurrent = idx === activeFrameIdx;
            const isDone = idx < activeFrameIdx;
            return (
              <button
                key={frame.frameNumber}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveFrameIdx(idx);
                }}
                className={`text-left rounded-xl border p-3.5 transition-all ${
                  isCurrent
                    ? 'border-emerald-500 bg-emerald-50/75 dark:bg-emerald-950/45 ring-2 ring-emerald-500/30'
                    : isDone
                      ? 'border-sky-300 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/35 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span
                    className={
                      isCurrent
                        ? 'font-bold text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    Frame 0{frame.frameNumber}
                  </span>
                  {isDone && (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {frame.highlightNode}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                  {frame.activeActor}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Frame Execution Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Frame 0{activeFrame.frameNumber}: {activeFrame.stageLabel}
              </h4>
              <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400">
                Actor: {activeFrame.activeActor}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-5">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Visual Motion &amp; Packet Flow
                </div>
                <p className="text-slate-700 dark:text-slate-300">{activeFrame.visualMotion}</p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  JVM / Spring Bean &amp; Memory State
                </div>
                <p className="text-slate-700 dark:text-slate-300">{activeFrame.memoryOrJvmState}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div className="px-3.5 py-2 border-b border-slate-800 bg-slate-900 flex items-center justify-between text-[11px] font-mono text-slate-300">
              <span>Wire / JVM State Snapshot</span>
              <span className="tabular-nums text-emerald-400">
                Frame {activeFrame.frameNumber} / 5
              </span>
            </div>
            <pre className="p-3.5 text-xs font-mono text-sky-200 leading-5 overflow-x-auto whitespace-pre-wrap">
              {activeFrame.wirePayloadPreview}
            </pre>
          </div>
        </div>
      </section>

      {/* SECTION 4: Interactive Simulator / Playground */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Sliders className="w-4 h-4" aria-hidden="true" />
            <span>04. Interactive Simulator &amp; Playground</span>
          </div>
          <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {activeModule.section4PlaygroundSpec.title}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {activeModule.section4PlaygroundSpec.description}
          </p>
        </div>

        <SpringAi2InteractivePlayground moduleId={activeModule.id} />
      </section>

      {/* SECTION 5: Production-Ready Java 21 / Spring Boot 4 Code */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>05. Complete Runnable Java 21 / Spring Boot 4 Code</span>
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
              {activeCodeLabel}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              {[
                { id: 'java' as const, label: activeModule.section5Code.javaFileName },
                { id: 'pom' as const, label: 'pom.xml' },
                { id: 'yml' as const, label: 'application.yml' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCodeTab(t.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors whitespace-nowrap ${
                    codeTab === t.id
                      ? 'bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <CopyButton text={activeCodeText} label="Copy File" copiedLabel="Copied" size="xs" />
          </div>
        </div>

        <pre className="p-5 text-xs font-mono leading-relaxed text-slate-100 bg-slate-950 overflow-x-auto">
          <code>{activeCodeText}</code>
        </pre>
      </section>

      {/* SECTIONS 6 & 7: Good -> Better -> Best Production Approaches + 2026 Advanced Internals */}
      {activeDepth && (
        <GoodBetterBestDepthPanel
          sectionIndexLabel="06. Good → Better → Best Production Architecture Approaches"
          internalsIndexLabel="07. Advanced 2026 JVM / Wire Internals & Production Failure Diagnostics"
          updated2026Standard={activeDepth.updated2026Standard}
          goodBetterBest={activeDepth.goodBetterBest}
          advancedInternals={activeDepth.advancedInternals}
          productionPitfalls={activeDepth.productionPitfalls}
          implementationHeading="Spring AI 2.x / Boot 4 Implementation"
        />
      )}

      {/* Module Stepper Footer */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={activeIndex <= 0}
          onClick={() => selectModule(SPRING_AI_2_MODULES[activeIndex - 1].id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Previous Module
        </button>

        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            Module {activeModule.number} / {SPRING_AI_2_MODULES.length}
          </span>
        </div>

        <button
          type="button"
          disabled={activeIndex >= SPRING_AI_2_MODULES.length - 1}
          onClick={() => selectModule(SPRING_AI_2_MODULES[activeIndex + 1].id)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-emerald-400 disabled:opacity-40 transition-colors whitespace-nowrap"
        >
          Next Module
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
