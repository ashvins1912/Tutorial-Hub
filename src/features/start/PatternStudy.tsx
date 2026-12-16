import { WorkshopCheck } from './WorkshopCheck';
import { useEffect, useState } from 'react';
import type { LessonStageId } from '../../../shared/learningContract';
import { DSA28_PATTERNS } from '../../data/dsa28Patterns';
import { translations } from './patternLanguages';
import { workshops, type Challenge } from './workshops';
import { GuidedReading } from './Primer';
import { dsaGuides } from './guides';
import { exercises } from './patterns';

export function PatternStudy({ id, stage }: { id: string; stage: LessonStageId }) {
  const [trace, setTrace] = useState(0);
  const workshop = workshops[id];
  const [language, setLanguage] = useState<'python' | 'java' | 'javascript'>('python');
  const lesson = exercises[id];
  const pattern = DSA28_PATTERNS.find((p) => p.id === id);
  if (!pattern || !lesson || !workshop) return null;
  const traces = [lesson.trace, ...workshop.traces];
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
      <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">
        Guided example · Self-study
      </div>
      <h3 className="text-lg font-semibold">{lesson.prompt}</h3>
      {stage === 'understand' && (
        <>
          <p>{pattern.mentalModel}</p>
          <h4 className="font-semibold">Where this idea helps</h4>
          {workshop.concepts.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <GuidedReading entry={dsaGuides[workshop.reading]} />
        </>
      )}
      {stage === 'visualize' && (
        <>
          <label>
            Choose a walkthrough{' '}
            <select
              className="border rounded p-1 max-w-full dark:bg-slate-900"
              value={trace}
              onChange={(e) => setTrace(Number(e.target.value))}
            >
              <option value={0}>Worked example</option>
              <option value={1}>Variation 1</option>
              <option value={2}>Variation 2</option>
            </select>
          </label>
          <TraceSteps key={trace} steps={traces[trace]} />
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
          <h4 className="font-semibold">Compare the approaches</h4>
          <p>Estimate the work and memory first. Let n stand for the number of inputs unless specified.</p>
          {workshop.comparisons.map((text, i) => (
            <details key={text}>
              <summary className="cursor-pointer">Comparison {i + 1}</summary>
              <p>{text}</p>
            </details>
          ))}
          <p>{run[language]} Use a terminal in the folder where you saved the file.</p>
          {language === 'javascript' && program.includes('class Heap') && (
            <p>
              Read the example below the Heap class first. The class keeps the highest priority item at the
              top. The comparison function chooses which item comes first.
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
          <h4 className="font-semibold">Test two boundary cases</h4>
          {workshop.edges.map((item) => (
            <ChallengeCard key={item[0]} item={item} />
          ))}
          <h4 className="font-semibold">Debug the example</h4>
          <ChallengeCard item={workshop.debug} />
          <details>
            <summary className="cursor-pointer">Check the assumption in the code</summary>
            <p>{lesson.mistake}</p>
          </details>
          <h4 className="font-semibold">Combine techniques</h4>
          <ChallengeCard item={workshop.mixed} />
          <p>Adapt the example, then try these related problems. Open the original for its constraints.</p>
          {pattern.problems.map((p) => (
            <details key={p.id}>
              <summary>
                {p.title} · {p.difficulty}
              </summary>
              <details>
                <summary className="cursor-pointer">Show a hint</summary>
                <p>{p.keyIdea}</p>
              </details>
              <a className="underline" target="_blank" rel="noreferrer" href={p.url}>
                Read the problem
              </a>
            </details>
          ))}
        </>
      )}
      {stage === 'master' && (
        <>
          <h4 className="font-semibold">Try a new variation without hints</h4>
          <ChallengeCard item={[lesson.transfer, workshop.reflection]} />
          <p>
            Explain the rule you used, show one boundary case and repeat tomorrow without hints. This
            self-check does not award mastery.
          </p>
          <WorkshopCheck key={id} id={id} />
        </>
      )}
    </section>
  );
}

function ChallengeCard({ item: [question, answer] }: { item: Challenge }) {
  return (
    <details className="rounded-lg border border-slate-300 dark:border-slate-700 p-3">
      <summary className="cursor-pointer">{question}</summary>
      <p className="mt-2">{answer}</p>
    </details>
  );
}

function TraceSteps({ steps }: { steps: string[] }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(5000);
  const last = steps.length - 1;
  useEffect(() => {
    if (!playing) return;
    if (step === last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((n) => n + 1), delay);
    return () => clearTimeout(timer);
  }, [delay, step, last, playing]);
  function move(to: number) {
    setPlaying(false);
    setStep(to);
  }
  return (
    <>
      <p>Predict what changes before moving forward.</p>
      <p aria-live="polite" aria-atomic="true">
        {step + 1} / {steps.length} · {steps[step]}
      </p>
      <div className="flex flex-wrap gap-2 items-center">
        <button
          type="button"
          className="border rounded-lg p-2 disabled:opacity-40"
          disabled={!step}
          onClick={() => move(step - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className="border rounded-lg p-2 disabled:opacity-40"
          disabled={step === last}
          onClick={() => move(step + 1)}
        >
          Next
        </button>
        <button
          type="button"
          className="border rounded-lg p-2 disabled:opacity-40"
          disabled={step === last}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="border rounded-lg p-2" onClick={() => move(0)}>
          Restart
        </button>
        <select
          aria-label="Seconds per step"
          className="border rounded p-2 dark:bg-slate-900"
          value={delay}
          onChange={(e) => setDelay(Number(e.target.value))}
        >
          <option value={2500}>2.5 s</option>
          <option value={5000}>5 s</option>
          <option value={10000}>10 s</option>
        </select>
      </div>
      <details>
        <summary className="cursor-pointer">Read all steps</summary>
        <ol className="list-decimal pl-6">
          {steps.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ol>
      </details>
    </>
  );
}

const stages = ['understand', 'visualize', 'implement', 'practice', 'master'] as const;
export default function PatternLibrary() {
  const [topic, setTopic] = useState(DSA28_PATTERNS[0].id);
  const [stage, setStage] = useState<LessonStageId>('understand');
  return (
    <div className="mt-4 space-y-4">
      <p>
        Choose a pattern and start with the first stage. Open Master for a scored practice round and a
        suggested review date.
      </p>
      <label>
        Pattern
        <select
          aria-label="Pattern"
          className="max-w-full"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            setStage('understand');
          }}
        >
          {DSA28_PATTERNS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.number}. {p.title}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Workshop stage">
        {stages.map((id, i) => (
          <button type="button" key={id} aria-pressed={id === stage} onClick={() => setStage(id)}>
            {i + 1}. {id[0].toUpperCase() + id.slice(1)}
          </button>
        ))}
      </div>
      <PatternStudy key={topic + stage} id={topic} stage={stage} />
    </div>
  );
}
