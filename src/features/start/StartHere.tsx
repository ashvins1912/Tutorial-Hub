import { StudioLibrary } from './StudioActivity';
import { InterviewHints } from './InterviewHints';
import { Project } from './Project';
import { BookGuide } from './BookGuide';
import { QuickChecks } from './QuickChecks';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, ExternalLink, List, Search } from 'lucide-react';
import type { TopView } from '../../store/usePatternForgeStore';
import { lessons, studyPaths, type Lesson } from './lessons';
import { SearchLab, CartLab, JoinLab, RetryLab, VectorLab } from './StudyLabs';
import './study.css';

import { due, read, applyStudyAction, type StudyAction } from './notes';

const PatternLibrary = lazy(() => import('./PatternStudy'));
const isLesson = (id: string) => lessons.some((l) => l.id === id);

function Walkthrough({ lesson }: { lesson: Lesson }) {
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(4500);
  const last = lesson.frames.length - 1;
  useEffect(() => {
    if (!playing) return;
    if (step === last) {
      setPlaying(false);
      return;
    }
    const handle = setTimeout(() => setStep((i) => i + 1), delay);
    return () => clearTimeout(handle);
  }, [playing, step, delay, last]);
  function move(to: number) {
    setPlaying(false);
    setStep(to);
  }
  return (
    <section>
      <div className="flex items-center justify-between gap-2">
        <h3>Work through an example</h3>
        <small>{lesson.language}</small>
      </div>
      <p>{lesson.example}</p>
      <p>
        <strong>Predict first.</strong> {lesson.prediction}
      </p>
      <pre tabIndex={0} aria-label="Complete example">
        {lesson.frames.map(([line], i) => (
          <span className={i === step ? 'current-line' : ''} key={i}>
            {line}
            {'\n'}
          </span>
        ))}
      </pre>
      <div className="flex flex-wrap gap-2 items-center">
        <button disabled={step < 0} onClick={() => move(step - 1)}>
          Back
        </button>
        <button className="primary" disabled={step === last} onClick={() => move(step + 1)}>
          {step < 0 ? 'Explain first line' : 'Next line'}
        </button>
        <button disabled={step === last} onClick={() => setPlaying(!playing)}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <select aria-label="Time per line" value={delay} onChange={(e) => setDelay(+e.target.value)}>
          <option value={2500}>2.5 s</option>
          <option value={4500}>4.5 s</option>
          <option value={8000}>8 s</option>
        </select>
        <button onClick={() => move(-1)}>Restart</button>
      </div>
      <div aria-live="polite" aria-atomic className="mt-3 min-h-16">
        {step >= 0 && (
          <>
            <strong>
              {step + 1} / {last + 1}
            </strong>{' '}
            {lesson.frames[step][1]}
          </>
        )}
        {step === last && (
          <p className="whitespace-pre-wrap">
            <strong>Result</strong>
            {'\n'}
            {lesson.result}
          </p>
        )}
      </div>
      <details>
        <summary>Read the full walkthrough</summary>
        <ol className="list-decimal pl-6">
          {lesson.frames.map(([line, note], i) => (
            <li key={i}>
              <code>{line}</code> — {note}
            </li>
          ))}
        </ol>
        <p className="whitespace-pre-wrap">{lesson.result}</p>
      </details>
    </section>
  );
}

interface Props {
  userId: string;
  initial?: string;
  navigate: (view: TopView) => void;
}
export function StartHere({ userId, initial, navigate }: Props) {
  const storageKey = 'tutorial-hub:study:v1:' + userId;
  const [notes, setNotes] = useState(() => read(storageKey));
  const [trail, setTrail] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [showPatterns, setShowPatterns] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [now, setNow] = useState(Date.now);
  const index = lessons.findIndex((l) => l.id === notes.current);
  const lesson = lessons[index];
  const path = studyPaths.find((p) => p.id === notes.path);
  const nextInPath = path?.steps.find((l) => !notes.reviews[l.id]?.length);
  const saved = notes.saved.includes(lesson.id);
  const history = notes.reviews[lesson.id] ?? [];
  const next = due(history);
  const ready = (id: string) => (due(notes.reviews[id]) ?? Infinity) <= now;
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  // Each tab keeps its own place. Only saves, reviews and goals propagate.
  useEffect(() => {
    if (temporary) return;
    function refresh() {
      const latest = read(storageKey);
      setNotes((n) => ({ ...latest, current: n.current }));
    }
    function sync(event: StorageEvent) {
      if (event.key === null || event.key === storageKey) refresh();
    }
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', refresh);
    // Catch writes from another tab between the initial render and subscribing.
    refresh();
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', refresh);
    };
  }, [storageKey, temporary]);

  function update(action: StudyAction) {
    const latest = temporary ? notes : read(storageKey, notes);
    const updated = applyStudyAction(latest, action);
    if (!temporary) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        setTemporary(true);
      }
    }
    setNotes({ ...updated, current: action.type === 'go' ? action.id : notes.current });
  }

  function go(id: string, stack: string[] = []) {
    if (!isLesson(id)) return;
    update({ type: 'go', id });
    setOpen(false);
    setTrail(stack);
    requestAnimationFrame(() => heading.current?.focus());
  }
  useEffect(() => {
    if (initial) go(initial);
  }, [initial]);

  const matches = lessons.filter(
    (l) =>
      [l.title, l.definition.term, l.definition.meaning, l.reading.title, l.example, l.goal]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (filter === 'all' || (filter === 'saved' ? notes.saved.includes(l.id) : ready(l.id))),
  );
  return (
    <div className="study">
      <div className="flex flex-wrap justify-between gap-3 items-center mb-5">
        <div>
          <span className="kicker">New version · Start here</span>
          <h1 className="text-2xl font-bold tracking-tight my-1">Guided study</h1>
          <div className="text-sm">
            {Object.values(notes.reviews).filter((h) => h.length).length} / {lessons.length} practised ·{' '}
            {lessons.filter((l) => ready(l.id)).length} reviews due
          </div>
        </div>
        <button className="lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
          <List size={17} />
          Lessons
        </button>
      </div>
      <details className="rounded-xl border border-slate-300 dark:border-slate-700 p-4">
        <summary>
          {path
            ? path.title +
              ' · ' +
              path.steps.filter((l) => notes.reviews[l.id]?.length).length +
              ' / ' +
              path.steps.length +
              ' practised'
            : 'Choose a learning path'}
        </summary>
        <p>
          Pick a goal. Each path includes the earlier lessons it needs. Mark practice at the end of a lesson to
          track it here.
        </p>
        <select
          aria-label="Learning goal"
          className="max-w-full"
          value={notes.path ?? ''}
          onChange={(e) => update({ type: 'goal', path: e.target.value })}
        >
          <option value="">Browse all lessons</option>
          {studyPaths.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        {path && (
          <div key={path.id}>
            <p>
              <strong>Your project.</strong> {path.task}
            </p>
            {nextInPath && (
              <button className="primary" onClick={() => go(nextInPath.id)}>
                Continue path · {nextInPath.title}
              </button>
            )}
            <ol className="list-decimal pl-6 mt-3">
              {path.steps.map((l) => (
                <li key={l.id} className="my-2">
                  <button onClick={() => go(l.id)}>
                    {l.title}
                    {notes.reviews[l.id]?.length ? ' · practised' : ''}
                  </button>
                </li>
              ))}
            </ol>
            <details>
              <summary>Check the project after trying it</summary>
              <p>{path.check}</p>
            </details>
          </div>
        )}
      </details>
      <details
        className="rounded-xl border border-slate-300 dark:border-slate-700 p-4"
        onToggle={(e) => setShowPatterns(e.currentTarget.open)}
      >
        <summary>Pattern workshops · 28 topics in Python, Java and JavaScript</summary>
        {showPatterns && (
          <Suspense fallback={<p role="status">Loading workshops…</p>}>
            <PatternLibrary />
          </Suspense>
        )}
      </details>
      <StudioLibrary navigate={navigate} />
      <InterviewHints />
      {temporary && <p role="status">Storage unavailable. Changes will last only while this page is open.</p>}
      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] items-start">
        <aside className={open ? '' : 'hidden lg:block'}>
          <label className="relative">
            <Search size={16} className="absolute left-3 top-3" />
            <input
              type="search"
              aria-label="Find a lesson"
              placeholder="Find a lesson"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 36 }}
            />
          </label>
          <select
            className="w-full mt-2"
            aria-label="Lesson list"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All lessons</option>
            <option value="saved">Bookmarks</option>
            <option value="due">Review due</option>
          </select>
          <nav aria-label="Beginner lessons" className="mt-3">
            {!matches.length && <p>No lessons match. Try a different filter.</p>}
            {matches.map((l) => (
              <button key={l.id} aria-current={l === lesson ? 'step' : undefined} onClick={() => go(l.id)}>
                <span className="font-mono text-xs">{String(lessons.indexOf(l) + 1).padStart(2, '0')}</span>
                {l.title}
                {notes.saved.includes(l.id) && <Bookmark size={14} aria-label="Saved" className="shrink-0" />}
              </button>
            ))}
          </nav>
        </aside>
        <article className="min-w-0 space-y-4" key={lesson.id}>
          {trail.length > 0 && (
            <button onClick={() => go(trail.at(-1)!, trail.slice(0, -1))}>
              <ChevronLeft size={16} />
              Return to {lessons.find((l) => l.id === trail.at(-1))?.title}
            </button>
          )}
          <section>
            <div className="flex justify-between items-center gap-2">
              <span className="kicker">
                {index < 14 ? 'Foundations' : 'Applied engineering'} · {index + 1} / {lessons.length}
              </span>
              <button
                aria-pressed={saved}
                onClick={() => update({ type: 'bookmark', id: lesson.id, save: !saved })}
              >
                <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
            <h2 ref={heading} tabIndex={-1}>
              {lesson.title}
            </h2>
            <p>{lesson.goal}</p>
            {lesson.requires.length ? (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <small>Review first</small>
                {lesson.requires.map((id) => (
                  <button key={id} onClick={() => go(id, [...trail, lesson.id])}>
                    {lessons.find((l) => l.id === id)?.title}
                  </button>
                ))}
              </div>
            ) : (
              <details>
                <summary>Find your starting point</summary>
                <p>New to programming? Start below. Otherwise choose the first task you cannot yet explain.</p>
                {['hello', 'loops', 'functions', 'binary', 'http', 'vectors'].map((id) => (
                  <button className="mb-2 mr-2" key={id} onClick={() => go(id)}>
                    {lessons.find((l) => l.id === id)?.goal}
                  </button>
                ))}
              </details>
            )}
            <div className="definition">
              <strong>{lesson.definition.term}</strong>
              <br />
              {lesson.definition.meaning}
            </div>
            <p>{lesson.why}</p>
            <details>
              <summary>Desi example</summary>
              <p>{lesson.desi}</p>
            </details>
          </section>
          <Walkthrough lesson={lesson} />
          {lesson.id === 'binary' && <SearchLab />}
          {lesson.id === 'sql' && <JoinLab />}
          {lesson.id === 'retry' && <RetryLab />}
          {lesson.id === 'vectors' && <VectorLab />}
          {['loops', 'choices', 'functions'].includes(lesson.id) && <CartLab />}
          <section>
            <h3>Check your understanding</h3>
            <details>
              <summary>How it works in more detail</summary>
              <p>{lesson.deeper}</p>
            </details>
            <details>
              <summary>Common mistake and fix</summary>
              <p>{lesson.debug}</p>
            </details>
            <QuickChecks id={lesson.id} />
            <p>
              <strong>Try it.</strong> {lesson.practice}
            </p>
            <p>
              <strong>Apply it elsewhere.</strong> {lesson.transfer}
            </p>
            <p>
              <strong>Recall.</strong> Close the example and explain “{lesson.definition.term}” in your own words.
              Then answer this again. {lesson.prediction}
            </p>
            <button
              disabled={history.length > 0 && !ready(lesson.id)}
              onClick={() => update({ type: 'practice', id: lesson.id, at: Date.now() })}
            >
              {history.length ? 'Record review' : 'I practised this'}
            </button>
            <div className="text-sm mt-2" role="status">
              {history.length
                ? next
                  ? 'Next review ' + new Date(next).toLocaleString()
                  : 'Five reviews recorded.'
                : 'Review on days 1, 3, 7, 14 and 30.'}{' '}
              Self-reported practice stays in this browser and does not award mastery.
            </div>
          </section>
          <section>
            <h3>Read the source</h3>
            <Project />
            <BookGuide />
            <a href={lesson.reading.url} target="_blank" rel="noreferrer">
              {lesson.reading.title} <ExternalLink size={14} className="inline" />
            </a>
            <p>{lesson.reading.guide}</p>
            <button onClick={() => navigate(lesson.view)}>
              Explore the related studio <ChevronRight size={16} />
            </button>
          </section>
          <div className="flex flex-wrap justify-between gap-2">
            <button disabled={!index} onClick={() => go(lessons[index - 1].id)}>
              <ChevronLeft size={16} />
              Previous
            </button>
            {path && nextInPath && nextInPath !== lesson && (
              <button onClick={() => go(nextInPath.id)}>Continue path · {nextInPath.title}</button>
            )}
            {index < lessons.length - 1 && (
              <button className="primary" onClick={() => go(lessons[index + 1].id)}>
                Next lesson <ChevronRight size={16} />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
