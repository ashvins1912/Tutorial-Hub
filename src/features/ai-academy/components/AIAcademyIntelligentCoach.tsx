import { useMemo } from 'react';
import { BrainCircuit, CheckCircle2, Compass, Crosshair, Lightbulb, Target } from 'lucide-react';
import { buildAiAcademyCoachPlan, type CoachRecord, type CoachReview } from '../services/aiAcademyCoachPlan';
import type { AcademyLesson } from '../data/aiEngineeringCurriculum';

interface Props {
  lessons: AcademyLesson[];
  completed: string[];
  quizPassed: string[];
  records: CoachRecord[];
  reviewQueue: CoachReview[];
  onOpenLesson: (lessonId: string, tab: 'learn' | 'quiz' | 'project') => void;
}

export function AIAcademyIntelligentCoach({ lessons, completed, quizPassed, records, reviewQueue, onOpenLesson }: Props) {
  const plan = useMemo(() => buildAiAcademyCoachPlan(lessons, completed, quizPassed, records, reviewQueue), [lessons, completed, quizPassed, records, reviewQueue]);
  const tabFor = (kind: string): 'learn' | 'quiz' | 'project' => kind === 'review' || kind === 'recover' ? 'quiz' : kind === 'practice' ? 'project' : 'learn';

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden" aria-labelledby="ai-academy-coach-title">
      <div className="p-4 sm:p-5 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/35 dark:to-slate-900">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300"><BrainCircuit className="w-4 h-4"/> Intelligent learning coach</div>
        <div className="flex flex-wrap items-end justify-between gap-3 mt-1">
          <div><h2 id="ai-academy-coach-title" className="text-xl sm:text-2xl font-bold">Your next best learning move.</h2><p className="text-xs text-slate-500 mt-1">Evidence-based guidance from your saved lesson, quiz, practice and revision history.</p></div>
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-white/80 dark:bg-slate-800 px-3 py-2"><div className="text-xl font-bold tabular-nums">{plan.mastery.average}%</div><div className="text-[10px] text-slate-500">Learning coverage score*</div></div>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-200">{plan.message}</p>
        <p className="mt-1 text-[10px] text-slate-500">*A transparent progress indicator, not a validated assessment of professional competence.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-4 sm:p-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3"><div className="flex items-center gap-2 text-xs font-bold"><Target className="w-4 h-4 text-indigo-500"/> Mastery signals</div><div className="text-lg font-bold mt-2">{plan.mastery.masteredCount} / {plan.mastery.totalLessons}</div><div className="text-[11px] text-slate-500">Lessons with an 80%+ progress signal</div></div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3"><div className="flex items-center gap-2 text-xs font-bold"><CheckCircle2 className="w-4 h-4 text-emerald-600"/> Strongest evidence</div><div className="text-sm font-semibold mt-2">{plan.strength?.title ?? 'Keep building evidence'}</div><div className="text-[11px] text-slate-500">{plan.strength ? `${plan.strength.score}% progress signal` : 'Pass a quiz and complete a practical task to establish a strength'}</div></div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3"><div className="flex items-center gap-2 text-xs font-bold"><Crosshair className="w-4 h-4 text-amber-600"/> Focus area</div><div className="text-sm font-semibold mt-2">{plan.focus?.title ?? 'No weak topic detected yet'}</div><div className="text-[11px] text-slate-500">{plan.focus ? 'Reinforce this topic before moving on' : 'Keep testing recall and practical application'}</div></div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5">
        <div className="flex items-center gap-2 text-sm font-bold mb-3"><Compass className="w-4 h-4 text-indigo-500"/> Coach-recommended actions</div>
        {plan.actions.length ? <div className="space-y-2">{plan.actions.map((action, index) => (
          <div key={action.kind + action.lessonId} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs font-bold">{index + 1}</div>
            <div className="min-w-0 flex-1"><div className="text-[10px] uppercase tracking-wide font-bold text-slate-500">{action.priority} priority · {action.kind}</div><div className="text-sm font-semibold mt-0.5">{action.title}</div><p className="text-[11px] leading-5 text-slate-500 mt-0.5">{action.reason}</p></div>
            <button type="button" onClick={() => onOpenLesson(action.lessonId, tabFor(action.kind))} className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-[11px] font-bold hover:border-indigo-500">{action.label} · {action.minutes}m</button>
          </div>
        ))}</div> : <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-500 flex items-center gap-2"><Lightbulb className="w-4 h-4"/>Your curriculum progress is complete. Revisit a practical task and explain the design trade-offs from memory.</div>}
      </div>
    </section>
  );
}
