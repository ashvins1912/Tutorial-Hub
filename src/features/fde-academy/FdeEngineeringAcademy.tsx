import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Gamepad2,
  Layers3,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';
import { useAccountState } from '../../hooks/useAccountState';
import { usePatternForgeStore } from '../../store/usePatternForgeStore';
import {
  ALL_FDE_LESSONS,
  FDE_FIELD_SIMULATOR_SCENARIOS,
  FDE_FINAL_ASSESSMENT,
  FDE_PHASES,
  type FdeLevel,
  type FdePhase,
} from './fdeCurriculum';

type FdeProgress = {
  completedLessons: string[];
  checkedSteps: Record<string, boolean>;
  checksPassed: string[];
  quizPassed: boolean;
  simClearedIds: string[];
};

const EMPTY_PROGRESS: FdeProgress = {
  completedLessons: [],
  checkedSteps: {},
  checksPassed: [],
  quizPassed: false,
  simClearedIds: [],
};

const LEVEL_FILTERS: Array<'All' | FdeLevel> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Staff/Lead',
];

const LEVEL_BADGE_CLASS: Record<FdeLevel, string> = {
  Beginner: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300',
  Intermediate: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300',
  Advanced: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300',
  'Staff/Lead': 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300',
};

export function FdeEngineeringAcademy({ initialLesson }: { initialLesson?: string } = {}) {
  const launchGameTarget = usePatternForgeStore((s) => s.openGame);
  const initialPhase =
    FDE_PHASES.find((p) => p.lessons.some((l) => l.id === initialLesson)) ?? FDE_PHASES[0];

  const [progress, setProgress] = useAccountState<FdeProgress>(
    'fde-engineering-academy-v1',
    EMPTY_PROGRESS,
    'fde-engineering-academy-v1'
  );
  const [phaseId, setPhaseId] = useState(initialPhase.id);
  const [lessonId, setLessonId] = useState(initialLesson ?? initialPhase.lessons[0].id);
  const [levelFilter, setLevelFilter] = useState<'All' | FdeLevel>('All');
  const [activeTab, setActiveTab] = useState<'course' | 'simulator' | 'assessment'>('course');
  const [copiedKey, setCopiedKey] = useState(false);

  // Per-lesson quick check state
  const [lessonChoice, setLessonChoice] = useState<number | null>(null);
  const [lessonSubmitted, setLessonSubmitted] = useState(false);

  // Interactive field decision simulator state
  const [simIndex, setSimIndex] = useState(0);
  const [simPickId, setSimPickId] = useState<string | null>(null);

  // Final assessment state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);

  const phase = FDE_PHASES.find((p) => p.id === phaseId) ?? FDE_PHASES[0];
  const lesson = phase.lessons.find((l) => l.id === lessonId) ?? phase.lessons[0];

  const filteredPhases = useMemo(() => {
    if (levelFilter === 'All') return FDE_PHASES;
    return FDE_PHASES.map((p) => ({
      ...p,
      lessons: p.lessons.filter((l) => l.level === levelFilter),
    })).filter((p) => p.lessons.length > 0);
  }, [levelFilter]);

  const completedPct = Math.round((progress.completedLessons.length / ALL_FDE_LESSONS.length) * 100);
  const simScenario = FDE_FIELD_SIMULATOR_SCENARIOS[simIndex] ?? FDE_FIELD_SIMULATOR_SCENARIOS[0];
  const selectedSimOption = simScenario.options.find((o) => o.id === simPickId) ?? null;

  const assessmentScore = FDE_FINAL_ASSESSMENT.filter(
    (q, idx) => answers[idx] === q.answer
  ).length;

  const selectLesson = (nextPhase: FdePhase, nextLessonId: string) => {
    setPhaseId(nextPhase.id);
    setLessonId(nextLessonId);
    setLessonChoice(null);
    setLessonSubmitted(false);
    setCopiedKey(false);
  };

  const toggleLessonComplete = () => {
    setProgress((curr) => ({
      ...curr,
      completedLessons: curr.completedLessons.includes(lesson.id)
        ? curr.completedLessons.filter((id) => id !== lesson.id)
        : [...curr.completedLessons, lesson.id],
    }));
  };

  const toggleStep = (stepIdx: number) => {
    const key = `${lesson.id}:${stepIdx}`;
    setProgress((curr) => ({
      ...curr,
      checkedSteps: { ...curr.checkedSteps, [key]: !curr.checkedSteps[key] },
    }));
  };

  const submitLessonCheck = () => {
    if (lessonChoice === null) return;
    setLessonSubmitted(true);
    if (lessonChoice === lesson.check.correctIndex) {
      setProgress((curr) => ({
        ...curr,
        checksPassed: curr.checksPassed.includes(lesson.id)
          ? curr.checksPassed
          : [...curr.checksPassed, lesson.id],
      }));
    }
  };

  const copySnippet = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(lesson.codeSnippet.code);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 1800);
    }
  };

  const pickSimOption = (optionId: string, isOptimal?: boolean) => {
    setSimPickId(optionId);
    if (isOptimal) {
      setProgress((curr) => ({
        ...curr,
        simClearedIds: curr.simClearedIds.includes(simScenario.id)
          ? curr.simClearedIds
          : [...curr.simClearedIds, simScenario.id],
      }));
    }
  };

  const submitAssessment = () => {
    setAssessmentSubmitted(true);
    if (assessmentScore >= 6) {
      setProgress((curr) => ({ ...curr, quizPassed: true }));
    }
  };

  const openNextLesson = () => {
    const idx = ALL_FDE_LESSONS.findIndex((l) => l.id === lesson.id);
    if (idx < 0 || idx >= ALL_FDE_LESSONS.length - 1) return;
    const next = ALL_FDE_LESSONS[idx + 1];
    const nextPhase = FDE_PHASES.find((p) => p.lessons.some((l) => l.id === next.id));
    if (nextPhase) selectLesson(nextPhase, next.id);
  };

  const isCompleted = progress.completedLessons.includes(lesson.id);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-[1500px] space-y-5 px-4 py-5 sm:px-6 sm:py-6">
        {/* Hero */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="bg-gradient-to-br from-slate-950 via-sky-950 to-slate-900 p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              <span>Forward Deployed Engineering Academy · A to Z</span>
            </div>
            <div className="mt-4 grid gap-6 lg:grid-cols-[1.45fr_0.55fr] lg:items-end">
              <div>
                <h1 className="text-2xl font-black tracking-tight sm:text-4xl">
                  Forward Deployed Engineer (FDE) Mastery
                </h1>
                <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                  Complete practical course from Beginner discovery to Staff/Lead enterprise delivery:
                  messy ERP ingestion, ontology modeling, SSO/RLS security, ACL-safe RAG &amp; evals,
                  private VPC / air-gapped deploys, SRE incident command, and live customer crisis games.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      launchGameTarget({
                        mode: 'system-design',
                        scenarioId: 'fde-rag-acl-leak',
                      })
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                  >
                    <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                    Play FDE Crisis Sims (3)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      launchGameTarget({
                        mode: 'quiz',
                        quizDomain: 'FDE',
                      })
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    FDE Quiz Blitz (24)
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center justify-between text-xs text-sky-100">
                  <span>Course progress</span>
                  <span className="tabular-nums font-semibold">
                    {progress.completedLessons.length}/{ALL_FDE_LESSONS.length} lessons ({completedPct}%)
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-cyan-300 transition-all"
                    style={{ width: `${completedPct}%` }}
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-sky-100">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {progress.checksPassed.length}/{ALL_FDE_LESSONS.length} checks passed
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {progress.quizPassed ? 'Certified' : 'Exam pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'course' as const, label: '8-Phase Course (24 Lessons)' },
                {
                  id: 'simulator' as const,
                  label: `Field Decision Sim (${progress.simClearedIds.length}/${FDE_FIELD_SIMULATOR_SCENARIOS.length})`,
                },
                {
                  id: 'assessment' as const,
                  label: progress.quizPassed ? 'Certification Exam (Passed)' : 'Certification Exam (8 Qs)',
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {activeTab === 'course' && (
              <div className="flex flex-wrap gap-1.5">
                {LEVEL_FILTERS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      levelFilter === lvl
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Course View */}
        {activeTab === 'course' && (
          <div className="grid gap-5 xl:grid-cols-[310px_minmax(0,1fr)]">
            <aside className="space-y-3">
              <div className="max-h-[76vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold">
                  <Layers3 className="h-4 w-4 text-sky-500" aria-hidden="true" />
                  <span>A-to-Z Roadmap</span>
                </div>
                <div className="space-y-2">
                  {filteredPhases.map((p) => {
                    const done = p.lessons.filter((l) =>
                      progress.completedLessons.includes(l.id)
                    ).length;
                    const active = p.id === phase.id;
                    return (
                      <div
                        key={p.id}
                        className={`rounded-xl border p-2.5 ${
                          active
                            ? 'border-sky-400 bg-sky-50/70 dark:border-sky-700 dark:bg-sky-950/30'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectLesson(p, p.lessons[0].id)}
                          className="w-full text-left"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-sky-600 dark:text-sky-400">
                              PHASE {p.number} · {p.levelBand}
                            </span>
                            <span className="tabular-nums text-slate-500">
                              {done}/{p.lessons.length}
                            </span>
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                            {p.title}
                          </div>
                        </button>
                        <div className="mt-2 space-y-1">
                          {p.lessons.map((l) => (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => selectLesson(p, l.id)}
                              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                                l.id === lesson.id
                                  ? 'bg-slate-900 font-semibold text-white dark:bg-sky-500 dark:text-slate-950'
                                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                              }`}
                            >
                              {progress.completedLessons.includes(l.id) ? (
                                <CheckCircle2
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                                  aria-hidden="true"
                                />
                              ) : (
                                <BookOpen className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
                              )}
                              <span className="line-clamp-1">{l.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>

            <main className="min-w-0 space-y-4">
              <article className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
                      Phase {phase.number} · {lesson.durationMin} min
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${LEVEL_BADGE_CLASS[lesson.level]}`}
                    >
                      {lesson.level}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {lesson.linkedGameScenarioId && (
                      <button
                        type="button"
                        onClick={() =>
                          launchGameTarget({
                            mode: 'system-design',
                            scenarioId: lesson.linkedGameScenarioId,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300"
                      >
                        <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Play Crisis Sim
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={toggleLessonComplete}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        isCompleted
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'border border-slate-300 text-slate-700 hover:border-emerald-500 dark:border-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {isCompleted ? 'Completed' : 'Mark Complete'}
                    </button>
                  </div>
                </div>

                <h2 className="mt-3 text-xl font-bold sm:text-2xl">{lesson.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {lesson.summary}
                </p>

                {/* Scenario + Why It Matters */}
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
                    <div className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                      Real Customer Scenario
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {lesson.customerScenario}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                      Why It Matters in the Field
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {lesson.whyItMatters}
                    </p>
                  </div>
                </div>

                {/* Architecture Flow */}
                <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900/60 dark:bg-sky-950/20">
                  <div className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                    Execution Flow
                  </div>
                  <p className="mt-1.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 sm:text-sm">
                    {lesson.architectureFlow}
                  </p>
                </div>

                {/* Practical Steps Checklist */}
                <div className="mt-5">
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <Wrench className="h-4 w-4 text-sky-500" aria-hidden="true" />
                    Hands-On Implementation Checklist
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {lesson.practicalSteps.map((step, idx) => {
                      const checked = !!progress.checkedSteps[`${lesson.id}:${idx}`];
                      return (
                        <button
                          key={step}
                          type="button"
                          onClick={() => toggleStep(idx)}
                          className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition ${
                            checked
                              ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/20'
                              : 'border-slate-200 hover:border-sky-300 dark:border-slate-800'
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
                          <span className={checked ? 'line-through opacity-75' : ''}>{step}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Production Code Pattern */}
                <div className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                  <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-2 font-mono">
                      <Terminal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                      {lesson.codeSnippet.label}
                    </span>
                    <button
                      type="button"
                      onClick={copySnippet}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] hover:bg-slate-800"
                    >
                      {copiedKey ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
                    <code>{lesson.codeSnippet.code}</code>
                  </pre>
                </div>

                {/* Tradeoffs & Pitfalls */}
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                      Key Trade-offs
                    </div>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-300">
                      {lesson.tradeoffs.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 dark:border-rose-900/50 dark:bg-rose-950/15">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Field Pitfalls to Avoid
                    </div>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-300">
                      {lesson.pitfalls.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Deliverable */}
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm dark:border-emerald-900/60 dark:bg-emerald-950/20">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span className="font-semibold">Shippable Deliverable:</span>
                  <span>{lesson.deliverable}</span>
                </div>

                {/* Lesson Check Quiz */}
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <div className="text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                    Quick Mastery Check
                  </div>
                  <p className="mt-1.5 text-sm font-semibold">{lesson.check.question}</p>
                  <div className="mt-3 space-y-2">
                    {lesson.check.options.map((opt, idx) => {
                      const picked = lessonChoice === idx;
                      const isRight = idx === lesson.check.correctIndex;
                      let cls =
                        'border-slate-200 bg-white hover:border-sky-400 dark:border-slate-700 dark:bg-slate-900';
                      if (lessonSubmitted && isRight) {
                        cls =
                          'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                      } else if (lessonSubmitted && picked && !isRight) {
                        cls =
                          'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200';
                      } else if (picked) {
                        cls = 'border-sky-500 bg-sky-50 dark:bg-sky-950/40';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (!lessonSubmitted) setLessonChoice(idx);
                          }}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {!lessonSubmitted ? (
                      <button
                        type="button"
                        disabled={lessonChoice === null}
                        onClick={submitLessonCheck}
                        className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                      >
                        Check Answer
                      </button>
                    ) : (
                      <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <strong
                          className={
                            lessonChoice === lesson.check.correctIndex
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {lessonChoice === lesson.check.correctIndex ? 'Correct! ' : 'Not quite: '}
                        </strong>
                        {lesson.check.explanation}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={openNextLesson}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:border-sky-500 dark:border-slate-700"
                    >
                      Next Lesson
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </main>
          </div>
        )}

        {/* Interactive Field Decision Simulator */}
        {activeTab === 'simulator' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Live Field Deployment Simulator</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Make high-stakes customer calls and inspect their impact on Trust, Velocity, Security, and Productization.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {FDE_FIELD_SIMULATOR_SCENARIOS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSimIndex(i);
                      setSimPickId(null);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      i === simIndex
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : progress.simClearedIds.includes(s.id)
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    #{i + 1} · {s.urgency}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
              <div className="font-mono text-xs font-bold text-amber-800 dark:text-amber-300">
                {simScenario.urgency} · {simScenario.customer}
              </div>
              <h3 className="mt-1 text-lg font-bold">{simScenario.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {simScenario.situation}
              </p>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {simScenario.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => pickSimOption(opt.id, opt.isOptimal)}
                  className={`rounded-xl border p-4 text-left transition ${
                    simPickId === opt.id
                      ? opt.isOptimal
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                        : 'border-rose-500 bg-rose-50 dark:bg-rose-950/30'
                      : 'border-slate-200 hover:border-sky-400 dark:border-slate-700'
                  }`}
                >
                  <div className="text-sm font-bold">{opt.label}</div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{opt.detail}</p>
                </button>
              ))}
            </div>

            {selectedSimOption && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      selectedSimOption.isOptimal
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {selectedSimOption.isOptimal ? 'Optimal FDE Call!' : 'Risky Call — Debrief'}
                  </span>
                  <div className="flex flex-wrap gap-2 font-mono text-xs tabular-nums">
                    <span>Trust {selectedSimOption.deltas.trust >= 0 ? '+' : ''}{selectedSimOption.deltas.trust}</span>
                    <span>Velocity {selectedSimOption.deltas.velocity >= 0 ? '+' : ''}{selectedSimOption.deltas.velocity}</span>
                    <span>Security {selectedSimOption.deltas.security >= 0 ? '+' : ''}{selectedSimOption.deltas.security}</span>
                    <span>Platform {selectedSimOption.deltas.productization >= 0 ? '+' : ''}{selectedSimOption.deltas.productization}</span>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
                  {selectedSimOption.outcome}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Final Certification Assessment */}
        {activeTab === 'assessment' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">FDE Certification Readiness Exam</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Score 6/8 or higher to earn your Forward Deployed Engineering completion mark.
                </p>
              </div>
              {assessmentSubmitted && (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setAssessmentSubmitted(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retake
                </button>
              )}
            </div>

            <div className="mt-5 space-y-4">
              {FDE_FINAL_ASSESSMENT.map((q, qi) => (
                <div
                  key={q.q}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="text-sm font-semibold">
                    {qi + 1}. {q.q}
                  </div>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                    {q.options.map((opt, oi) => {
                      const picked = answers[qi] === oi;
                      const isRight = oi === q.answer;
                      let cls = 'border-slate-200 dark:border-slate-700';
                      if (assessmentSubmitted && isRight) {
                        cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30';
                      } else if (assessmentSubmitted && picked && !isRight) {
                        cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/30';
                      } else if (picked) {
                        cls = 'border-sky-500 bg-sky-50 dark:bg-sky-950/30';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (!assessmentSubmitted) setAnswers((a) => ({ ...a, [qi]: oi }));
                          }}
                          className={`rounded-lg border p-2.5 text-left text-xs transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {assessmentSubmitted && (
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                      {q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={submitAssessment}
                className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
              >
                Grade Exam
              </button>
              {assessmentSubmitted && (
                <div className="text-sm font-bold">
                  Score: {assessmentScore}/{FDE_FINAL_ASSESSMENT.length} —{' '}
                  <span className={assessmentScore >= 6 ? 'text-emerald-600' : 'text-rose-600'}>
                    {assessmentScore >= 6 ? 'Passed!' : 'Review the missed lessons and retry.'}
                  </span>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
