import { useState } from 'react';
import { activities, type Studio } from './studioActivities';
import { studioPrimers } from './guides';
import { Primer } from './Primer';

function Activity({ studio }: { studio: Studio }) {
  const [title, concept, exercise, answer, change, source, url, reading] = activities[studio];
  return (
    <div className="my-3 space-y-3 leading-relaxed">
      <h3 className="font-semibold">{title}</h3>
      <p>{concept}</p>
      <p>
        <b>Try it</b> · {exercise}
      </p>
      <details className="border-l-4 pl-4 border-teal-600">
        <summary className="cursor-pointer font-semibold">Compare your reasoning</summary>
        <p>{answer}</p>
        <p>
          <b>Change one condition</b> · {change}
        </p>
      </details>
      <p>
        <a href={url} className="underline" target="_blank" rel="noreferrer">
          {source}
        </a>{' '}
        · {reading}
      </p>
    </div>
  );
}

export function StudioIntroduction({ studio }: { studio: Studio }) {
  return (
    <div className="mb-3 text-sm">
      <Primer id={studioPrimers[studio]} />
      <details className="mt-2">
        <summary className="cursor-pointer font-medium text-teal-800 dark:text-teal-300">
          First exercise · {activities[studio][0]}
        </summary>
        <Activity studio={studio} />
      </details>
    </div>
  );
}

const studios = Object.keys(activities) as Studio[];
export function StudioLibrary({ navigate }: { navigate: (view: Studio) => void }) {
  const [studio, setStudio] = useState(studios[0]);
  return (
    <details className="rounded-xl border border-slate-300 dark:border-slate-700 p-4">
      <summary>First exercises · {studios.length} studios</summary>
      <label className="mt-4">
        Choose a studio
        <select
          value={studio}
          className="block max-w-full mt-1"
          onChange={(e) => setStudio(e.target.value as Studio)}
        >
          {studios.map((id) => (
            <option key={id} value={id}>
              {id.replaceAll('-', ' ')} · {activities[id][0]}
            </option>
          ))}
        </select>
      </label>
      <div key={studio} className="mt-4">
        <Primer id={studioPrimers[studio]} />
        <Activity studio={studio} />
        <button type="button" onClick={() => navigate(studio)}>
          Open {studio.replaceAll('-', ' ')} studio
        </button>
      </div>
    </details>
  );
}
