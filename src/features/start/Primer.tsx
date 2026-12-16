import { useRef, useState } from 'react';
import { lessons } from './lessons';
import type { dsaGuides } from './guides';

/** Native dialog keeps the parent studio mounted, including unsaved lab state. */
export function Primer({ id }: { id: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [path, setPath] = useState<string[]>([]);
  const first = lessons.find((l) => l.id === id);
  const lesson = lessons.find((l) => l.id === path.at(-1)) ?? first;
  if (!first || !lesson) return null;
  return (
    <>
      <button
        type="button"
        className="text-sm text-sky-800 dark:text-sky-300 underline underline-offset-4"
        onClick={() => {
          setPath([]);
          dialog.current?.showModal();
        }}
      >
        Review first · {first.title}
      </button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,640px)] max-h-[85dvh] overflow-auto rounded-2xl bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100 backdrop:bg-slate-950/60"
        aria-label="Prerequisite lesson"
      >
        <div className="sticky top-0 flex justify-between bg-inherit p-4 border-b">
          <button
            type="button"
            disabled={!path.length}
            className="disabled:invisible"
            onClick={() => setPath(path.slice(0, -1))}
          >
            ← Previous topic
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            Return to studio ×
          </button>
        </div>
        <div className="p-5 space-y-4" aria-live="polite">
          <h2 className="text-xl font-bold">{lesson.title}</h2>
          {lesson.requires.map((key) => (
            <button
              type="button"
              key={key}
              className="underline mr-3 text-sm"
              onClick={() => {
                setPath([...path, key]);
                dialog.current?.scrollTo(0, 0);
              }}
            >
              Review {lessons.find((l) => l.id === key)?.title}
            </button>
          ))}
          <p>
            <strong>{lesson.definition.term}.</strong> {lesson.definition.meaning}
          </p>
          <p>{lesson.why}</p>
          <p>{lesson.example}</p>
          {lesson.frames.map(([line, detail], i) => (
            <p key={i}>
              <code className="whitespace-pre-wrap">{line}</code>
              <br />
              {detail}
            </p>
          ))}
          <p>{lesson.debug}</p>
          <a className="underline" href={lesson.reading.url} target="_blank" rel="noreferrer">
            {lesson.reading.title}
          </a>
          <p>{lesson.reading.guide}</p>
        </div>
      </dialog>
    </>
  );
}

export function GuidedReading({ entry }: { entry?: (typeof dsaGuides)[string] }) {
  if (!entry) return null;
  return (
    <div className="my-4 rounded-xl border border-teal-200 dark:border-teal-900 p-4 text-sm leading-relaxed space-y-2">
      <Primer id={entry.primer} />
      <p>{entry.example}</p>
      <p>
        <a className="underline font-semibold" href={entry.url} target="_blank" rel="noreferrer">
          {entry.title}
        </a>{' '}
        · {entry.guide}
      </p>
    </div>
  );
}
