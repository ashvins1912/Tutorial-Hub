import { useEffect, useMemo, useState } from 'react';
import { BrainCircuit, BookOpen, Code2, RefreshCw, Sparkles, Target } from 'lucide-react';
import { apiFetch } from '../../../lib/apiFetch';
import type { AcademyLesson } from '../data/aiEngineeringCurriculum';
import { buildAiAcademyCoachPlan, type CoachRecord, type CoachReview } from '../services/aiAcademyCoachPlan';
type CoachItem = { id: string; lessonId: string; kind: 'recover' | 'revise' | 'practice' | 'continue'; priority: 'high' | 'medium' | 'low'; reason: string; action: 'quiz' | 'learn' | 'project' };
type CoachPayload = { headline: string; summary: string; recommendations: CoachItem[]; signals: { lessonsStarted: number; lessonsCompleted: number; quizAttempts: number; needsReinforcement: number } };
type Props = { lessons: AcademyLesson[]; refreshToken: number; completed: string[]; quizPassed: string[]; records: CoachRecord[]; reviewQueue: CoachReview[]; onOpenLesson: (lessonId: string, tab: 'learn' | 'quiz' | 'project') => void };
export function AIAcademyLearningCoach({ lessons, refreshToken, completed, quizPassed, records, reviewQueue, onOpenLesson }: Props) {
  const plan = useMemo(() => buildAiAcademyCoachPlan(lessons, completed, quizPassed, records, reviewQueue), [lessons, completed, quizPassed, records, reviewQueue]);
  const [data, setData] = useState<CoachPayload | null>(null);
  const [status, setStatus] = useState('Building recommendations from your progress…');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await apiFetch('/api/ai-academy/progress/coach');
        if (!response.ok) { if (active) setStatus(response.status === 401 ? 'Sign in to receive progress-based coaching.' : 'Coach recommendations are temporarily unavailable.'); return; }
        const payload = await response.json() as CoachPayload;
        if (active) { setData(payload); setStatus('Recommendations use your saved lesson, quiz and revision activity.'); }
      } catch { if (active) setStatus('Could not reach the learning coach. Your progress remains safe.'); }
      finally { if (active) setLoading(false); }
    };
    void load();
    return () => { active = false; };
  }, [refreshToken]);
  const icons = { recover: RefreshCw, revise: BrainCircuit, practice: Code2, continue: BookOpen };
  const labels = { recover: 'Reinforce', revise: 'Active recall', practice: 'Apply', continue: 'Continue' };
  return <section aria-labelledby="ai-academy-coach-title" className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-gradient-to-br from-violet-50 via-white to-sky-50 dark:from-violet-950/30 dark:via-slate-900 dark:to-sky-950/20 overflow-hidden">
    <div className="p-4 sm:p-5 border-b border-violet-100 dark:border-violet-900/70">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300"><Sparkles className="w-4 h-4"/> Intelligent learning coach</div>
          <h2 id="ai-academy-coach-title" className="text-xl sm:text-2xl font-bold mt-1">{data?.headline ?? 'Your next best learning step'}</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{data?.summary ?? status}</p></div>
        <div className="rounded-xl border border-violet-100 dark:border-violet-900 bg-white/80 dark:bg-slate-900/70 p-3 min-w-[150px]">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Learning signals</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-xs"><span>Completed</span><strong>{data?.signals.lessonsCompleted ?? 0}</strong><span>Quiz attempts</span><strong>{data?.signals.quizAttempts ?? 0}</strong><span>Needs review</span><strong>{data?.signals.needsReinforcement ?? 0}</strong></div>
        </div>
      </div>
      <div className="mt-2 text-[10px] text-slate-500" role="status">{loading ? 'Updating coach…' : status}</div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-4 sm:p-5">
      <div className="rounded-xl border border-violet-200 dark:border-violet-900 p-3"><div className="text-[10px] uppercase font-bold text-slate-500">Learning coverage signal</div><div className="text-xl font-bold mt-1">{plan.mastery.average}%</div><div className="text-[10px] text-slate-500">{plan.mastery.masteredCount} of {plan.mastery.totalLessons} lessons at 80%+</div></div>
      <div className="rounded-xl border border-violet-200 dark:border-violet-900 p-3"><div className="text-[10px] uppercase font-bold text-slate-500">Strongest evidence</div><div className="text-sm font-semibold mt-2">{plan.strength?.title ?? 'Keep building evidence'}</div><div className="text-[10px] text-slate-500">{plan.strength ? `${plan.strength.score}% progress signal` : 'Pass a quiz and complete a practical task'}</div></div>
      <div className="rounded-xl border border-violet-200 dark:border-violet-900 p-3"><div className="text-[10px] uppercase font-bold text-slate-500">Focus area</div><div className="text-sm font-semibold mt-2">{plan.focus?.title ?? 'No weak topic detected yet'}</div><div className="text-[10px] text-slate-500">{plan.focus ? 'Reinforce this concept' : 'Keep testing recall and application'}</div></div>
    </div>
    <div className="px-4 sm:px-5 pb-4 sm:pb-5">
      {data?.recommendations.length ? <div className="space-y-2">{data.recommendations.map((item) => {
        const lesson = lessons.find((candidate) => candidate.id === item.lessonId);
        if (!lesson) return null;
        const Icon = icons[item.kind];
        return <div key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-3">
          <div className="w-9 h-9 rounded-lg bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0"><Icon className="w-4 h-4"/></div>
          <div className="flex-1 min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300">{labels[item.kind]}</span>{item.priority === 'high' && <span className="text-[10px] font-semibold text-rose-600">Priority</span>}</div><div className="text-sm font-semibold mt-0.5">{lesson.title}</div><p className="text-[11px] leading-5 text-slate-500 mt-0.5">{item.reason}</p></div>
          <button type="button" onClick={() => onOpenLesson(item.lessonId, item.action)} className="rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 px-3 py-2 text-[11px] font-bold">{item.action === 'quiz' ? 'Practice recall' : item.action === 'project' ? 'Open exercise' : 'Open lesson'}</button>
        </div>;
      })}</div> : <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-500 flex items-center gap-2"><Target className="w-4 h-4"/>{loading ? 'Analysing your learning signals…' : 'You are up to date. Explore another lesson or revisit a completed concept to deepen mastery.'}</div>}
      <p className="mt-3 text-[10px] text-slate-500">Recommendations are transparent, rule-based signals from your account progress—not an opaque AI score. The coverage indicator is not a validated assessment of professional competence.</p>
    </div>
  </section>;
}
