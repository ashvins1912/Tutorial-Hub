import { useMemo, useState } from 'react';
import { ArrowRight, BrainCircuit, BookOpen, Code2, Database, Network, Search, Workflow } from 'lucide-react';
import { useContentBootstrapStore } from '../../store/useContentBootstrapStore';
import { buildLibrary, type Collection } from './catalog';
import {
  hrefFor,
  subjects,
  studios,
  systemModes,
  aiModes,
  bankModes,
  type Destination,
  type Subject,
  type Studio,
} from './navigation';
import { Reader } from './Reader';
import './library.css';

const icons = {
  dsa: Workflow,
  design: Network,
  ai: BrainCircuit,
  software: Code2,
  infrastructure: Database,
  revision: BookOpen,
};
const titles = Object.keys(subjects) as Subject[];
const views = Object.keys(studios) as Studio[];
const modes = { 'system-design': systemModes, 'ai-engineering': aiModes, roadmap: bankModes };
type Props = { location: Destination; visit: (next: Destination, replace?: boolean) => void };

function OpenStudios({ subject, query }: { subject?: Subject; query: string }) {
  const links = views.filter(
    (v) =>
      (!subject || studios[v][0] === subject) &&
      (!query || (studios[v][1] + ' ' + v).toLowerCase().includes(query)),
  );
  if (!links.length) return null;
  return (
    <section className="lib-block">
      <h2>Interactive studios</h2>
      <div className="lib-chips">
        {links.map((view) => (
          <a key={view} data-library href={hrefFor({ view })}>
            {studios[view][1]} <ArrowRight size={14} />
          </a>
        ))}
      </div>
      {subject &&
        !query &&
        Object.entries(modes).map(
          ([v, tabs]) =>
            studios[v as Studio][0] === subject && (
              <details key={v}>
                <summary>
                  {studios[v as Studio][1]} · {Object.keys(tabs).length} sections
                </summary>
                <div className="lib-chips">
                  {Object.entries(tabs).map(([mode, label]) => (
                    <a key={mode} data-library href={hrefFor({ view: v as Studio, mode })}>
                      {label}
                    </a>
                  ))}
                </div>
              </details>
            ),
        )}
    </section>
  );
}

function Cards({ all }: { all: Collection[] }) {
  return (
    <div className="lib-cards">
      {titles.map((key) => {
        const Icon = icons[key];
        const [name, description] = subjects[key];
        return (
          <a key={key} href={hrefFor({ subject: key })} data-library aria-label={name}>
            <span className="flex items-center justify-between">
              <Icon className="lib-icon" size={37} />
              <ArrowRight size={19} />
            </span>
            <h2>{name}</h2>
            <p>{description}</p>
            <strong>
              {all.filter((c) => c.subject === key).length} collections ·{' '}
              {views.filter((v) => studios[v][0] === key).length} studios
            </strong>
          </a>
        );
      })}
    </div>
  );
}

function List({ collections, location }: { collections: Collection[]; location: Destination }) {
  const [limit, setLimit] = useState(36);
  const query = location.q?.trim().toLowerCase() ?? '';
  const rows = useMemo(() => {
    const tokens = query.split(/\s+/);
    return collections
      .flatMap((c) => c.entries.map((e) => ({ c, e })))
      .filter(({ c, e }) => {
        const text = (
          e.title +
          ' ' +
          e.subtitle +
          ' ' +
          c.title +
          ' ' +
          subjects[c.subject][0] +
          ' ' +
          e.id +
          ' ' +
          c.id +
          ' ' +
          ((e.data as { module?: string })?.module ?? '')
        ).toLowerCase();
        return tokens.every((token) => text.includes(token));
      })
      .sort(
        (a, b) =>
          Number(b.e.title.toLowerCase().includes(query)) - Number(a.e.title.toLowerCase().includes(query)),
      );
  }, [collections, query]);
  return (
    <section className="lib-block">
      <h2 aria-live="polite">
        {rows.length} {rows.length === 1 ? 'entry' : 'entries'}
      </h2>
      {rows.length === 0 && (
        <p>
          Try a shorter search or{' '}
          <a data-library href={hrefFor({})}>
            browse all subjects
          </a>
          .
        </p>
      )}
      <div className="lib-list">
        {rows.slice(0, limit).map(({ c, e }) => (
          <a
            key={c.id + ':' + e.id}
            data-library
            href={hrefFor({ subject: c.subject, shelf: c.id, item: e.id, q: location.q })}
          >
            <div>
              <small>{c.title}</small>
              <h3>{e.title}</h3>
              {e.subtitle && <p>{e.subtitle}</p>}
            </div>
            <ArrowRight size={18} />
          </a>
        ))}
      </div>
      {limit < rows.length && (
        <button type="button" className="lib-cta" onClick={() => setLimit(limit + 36)}>
          Show more · {rows.length - limit} remaining
        </button>
      )}
    </section>
  );
}

export default function Library({ location, visit }: Props) {
  const hydrated = useContentBootstrapStore((s) => s.bundles);
  const all = useMemo(() => buildLibrary(hydrated), [hydrated]);
  const shelf = all.find((c) => c.id === location.shelf);
  const subject = shelf?.subject ?? location.subject;
  const selected = shelf?.entries.find((e) => e.id === location.item);
  const index = selected ? shelf!.entries.indexOf(selected) : -1;
  const filtered = useMemo(
    () => (shelf ? [shelf] : all.filter((c) => !subject || c.subject === subject)),
    [all, subject, shelf],
  );
  const q = location.q || '';
  const home = !subject && !shelf;
  const invalid = (location.shelf && !shelf) || (location.item && !selected);
  return (
    <div className="lib">
      {!home && (
        <nav className="lib-trail" aria-label="Library path">
          <a data-library href={hrefFor({})}>
            Library
          </a>
          {subject && (
            <a data-library href={hrefFor({ subject })}>
              {subjects[subject][0]}
            </a>
          )}
          {shelf && (
            <a data-library href={hrefFor({ subject, shelf: shelf.id })}>
              {shelf.title}
            </a>
          )}
        </nav>
      )}
      {invalid && <p role="status">This entry is unavailable. Choose a current item from the library.</p>}
      {selected && shelf ? (
        <div key={shelf.id + ':' + selected.id}>
          <div className="lib-pager">
            {index > 0 ? (
              <a data-library href={hrefFor({ ...location, item: shelf.entries[index - 1].id })}>
                ← Previous
              </a>
            ) : (
              <span />
            )}
            <small>
              {index + 1} of {shelf.entries.length}
            </small>
            {index + 1 < shelf.entries.length ? (
              <a data-library href={hrefFor({ ...location, item: shelf.entries[index + 1].id })}>
                Next →
              </a>
            ) : (
              <span />
            )}
          </div>
          <Reader entry={selected} collection={shelf} onChoose={(item) => visit({ ...location, item })} />
        </div>
      ) : (
        <>
          <div className="lib-header">
            <div className="lib-kicker">Tutorial Hub · Version 2</div>
            <h1>{shelf?.title ?? (subject ? subjects[subject][0] : 'Learning library')}</h1>
            <p>{subject ? subjects[subject][1] : 'Choose a subject, open a lab or start with the basics.'}</p>
            <div className="lib-search">
              <label>
                <Search size={18} aria-hidden="true" />
                <input
                  aria-label="Search the library"
                  type="search"
                  value={q}
                  placeholder={
                    home ? 'Search topics, lessons and problems' : 'Search this collection or subject'
                  }
                  onChange={(e) => visit({ ...location, item: undefined, q: e.target.value }, true)}
                />
              </label>
              <a data-library href={hrefFor({ view: 'start' })}>
                <BookOpen size={17} /> Guided study <ArrowRight size={16} />
              </a>
            </div>
          </div>
          {home && !q.trim() && <Cards all={all} />}
          {shelf || q.trim() ? (
            <List key={(shelf?.id ?? '') + q} collections={filtered} location={location} />
          ) : (
            subject && (
              <section className="lib-block">
                <h2>Study collections</h2>
                <div className="lib-shelves">
                  {filtered.map((c) => (
                    <a key={c.id} href={hrefFor({ subject, shelf: c.id })} data-library>
                      <span>{c.title}</span>
                      <small>{c.entries.length}</small>
                    </a>
                  ))}
                </div>
              </section>
            )
          )}
          {!shelf && <OpenStudios subject={subject} query={q.trim().toLowerCase()} />}
        </>
      )}
    </div>
  );
}
