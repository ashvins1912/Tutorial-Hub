import { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, Clock3, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../../lib/apiFetch';
import type { AcademyLesson } from '../data/aiEngineeringCurriculum';

type ReviewItem = { lessonId: string; intervalDays: number; dueAt: string; status: 'due' | 'scheduled' };
interface Props { lessons: AcademyLesson[]; refreshToken: number; onOpenLesson: (lessonId: string) => void; }

function formatDue(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
}

export function AIAcademyRevisionPanel({ lessons, refreshToken, onOpenLesson }: Props) {
  const [queue, setQueue] = useState<ReviewItem[]>([]);
  const [status, setStatus] = useState('Loading revision plan…');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await apiFetch('/api/ai-academy/progress');
        if (!response.ok) {
          if (active) setStatus(response.status === 401 ? 'Sign in to sync your revision plan.' : 'Revision plan is temporarily unavailable.');
          return;
        }
        const payload = await response.json();
        if (active) {
          setQueue(Array.isArray(payload.reviewQueue) ? payload.reviewQueue : []);
          setStatus('Based on server-verified quiz attempts.');
        }
      } catch {
        if (active) setStatus('Could not load your revision plan. Retry when connected.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [refreshToken]);

  const due = queue.filter((item) => item.status === 'due');
  const scheduled = queue.filter((item) => item.status === 'scheduled');
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5" aria-labelledby="ai-academy-revision-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300"><CalendarClock className="w-4 h-4" /> Adaptive spaced revision</div>
          <h2 id="ai-academy-revision-title" className="text-lg font-bold mt-1">Remember what you learn.</h2>
          <p className="text-xs text-slate-500 mt-1">Successful recall advances through 1, 3, 7, 14 and 30-day intervals. Incorrect answers return to one-day reinforcement.</p>
        </div>
        {loading && <RefreshCw className="w-4 h-4 animate-spin" aria-label="Loading" />}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/25 p-3"><div className="text-xl font-bold tabular-nums">{due.length}</div><div className="text-[11px] text-amber-800 dark:text-amber-300">Due for review</div></div>
        <div className="rounded-xl bg-sky-50 dark:bg-sky-950/25 p-3"><div className="text-xl font-bold tabular-nums">{scheduled.length}</div><div className="text-[11px] text-sky-800 dark:text-sky-300">Scheduled</div></div>
        <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3 col-span-2 sm:col-span-1"><div className="text-xl font-bold tabular-nums">{queue.length}</div><div className="text-[11px] text-slate-500">Tracked lessons</div></div>
      </div>
      <div className="mt-4 text-[11px] text-slate-500" role="status">{status}</div>
      {due.length > 0 ? <div className="mt-3 space-y-2">
        <div className="text-xs font-bold">Ready to revise</div>
        {due.slice(0, 5).map((item) => <div key={item.lessonId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 dark:border-amber-900 p-3">
          <div className="min-w-0"><div className="text-sm font-semibold">{lessonById.get(item.lessonId)?.title ?? item.lessonId}</div><div className="text-[11px] text-slate-500 mt-1">Last interval: {item.intervalDays} day(s) · Due {formatDue(item.dueAt)}</div></div>
          <button type="button" onClick={() => onOpenLesson(item.lessonId)} className="rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 px-3 py-2 text-xs font-bold">Revise now</button>
        </div>)}
      </div> : <div className="mt-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 text-xs text-slate-500 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" />{queue.length ? 'No reviews are due today. Keep upcoming sessions in view.' : 'Complete a lesson quiz to create your first revision checkpoint.'}</div>}
      {scheduled.length > 0 && <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500"><Clock3 className="w-3.5 h-3.5" /> Next review: {formatDue(scheduled[0].dueAt)}</div>}
    </section>
  );
}
