import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock3, Code2, Flame, GraduationCap, RefreshCw, Sparkles, Target } from 'lucide-react';
import { apiFetch } from '../../../lib/apiFetch';
import type { AcademyLesson } from '../data/aiEngineeringCurriculum';

type ReviewItem = { lessonId: string; intervalDays: number; dueAt: string; status: 'due' | 'scheduled' };
type ProgressRecord = {
  lessonId: string;
  completedAt?: string | null;
  lastReviewedAt?: string | null;
  practiceCompletedAt?: string | null;
};
type PlannerPayload = {
  progress?: { completed?: string[]; records?: ProgressRecord[] };
  reviewQueue?: ReviewItem[];
  studyStreak?: { currentStreak: number; longestStreak: number; activeToday: boolean; lastActiveDate: string | null };
};
type Task = {
  id: string;
  type: 'revision' | 'lesson' | 'practice';
  title: string;
  description: string;
  minutes: number;
  lessonId: string;
  done: boolean;
  action: string;
  tab: 'learn' | 'quiz' | 'project';
};

interface Props {
  lessons: AcademyLesson[];
  refreshToken: number;
  onOpenLesson: (lessonId: string, tab: 'learn' | 'quiz' | 'project') => void;
}

function localDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function formatDuration(value: string) {
  const match = value.match(/(\d+)/);
  return match ? Math.max(10, Math.min(90, Number(match[1]))) : 30;
}

export function AIAcademyDailyPlanner({ lessons, refreshToken, onOpenLesson }: Props) {
  const [payload, setPayload] = useState<PlannerPayload>({});
  const [goalMinutes, setGoalMinutes] = useState(() => {
    try {
      const saved = Number(window.localStorage.getItem('ai-academy-daily-goal-minutes'));
      return [30, 45, 60, 90].includes(saved) ? saved : 60;
    } catch { return 60; }
  });
  const [status, setStatus] = useState('Preparing your learning day…');
  const [loading, setLoading] = useState(false);
  const today = localDateKey();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  useEffect(() => {
    try { window.localStorage.setItem('ai-academy-daily-goal-minutes', String(goalMinutes)); } catch { /* Storage may be unavailable; keep the in-memory preference. */ }
  }, [goalMinutes]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await apiFetch('/api/ai-academy/progress?timeZone=' + encodeURIComponent(timeZone));
        if (!response.ok) {
          if (active) setStatus(response.status === 401 ? 'Sign in to create a personal daily plan.' : 'Your daily plan is temporarily unavailable.');
          return;
        }
        const next = await response.json() as PlannerPayload;
        if (active) {
          setPayload(next);
          setStatus('Plan generated from your lessons, verified quizzes and revision schedule.');
        }
      } catch {
        if (active) setStatus('Could not load your learning plan. Check your connection and retry.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [refreshToken, timeZone]);

  const tasks = useMemo(() => {
    const completedIds = new Set(payload.progress?.completed ?? []);
    const records = new Map((payload.progress?.records ?? []).map((record) => [record.lessonId, record]));
    const due = (payload.reviewQueue ?? []).filter((item) => item.status === 'due').slice(0, 2);
    const reviewedToday = (payload.progress?.records ?? []).filter((record) =>
      record.lastReviewedAt && localDateKey(new Date(record.lastReviewedAt)) === today &&
      !(due.some((item) => item.lessonId === record.lessonId))
    ).slice(0, Math.max(0, 2 - due.length));
    const reviewTasks: Task[] = [
      ...due.map((item) => ({
        id: 'review-' + item.lessonId, type: 'revision' as const,
        title: lessons.find((lesson) => lesson.id === item.lessonId)?.title ?? 'Lesson revision',
        description: `Recall checkpoint · ${item.intervalDays}-day interval · due ${new Date(item.dueAt).toLocaleDateString()}`,
        minutes: 10, lessonId: item.lessonId, done: false, action: 'Revise', tab: 'quiz' as const,
      })),
      ...reviewedToday.map((record) => ({
        id: 'reviewed-' + record.lessonId, type: 'revision' as const,
        title: lessons.find((lesson) => lesson.id === record.lessonId)?.title ?? 'Lesson revision',
        description: 'Revision checkpoint completed today',
        minutes: 10, lessonId: record.lessonId, done: true, action: 'Reviewed', tab: 'quiz' as const,
      })),
    ];
    const nextLesson = lessons.find((lesson) => !completedIds.has(lesson.id));
    const completedLessonTasks: Task[] = (payload.progress?.records ?? [])
      .filter((record) => record.completedAt && localDateKey(new Date(record.completedAt)) === today)
      .slice(0, 2)
      .map((record) => {
        const lesson = lessons.find((item) => item.id === record.lessonId);
        return {
          id: 'lesson-done-' + record.lessonId, type: 'lesson' as const,
          title: lesson?.title ?? record.lessonId, description: 'Lesson completed today',
          minutes: lesson ? formatDuration(lesson.duration) : 20, lessonId: record.lessonId,
          done: true, action: 'Review lesson', tab: 'learn' as const,
        };
      });
    const lessonTask: Task[] = nextLesson ? [{
      id: 'lesson-' + nextLesson.id, type: 'lesson',
      title: nextLesson.title, description: 'Your next curriculum target · ' + nextLesson.level,
      minutes: formatDuration(nextLesson.duration), lessonId: nextLesson.id,
      done: false, action: 'Continue lesson', tab: 'learn',
    }] : [];
    const completedPracticeTasks: Task[] = (payload.progress?.records ?? [])
      .filter((record) => record.practiceCompletedAt && localDateKey(new Date(record.practiceCompletedAt)) === today)
      .slice(0, 2)
      .map((record) => ({
        id: 'practice-done-' + record.lessonId, type: 'practice' as const,
        title: 'Build: ' + (lessons.find((item) => item.id === record.lessonId)?.title ?? record.lessonId),
        description: 'Practical exercise completed today',
        minutes: 20, lessonId: record.lessonId,
        done: true, action: 'Review practical', tab: 'project' as const,
      }));
    const practiceLesson = lessons.find((lesson) => {
      const record = records.get(lesson.id);
      return completedIds.has(lesson.id) && !record?.practiceCompletedAt;
    }) ?? nextLesson;
    const practiceTask: Task[] = practiceLesson ? [{
      id: 'practice-' + practiceLesson.id, type: 'practice',
      title: 'Build: ' + practiceLesson.title,
      description: practiceLesson.project.slice(0, 180),
      minutes: 20, lessonId: practiceLesson.id,
      done: false, action: 'Open practical', tab: 'project',
    }] : [];
    return [...reviewTasks, ...completedLessonTasks, ...lessonTask, ...completedPracticeTasks, ...practiceTask].slice(0, 8);
  }, [payload, lessons, today]);

  const completedMinutes = tasks.filter((task) => task.done).reduce((sum, task) => sum + task.minutes, 0);
  const plannedMinutes = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const doneCount = tasks.filter((task) => task.done).length;
  const completion = tasks.length ? Math.round(doneCount / tasks.length * 100) : 0;
  const streak = payload.studyStreak;

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden" aria-labelledby="ai-academy-daily-planner-title">
      <div className="p-4 sm:p-5 bg-gradient-to-br from-sky-50 to-white dark:from-sky-950/40 dark:to-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300"><CalendarDays className="w-4 h-4"/> Daily learning planner</div>
            <h2 id="ai-academy-daily-planner-title" className="text-xl sm:text-2xl font-bold mt-1">Make today count.</h2>
            <p className="text-xs text-slate-500 mt-1">{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())} · A focused plan that adapts to your progress</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/80 dark:bg-slate-800 px-3 py-2 border border-slate-200 dark:border-slate-700">
            <Flame className="w-5 h-5 text-orange-500"/>
            <div><div className="text-lg leading-5 font-bold tabular-nums">{streak?.currentStreak ?? 0} day{streak?.currentStreak === 1 ? '' : 's'}</div><div className="text-[10px] text-slate-500">Current streak</div></div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold"><Target className="w-4 h-4 text-sky-600"/> Daily time goal</div>
          <div className="flex items-center gap-1.5" role="group" aria-label="Daily learning time goal">
            {[30, 45, 60, 90].map((minutes) => <button key={minutes} type="button" onClick={() => setGoalMinutes(minutes)} aria-pressed={goalMinutes === minutes} className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border ${goalMinutes === minutes ? 'border-sky-600 bg-sky-600 text-white' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'}`}>{minutes}m</button>)}
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs font-semibold mb-2"><span>Today's mission</span><span className="tabular-nums">{doneCount}/{tasks.length} tasks · {completedMinutes}/{goalMinutes} min</span></div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div className="h-full rounded-full bg-sky-600 transition-all" style={{ width: `${Math.min(100, goalMinutes ? completedMinutes / goalMinutes * 100 : 0)}%` }}/></div>
          <div className="mt-1.5 text-[10px] text-slate-500">Planned activities: {plannedMinutes} minutes · {completion}% of tasks completed</div>
        </div>
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="text-sm font-bold">Your learning missions</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5" role="status">{loading && <RefreshCw className="w-3 h-3 animate-spin"/>}{status}</div>
        </div>
        {tasks.length ? <div className="space-y-2">
          {tasks.map((task, index) => {
            const Icon = task.type === 'revision' ? RefreshCw : task.type === 'lesson' ? GraduationCap : Code2;
            return <div key={task.id} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${task.done ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/15' : 'border-slate-200 dark:border-slate-800'}`}>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${task.done ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{task.done ? <CheckCircle2 className="w-4 h-4"/> : <Icon className="w-4 h-4"/>}</div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="text-[10px] uppercase tracking-wide font-bold text-slate-500">0{index + 1} · {task.type}</span>{task.done && <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">Done</span>}</div>
                <div className="text-sm font-semibold mt-0.5">{task.title}</div>
                <div className="text-[11px] leading-5 text-slate-500 mt-0.5">{task.description}</div>
              </div>
              <div className="flex items-center gap-2 ml-auto"><span className="text-[10px] text-slate-500 whitespace-nowrap"><Clock3 className="w-3 h-3 inline mr-1"/>{task.minutes}m</span><button type="button" onClick={() => onOpenLesson(task.lessonId, task.tab)} className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-[11px] font-bold hover:border-sky-500">{task.done ? 'Review' : task.action}</button></div>
            </div>;
          })}
        </div> : <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-sm text-slate-500 flex items-center gap-2"><Sparkles className="w-4 h-4"/>You have completed every available lesson target. Explore the curriculum again to deepen your mastery.</div>}
        <div className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500"><span>Longest streak: {streak?.longestStreak ?? 0} days</span><span>{streak?.activeToday ? 'You have studied today — keep it going!' : 'Complete a lesson, revision or practical task to protect your streak.'}</span></div>
      </div>
    </section>
  );
}
