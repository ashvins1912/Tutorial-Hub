import { lazy, Suspense, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { fieldName, type Collection, type Entry } from './catalog';
import { hrefFor, studios } from './navigation';
import { GuidedReading, Primer } from '../start/Primer';
import { aiGuides, studioPrimers } from '../start/guides';
import { interviewHints } from '../../../shared/interviewHints';
import { books } from '../start/books';

const Course = lazy(() =>
  import('../../components/CompleteDsaCourse').then((m) => ({ default: m.CompleteDsaCourse })),
);
const Roadmap = lazy(() =>
  import('../../components/CompleteDsaRoadmap').then((m) => ({ default: m.CompleteDsaRoadmap })),
);
const Practice = lazy(() => import('../start/InterviewPractice'));

const headings: Record<string, string> = {
  why: 'Why it matters',
  keyPoints: 'Key ideas',
  model: 'How to think about it',
  use: 'When to use it',
  steps: 'Step by step',
  internals: 'How it works',
  practice: 'Try it',
  question: 'Check your understanding',
  functionalReqs: 'Functional requirements',
  nonFunctionalReqs: 'Performance and reliability requirements',
  interviewQa: 'Interview questions',
  q: 'Question',
  a: 'Answer',
  mermaidHld: 'Architecture diagram source',
  whenItFails: 'When this breaks down',
  timeComplexity: 'Time cost',
  spaceComplexity: 'Memory cost',
};
const label = (key: string) => (Object.hasOwn(headings, key) ? headings[key] : fieldName(key));
const hidden =
  /^(id|slug|iconName|className|color|colorClass|accent|visualType|deepLink|order|x|y|categoryId)$/;
const solution =
  /^(answer|a|correct|correctIndex|correctOptionId|correctAnswer|solution|sampleAnswer|isCorrect|solutions|answerKey)$/i;
function fields(data: Record<string, unknown>) {
  return Object.entries(data).filter(
    ([k, v]) =>
      !hidden.test(k) && v != null && v !== '' && !(Array.isArray(v) && !v.length) && typeof v !== 'function',
  );
}
function inline(text: string) {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .map((s, i) =>
      s.startsWith('**') ? (
        <strong key={i}>{s.slice(2, -2)}</strong>
      ) : s.startsWith('`') ? (
        <code key={i}>{s.slice(1, -1)}</code>
      ) : (
        s
      ),
    );
}

// Use text nodes for curriculum data, including server-provided strings. Never evaluate a code sample.
export function Detail({ value, field }: { value: unknown; field: string }): ReactNode {
  if (value == null) return null;
  if (Array.isArray(value)) {
    return (
      <ol>
        {value.map((v, i) => (
          <li key={i}>
            <Detail value={v} field={field} />
          </li>
        ))}
      </ol>
    );
  }
  if (typeof value === 'object') {
    const row = value as Record<string, unknown>;
    return (
      <dl>
        {fields(row).map(([k, v]) => (
          <div key={k}>
            <dt>{label(k)}</dt>
            <dd>
              {solution.test(k) ? (
                <details>
                  <summary>Reveal {label(k).toLowerCase()}</summary>
                  <Detail value={v} field={k} />
                </details>
              ) : (
                <Detail value={v} field={k} />
              )}
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  const text = String(value);
  if (/^https?:\/\/[^\s]+$/.test(text))
    return (
      <a href={text} target="_blank" rel="noreferrer">
        {text} <ExternalLink size={14} className="inline" />
      </a>
    );
  if (
    /mermaid|code$|^(java|javascript|python|sql|typescript|cpp|template|pseudocode|command|ascii)$/i.test(
      field,
    ) &&
    text.includes('\n')
  )
    return (
      <pre tabIndex={0} aria-label={label(field)}>
        <code>{text}</code>
      </pre>
    );
  return <span className="whitespace-pre-line">{inline(text)}</span>;
}

function Reading({ entry, collection }: { entry: Entry; collection: Collection }) {
  if (collection.id === 'interviews') return <Practice slug={entry.id} hint={interviewHints[entry.id]} />;
  if (collection.id === 'masterbooks') {
    const book = books.find((b) => b.title === entry.title)!;
    return (
      <>
        <Primer id={book.primer} />
        <p>Page notes for the original PDF by @abhi_techhub. Select a page to read the full source.</p>
        <ol>
          {book.pages.map((p, i) => (
            <li key={i}>
              <a href={'/assets/aistudio/' + book.file + '#page=' + (i + 1)} target="_blank" rel="noreferrer">
                Page {i + 1}
              </a>{' '}
              · {p}
            </li>
          ))}
        </ol>
      </>
    );
  }
  if (typeof entry.data !== 'object' || entry.data === null) return <p>{entry.title}</p>;
  const row = entry.data as Record<string, unknown>;
  const parts = fields(row).filter(
    ([key, v]) => v !== entry.title && !['phaseId', 'moduleId', 'chapterId'].includes(key),
  );
  const lead = parts.filter(
    ([k, v]) =>
      typeof v !== 'object' && String(v).length < 72 && !solution.test(k) && !/url|link|code/i.test(k),
  );
  const sections = parts.filter((part) => !lead.includes(part));
  return (
    <>
      {lead.length > 0 && (
        <dl className="lib-facts">
          {lead.map(([key, v]) => (
            <div key={key}>
              <dt>{label(key)}</dt>
              <dd>{String(v)}</dd>
            </div>
          ))}
        </dl>
      )}
      {collection.view === 'ai-academy' ? (
        <GuidedReading entry={aiGuides[String(row.phase)]} />
      ) : (
        <Primer id={studioPrimers[collection.view]} />
      )}
      {sections.map(([k, v], i) => (
        <details key={k} open={!solution.test(k) && i < 3}>
          <summary>{solution.test(k) ? 'Reveal ' + label(k).toLowerCase() : label(k)}</summary>
          <div className="py-2">
            <Detail value={v} field={k} />
          </div>
        </details>
      ))}
    </>
  );
}

export function Reader({
  entry,
  collection,
  onChoose,
}: {
  entry: Entry;
  collection: Collection;
  onChoose: (id: string) => void;
}) {
  const { view, id, mode } = collection;
  const guided = id === 'basics';
  const nativeCourse = id === 'dsa-complete-lessons.lessons';
  const nativeMap = id === 'complete-dsa-roadmap.topics';
  const interactive = guided
    ? { view: 'start' as const, item: entry.id }
    : { view, mode, item: entry.id, shelf: id };
  return (
    <Suspense fallback={<p role="status">Loading study material…</p>}>
      {nativeCourse ? (
        <Course initialId={entry.id} onChoose={onChoose} />
      ) : nativeMap ? (
        <Roadmap initialId={entry.id} onChoose={onChoose} />
      ) : (
        <>
          <article className="lib-reading">
            <div className="lib-kicker">{collection.title}</div>
            <h1>{entry.title}</h1>
            <a className="lib-cta" href={hrefFor(interactive)} data-library>
              {guided ? 'Open guided lesson' : 'Open ' + studios[view][1]}
            </a>
            <Reading entry={entry} collection={collection} />
          </article>
        </>
      )}
    </Suspense>
  );
}
