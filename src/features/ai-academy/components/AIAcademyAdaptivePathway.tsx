import { useMemo } from 'react';
import { ArrowRight, BrainCircuit, CheckCircle2, Gauge, Route, ShieldCheck } from 'lucide-react';
import { buildAiAcademyAdaptivePath, type AdaptiveRecord, type AdaptiveReview } from '../services/aiAcademyAdaptivePath';
import type { AcademyLesson } from '../data/aiEngineeringCurriculum';

interface Props {
  lessons: AcademyLesson[];
  completed: string[];
  quizPassed: string[];
  records: AdaptiveRecord[];
  reviewQueue: AdaptiveReview[];
  currentLessonId: string;
  onOpenLesson: (lessonId: string, tab: 'learn' | 'quiz' | 'project') => void;
}
const modeLabel = { reinforce: 'Reinforce', guided: 'Guided', standard: 'Standard', stretch: 'Stretch' };
const modeTone = {
  reinforce: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200',
  guided: 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200',
  standard: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200',
  stretch: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200',
};

export function AIAcademyAdaptivePathway({ lessons, completed, quizPassed, records, reviewQueue, currentLessonId, onOpenLesson }: Props) {
  const path = useMemo(
    () => buildAiAcademyAdaptivePath(lessons, completed, quizPassed, records, reviewQueue, currentLessonId),
    [lessons, completed, quizPassed, records, reviewQueue, currentLessonId],
  );
  const next = path.recommendation;
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5" aria-labelledby="ai-academy-adaptive-path-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><BrainCircuit className="w-4 h-4"/> Adaptive learning engine · Phase 8</div>
          <h2 id="ai-academy-adaptive-path-title" className="text-xl font-bold mt-1">A pathway that responds to your evidence</h2>
          <p className="text-xs text-slate-500 mt-1">Lesson order stays available; this engine recommends the most useful next step.</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 min-w-[112px]">
          <div className="text-xl font-bold tabular-nums">{path.signals.averageEvidence}%</div>
          <div className="text-[10px] text-slate-500">Evidence coverage</div>
        </div>
      </div>
      {next ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-3 mt-4">
          <div className="rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50/60 dark:bg-violet-950/20 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={\`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide \${modeTone[path.mode]}\`}>{modeLabel[path.mode]} mode</span>
              <span className="text-[10px] text-slate-500">{next.priority} priority · about {next.minutes} min</span>
            </div>
            <h3 className="text-lg font-bold mt-3">{next.title}</h3>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300 mt-1">{next.reason}</p>
            <button type="button" onClick={() => onOpenLesson(next.lessonId, next.tab)} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-violet-700 hover:bg-violet-800 text-white px-4 py-2.5 text-xs font-bold">
              {next.tab === 'quiz' ? 'Start recall' : next.tab === 'project' ? 'Open practical task' : 'Follow recommended lesson'} <ArrowRight className="w-4 h-4"/>
            </button>
          </div>
          <div className="space-y-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
              <div className="flex items-center gap-2 text-xs font-bold"><Route className="w-4 h-4 text-violet-500"/> Prerequisite signal</div>
              <div className="text-sm font-semibold mt-2">{path.readiness.prerequisiteTitle ?? 'Foundational entry point'}</div>
              <p className="text-[11px] text-slate-500 mt-1">{path.readiness.label}{path.readiness.prerequisiteTitle ? ' · ' + path.readiness.score + '% evidence' : ''}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
              <div className="flex items-center gap-2 text-xs font-bold"><Gauge className="w-4 h-4 text-sky-500"/> Learning signals</div>
              <div className="text-sm font-semibold mt-2">{path.signals.assessedLessons} / {path.signals.totalLessons} lessons with evidence</div>
              <p className="text-[11px] text-slate-500 mt-1">{path.explanation}</p>
            </div>
            <div className="flex items-start gap-2 text-[10px] leading-5 text-slate-500 px-1"><ShieldCheck className="w-4 h-4 shrink-0"/> Recommendations are deterministic and explainable. They do not lock lessons, change progress, or infer professional competence.</div>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-500 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/>The curriculum has no further lesson recommendations. Revisit a project or review a previous concept.</div>
      )}
    </section>
  );
}
