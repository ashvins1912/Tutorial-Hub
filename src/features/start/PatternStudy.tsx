import { useState } from 'react';
import type { LessonStageId } from '../../../shared/learningContract';
import { DSA28_PATTERNS } from '../../data/dsa28Patterns';
import { translations } from './patternLanguages';
import { exercises } from './patterns';

export function PatternStudy({ id, stage }: { id: string; stage: LessonStageId }) {
  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState<'python' | 'java' | 'javascript'>('python');
  const lesson = exercises[id];
  const pattern = DSA28_PATTERNS.find((p) => p.id === id);
  if (!pattern || !lesson) return null;
  const other = translations[id];
  const program = language === 'python' ? lesson.code : other[language];
  const output = language === 'python' ? lesson.output : (other.display ?? lesson.output);
  const run = {
    python: 'Save as example.py and run python3 example.py with Python 3.12.',
    java: 'Save as Main.java and run java Main.java with JDK 21. Execution starts inside main.',
    javascript:
      'Save as example.js and run node example.js with Node.js 22. Arrays use index 0 for the first item.',
  };
  return (
    <section className="p-5 rounded-xl border border-slate-300 dark:border-slate-700 space-y-3">
      <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">Guided example · Ungraded</div>
      <h3 className="text-lg font-semibold">{lesson.prompt}</h3>
      {stage === 'understand' && (
        <>
          <p>{pattern.mentalModel}</p>
          <p>Start with a sketch. {lesson.trace[0]}</p>
        </>
      )}
      {stage === 'visualize' && (
        <>
          <p>Predict the next state before advancing.</p>
          <p aria-live="polite">
            {step + 1} / {lesson.trace.length} · {lesson.trace[step]}
          </p>
          <div className="flex gap-3">
            {[
              [-1, 'Back'],
              [1, 'Next'],
              [-step, 'Restart'],
            ].map(([offset, label]) => (
              <button
                key={label}
                className="border rounded-lg p-2 disabled:opacity-40"
                disabled={!offset || step + Number(offset) < 0 || step + Number(offset) >= lesson.trace.length}
                onClick={() => setStep(step + Number(offset))}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      {stage === 'implement' && (
        <>
          <label>
            Example language{' '}
            <select
              className="bg-transparent border rounded p-1"
              value={language}
              onChange={(e) => setLanguage(e.target.value as typeof language)}
            >
              <option value="python">Python 3.12</option>
              <option value="java">Java 21</option>
              <option value="javascript">JavaScript</option>
            </select>
          </label>
          <p>{run[language]} Use a terminal in the folder where you saved the file.</p>
          {language === 'javascript' && program.includes('class Heap') && (
            <p>
              Read the example below the Heap class first. The class keeps the highest priority item at the top.
              The comparison function chooses which item comes first.
            </p>
          )}
          <pre className="overflow-auto bg-slate-950 text-slate-100 p-4 rounded-xl" tabIndex={0}>
            {program}
          </pre>
          <details>
            <summary>Check the output</summary>
            <pre>{output}</pre>
          </details>
        </>
      )}
      {stage === 'practice' && (
        <>
          <p>{lesson.mistake}</p>
          <p>Adapt the example, then try these related problems. Open the original for its constraints.</p>
          {pattern.problems.map((p) => (
            <details key={p.id}>
              <summary>
                {p.title} · {p.difficulty}
              </summary>
              <p>{p.keyIdea}</p>
              <a className="underline" target="_blank" rel="noreferrer" href={p.url}>
                Read the problem
              </a>
            </details>
          ))}
        </>
      )}
      {stage === 'master' && (
        <>
          <p>{lesson.transfer}</p>
          <p>
            Explain the rule you used, show one boundary case and repeat tomorrow without hints. This self-check
            does not award mastery.
          </p>
        </>
      )}
    </section>
  );
}
