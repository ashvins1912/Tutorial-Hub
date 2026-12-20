import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Gamepad2,
  PlayCircle,
  Terminal,
} from 'lucide-react';
import { useAccountState } from '../../../hooks/useAccountState';
import { usePatternForgeStore } from '../../../store/usePatternForgeStore';
import {
  PLAYGROUND_MODULES,
  WEEKLY_ROUTINE_PLAN,
  type PlaygroundPhaseId,
} from './aiPlaygroundCurriculum';
import { Phase1TensorsSim } from './Phase1TensorsSim';
import { Phase2TransformerSim } from './Phase2TransformerSim';
import { Phase3KnowledgeSim } from './Phase3KnowledgeSim';
import { Phase4OptimizationSim } from './Phase4OptimizationSim';
import { Phase5AgentsMcpSim } from './Phase5AgentsMcpSim';
import { WeightsComparisonSim } from './WeightsComparisonSim';
import { HybridRagRrfLab } from './HybridRagRrfLab';

type PlaygroundTab = 'simulator' | 'theory' | 'build' | 'quiz';

interface PlaygroundProgress {
  completedSteps: Record<string, boolean>;
  passedQuizzes: string[];
}

const EMPTY_PROGRESS: PlaygroundProgress = {
  completedSteps: {},
  passedQuizzes: [],
};

interface AIInteractivePlaygroundProps {
  onOpenCurriculumLesson?: (lessonId: string) => void;
}

export function AIInteractivePlayground({ onOpenCurriculumLesson }: AIInteractivePlaygroundProps) {
  const openGame = usePatternForgeStore((s) => s.openGame);
  const [phaseId, setPhaseId] = useState<PlaygroundPhaseId>('phase-1-tensors');
  const [tab, setTab] = useState<PlaygroundTab>('simulator');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [progress, setProgress] = useAccountState<PlaygroundProgress>(
    'ai-interactive-playground-v1',
    EMPTY_PROGRESS,
    'ai-interactive-playground-v1'
  );

  const activeModule = useMemo(
    () => PLAYGROUND_MODULES.find((m) => m.id === phaseId) ?? PLAYGROUND_MODULES[0],
    [phaseId]
  );

  const totalSteps = useMemo(
    () => PLAYGROUND_MODULES.reduce((sum, m) => sum + m.buildSteps.length, 0),
    []
  );
  const doneSteps = useMemo(
    () =>
      PLAYGROUND_MODULES.reduce(
        (sum, m) =>
          sum + m.buildSteps.filter((st) => Boolean(progress.completedSteps[st.id])).length,
        0
      ),
    [progress.completedSteps]
  );

  const selectPhase = (id: PlaygroundPhaseId) => {
    setPhaseId(id);
    setTab('simulator');
    setQuizChoice(null);
    setQuizSubmitted(false);
  };

  const toggleStep = (stepId: string) => {
    setProgress((curr) => ({
      ...curr,
      completedSteps: {
        ...curr.completedSteps,
        [stepId]: !curr.completedSteps[stepId],
      },
    }));
  };

  const submitQuiz = () => {
    if (quizChoice === null) return;
    setQuizSubmitted(true);
    if (quizChoice === activeModule.quiz.correctIndex) {
      setProgress((curr) => ({
        ...curr,
        passedQuizzes: curr.passedQuizzes.includes(activeModule.id)
          ? curr.passedQuizzes
          : [...curr.passedQuizzes, activeModule.id],
      }));
    }
  };

  const copyPython = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(activeModule.pythonCode);
      setCopiedId(activeModule.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === activeModule.id ? null : prev)), 1800);
    }
  };

  const renderSimulator = () => {
    switch (activeModule.id) {
      case 'phase-1-tensors':
        return <Phase1TensorsSim />;
      case 'phase-2-transformers':
        return <Phase2TransformerSim />;
      case 'phase-3-knowledge':
        return <Phase3KnowledgeSim />;
      case 'phase-4-optimization':
        return <Phase4OptimizationSim />;
      case 'phase-5-agents-mcp':
        return <Phase5AgentsMcpSim />;
      case 'weights-deep-dive':
        return <WeightsComparisonSim />;
      case 'hybrid-rag-rrf':
        return <HybridRagRrfLab />;
    }
  };

  const progressPct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;

  return (
    <div className="min-w-0 space-y-5 overflow-x-hidden">
      {/* Compact 30/70 Weekly Routine + Progress Strip */}
      <div className="grid gap-3 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="grid gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          {WEEKLY_ROUTINE_PLAN.map((block) => (
            <div key={block.ratio} className="flex items-start gap-3">
              <div className="font-mono text-2xl font-bold tabular-nums text-sky-600 dark:text-sky-400 leading-none pt-0.5">
                {block.ratio}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {block.title}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {block.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Hands-on build progress
            </span>
            <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
              {doneSteps}/{totalSteps} steps ({progressPct}%)
            </span>
          </div>
          <div className="my-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>
              Quizzes passed: {progress.passedQuizzes.length}/{PLAYGROUND_MODULES.length}
            </span>
            <span>Saved locally</span>
          </div>
        </div>
      </div>

      {/* Phase Navigation Strip */}
      <nav
        aria-label="AI Engineering 5-Phase Roadmap"
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7"
      >
        {PLAYGROUND_MODULES.map((mod) => {
          const isActive = mod.id === activeModule.id;
          const modDone = mod.buildSteps.filter((st) => Boolean(progress.completedSteps[st.id])).length;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => selectPhase(mod.id)}
              aria-pressed={isActive}
              className={`rounded-xl border p-3 text-left transition ${
                isActive
                  ? 'border-sky-600 bg-sky-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-900 hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
              }`}
            >
              <div
                className={`flex items-center justify-between text-[11px] font-mono ${
                  isActive ? 'text-sky-100' : 'text-slate-500'
                }`}
              >
                <span>{mod.weeks}</span>
                <span className="tabular-nums">
                  {modDone}/{mod.buildSteps.length}
                </span>
              </div>
              <div className="mt-1 text-xs font-semibold leading-snug">{mod.shortLabel}</div>
            </button>
          );
        })}
      </nav>

      {/* Main Active Module Workspace */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="max-w-3xl">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {activeModule.weeks} · {activeModule.coreConcepts.slice(0, 4).join(' · ')}
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl text-slate-900 dark:text-white">
              {activeModule.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {activeModule.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenCurriculumLesson && (
              <button
                type="button"
                onClick={() => onOpenCurriculumLesson(activeModule.linkedLessonId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 whitespace-nowrap"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Deep Lesson
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                openGame({
                  mode: 'quiz',
                  quizDomain: activeModule.linkedGameDomain,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap"
            >
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
              Practice Quiz
            </button>
          </div>
        </div>

        {/* Mode Tabs: Simulator / 30% Theory / 70% Build / Mastery Check */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                ['simulator', 'Interactive Simulator', PlayCircle],
                ['theory', '30% Theory & Math', BookOpen],
                ['build', '70% Build (Python)', Code2],
                ['quiz', 'Mastery Check', CheckCircle2],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
                  tab === id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <div className="text-xs text-slate-500">
            Milestone: <span className="font-medium text-slate-700 dark:text-slate-300">{activeModule.milestone}</span>
          </div>
        </div>

        {/* Interactive Simulator */}
        {tab === 'simulator' && (
          <div className="space-y-4">
            {renderSimulator()}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Mental model: </strong>
              {activeModule.mentalModel}
            </div>
          </div>
        )}

        {/* 30% Theory */}
        {tab === 'theory' && (
          <div className="space-y-5">
            <p className="max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {activeModule.theoryOverview}
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {activeModule.theoryCards.map((card) => (
                <article
                  key={card.heading}
                  className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {card.heading}
                  </h3>
                  {card.formula && (
                    <div className="mt-2 rounded-md border border-slate-200 bg-white px-2.5 py-2 font-mono text-[11px] text-sky-700 dark:border-slate-800 dark:bg-slate-900 dark:text-sky-300 break-words">
                      {card.formula}
                    </div>
                  )}
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 flex-1">
                    {card.body}
                  </p>
                  <div className="mt-3 border-t border-slate-200 pt-2.5 text-[11px] font-medium text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    Rule: {card.invariant}
                  </div>
                </article>
              ))}
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/60 dark:bg-rose-950/20">
              <h3 className="text-xs font-bold text-rose-800 dark:text-rose-300">
                Common failure modes to catch early
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                {activeModule.failureModes.map((fm) => (
                  <li key={fm}>{fm}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 70% Build (Pure Python) */}
        {tab === 'build' && (
          <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-300">
                <span className="inline-flex items-center gap-2 font-mono">
                  <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  {activeModule.pythonFileLabel}
                </span>
                <button
                  type="button"
                  onClick={copyPython}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-800"
                >
                  {copiedId === activeModule.id ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy Python
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-[460px] overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
                <code>{activeModule.pythonCode}</code>
              </pre>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Hands-on build checklist
              </h3>
              <p className="text-xs text-slate-500">
                Write and run this script locally or in Colab before reaching for orchestration frameworks.
              </p>
              <div className="space-y-2">
                {activeModule.buildSteps.map((step) => {
                  const checked = Boolean(progress.completedSteps[step.id]);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                        checked
                          ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                          : 'border-slate-200 hover:border-sky-400 dark:border-slate-800'
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${
                          checked
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                      </span>
                      <span>
                        <span className={`block text-xs font-semibold ${checked ? 'line-through opacity-75' : ''}`}>
                          {step.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {step.detail}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Quick Mastery Quiz */}
        {tab === 'quiz' && (
          <div className="max-w-3xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              {activeModule.quiz.prompt}
            </h3>
            <div className="space-y-2">
              {activeModule.quiz.options.map((opt, idx) => {
                const picked = quizChoice === idx;
                const isRight = idx === activeModule.quiz.correctIndex;
                let cls = 'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-700 dark:bg-slate-950';
                if (quizSubmitted && isRight) {
                  cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                } else if (quizSubmitted && picked && !isRight) {
                  cls = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200';
                } else if (picked) {
                  cls = 'border-sky-600 bg-sky-50 dark:bg-sky-950/40';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (!quizSubmitted) setQuizChoice(idx);
                    }}
                    className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={quizChoice === null}
                onClick={submitQuiz}
                className="rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Check Answer
              </button>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed dark:border-slate-800 dark:bg-slate-950">
                <strong
                  className={
                    quizChoice === activeModule.quiz.correctIndex
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }
                >
                  {quizChoice === activeModule.quiz.correctIndex ? 'Correct! ' : 'Not quite: '}
                </strong>
                {activeModule.quiz.explanation}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
