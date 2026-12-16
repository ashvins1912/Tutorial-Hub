import { useState, lazy, Suspense } from 'react';
import { MASTER_INTERVIEW_PROBLEM_ADDITIONS as questions } from '../../../shared/masterInterviewInventory';
import { interviewHints } from '../../../shared/interviewHints';
import { dsaGuides } from './guides';
import { GuidedReading } from './Primer';

const InterviewPractice = lazy(() => import('./InterviewPractice'));
const topics = new Map(questions.map((q) => [q.topicId, q.topic]));
const related: Record<string, string> = {
  'two-pointers': 'two-pointers-window',
  'sliding-window': 'two-pointers-window',
  hashing: 'hash-map',
  'linked-lists': 'linked-list',
  'stack-queue': 'stacks-queues',
  'binary-trees': 'binary-tree',
  heaps: 'heap',
  trie: 'strings',
  intervals: 'sorting-algorithms',
  'prefix-sum': 'arrays',
  sorting: 'sorting-algorithms',
  'advanced-data-structures': 'hash-map',
  mathematics: 'foundation',
};

function PracticeQuestion({ slug, title }: { slug: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="py-2 border-t border-slate-200 dark:border-slate-700"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className="cursor-pointer">{title}</summary>
      {open && (
        <Suspense fallback={<p role="status">Loading example…</p>}>
          <InterviewPractice slug={slug} hint={interviewHints[slug]} />
        </Suspense>
      )}
    </details>
  );
}

export function InterviewHints() {
  const [topic, setTopic] = useState('arrays');
  const [query, setQuery] = useState('');
  const matches = questions.filter(
    (q) => q.topicId === topic && q.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <details className="rounded-xl border border-slate-300 dark:border-slate-700 p-4 text-sm">
      <summary className="cursor-pointer font-semibold">
        Python practice for {questions.length} interview questions · {topics.size} topics
      </summary>
      <p className="my-3">
        Choose a topic, then open a question. Each practice version has its own inputs, a hint, checks and a
        recorded Python walkthrough. Official judge constraints and accepted submissions require separate
        verification.
      </p>
      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Practice topic"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            setQuery('');
          }}
          className="max-w-full rounded border p-2 dark:bg-slate-900"
        >
          {[...topics].map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <input
          type="search"
          className="min-w-0 rounded border p-2"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter these questions"
          aria-label="Filter by question title"
        />
      </div>
      <GuidedReading entry={dsaGuides[related[topic] ?? topic]} />
      {!matches.length && <p>No question matches this filter.</p>}
      {matches.map((q) => (
        <PracticeQuestion key={q.slug} slug={q.slug} title={q.title} />
      ))}
    </details>
  );
}
