import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, Search } from 'lucide-react';
import {
  GUIDE_CALLOUT_NOTES,
  SENIOR_MASTERY_GUIDE,
  filterRealWorldApps,
} from '../../data/seniorMasteryGuide';
import { GuideCodeBlock } from './GuideCodeBlock';
import {
  PLAIN_SYSTEM_ACRONYMS,
  SD_WRITER_LENSES,
  getSystemDesignTopicLensNote,
} from '../../data/teachingReferenceLenses';

interface SystemDesignMasterySectionProps {
  mode: 'core' | 'apps';
  masteredSdTopics: Record<string, boolean>;
  onToggleSdTopicMastered: (id: string) => void;
  requestedAppId?: string | null;
}

export function SystemDesignMasterySection({
  mode,
  masteredSdTopics,
  onToggleSdTopicMastered,
  requestedAppId,
}: SystemDesignMasterySectionProps) {
  const sd = SENIOR_MASTERY_GUIDE.systemDesign;
  const [selectedCoreId, setSelectedCoreId] = useState(sd.coreTopics[0]?.id ?? '');
  const [openCoreProbes, setOpenCoreProbes] = useState<Record<string, boolean>>({});
  const [showAcronyms, setShowAcronyms] = useState(false);
  const [appQuery, setAppQuery] = useState('');
  const [selectedAppId, setSelectedAppId] = useState(sd.realWorldApps[0]?.id ?? '');
  const [openAppQA, setOpenAppQA] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!requestedAppId) return;
    if (sd.realWorldApps.some((a) => a.id === requestedAppId)) {
      setAppQuery('');
      setSelectedAppId(requestedAppId);
    }
  }, [requestedAppId, sd.realWorldApps]);

  const filteredApps = useMemo(
    () => filterRealWorldApps(sd.realWorldApps, appQuery),
    [sd.realWorldApps, appQuery]
  );

  const activeCore = sd.coreTopics.find((t) => t.id === selectedCoreId) ?? sd.coreTopics[0];
  const activeApp =
    filteredApps.find((a) => a.id === selectedAppId) ?? filteredApps[0] ?? sd.realWorldApps[0];

  if (mode === 'apps') {
    return (
      <div className="space-y-6 min-w-0">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {sd.realWorldApps.length} Real-World System Design Architectures ({filteredApps.length} / {sd.realWorldApps.length})
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Requirements, back-of-the-envelope estimates, architecture diagrams, data models, deep dives, and interview Q&amp;As.
              </p>
            </div>
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="sm-sd-apps-search" className="sr-only">
                Filter real-world system design architectures
              </label>
              <input
                id="sm-sd-apps-search"
                type="search"
                value={appQuery}
                onChange={(e) => setAppQuery(e.target.value)}
                placeholder="Filter systems (e.g. Uber, WhatsApp, Stripe, Kafka, Ticketmaster)..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              />
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No architectures match &ldquo;{appQuery}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filteredApps.map((app) => {
                const isActive = app.id === activeApp?.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedAppId(app.id)}
                    aria-pressed={isActive}
                    className={`text-left rounded-lg border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      isActive
                        ? 'border-sky-600 dark:border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {String(app.order).padStart(2, '0')} · {app.domain} · {app.difficulty}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {app.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {activeApp && (
          <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0">
            <div className="space-y-1 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">Architecture #{activeApp.order}</span>
                <span aria-hidden="true">·</span>
                <span>{activeApp.domain}</span>
                <span aria-hidden="true">·</span>
                <span>{activeApp.difficulty}</span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {activeApp.name}
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Requirements &amp; Scale Goals
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {activeApp.requirements}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1.5">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Back-of-the-Envelope Estimation
                </h4>
                <p className="text-sm font-mono tabular-nums text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {activeApp.estimation}
                </p>
              </div>
            </div>

            <GuideCodeBlock
              code={activeApp.architecture}
              label="High-Level Architecture Diagram"
              language="diagram"
            />
            <GuideCodeBlock
              code={activeApp.dataModel}
              label="Data Model & Partitioning"
              language={/\b(SELECT|CREATE|TABLE|INDEX|PRIMARY KEY|PostgreSQL|MySQL|SQL|ENUM)\b/i.test(activeApp.dataModel) ? 'sql' : 'text'}
            />

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Production Deep Dives
              </h4>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeApp.deepDive.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Interviewer Probes &amp; Strong Answers ({activeApp.interviewQA.length})
              </h4>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
                {activeApp.interviewQA.map((qa, idx) => {
                  const key = `${activeApp.id}-${idx}`;
                  const open = Boolean(openAppQA[key]);
                  return (
                    <div key={key}>
                      <button
                        type="button"
                        onClick={() => setOpenAppQA((prev) => ({ ...prev, [key]: !prev[key] }))}
                        aria-expanded={open}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                      >
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {qa.q}
                        </span>
                        {open ? (
                          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                      {open && (
                        <div className="px-4 pb-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {qa.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </article>
        )}
      </div>
    );
  }

  // mode === 'core'
  const coreMastered = activeCore ? Boolean(masteredSdTopics[activeCore.id]) : false;

  return (
    <div className="space-y-6 min-w-0">
      {/* 45-Min Playbook */}
      <section className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-5 space-y-1.5">
        <h2 className="text-base font-semibold text-sky-900 dark:text-sky-200">
          {GUIDE_CALLOUT_NOTES.systemDesignIntro.title}
        </h2>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          {GUIDE_CALLOUT_NOTES.systemDesignIntro.body}
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          6-Stage 45-Minute Interview Framework
        </h3>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Stage
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                  Time
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  What to Do
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Say Out Loud
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sd.interviewFramework.map((row) => (
                <tr key={row.step}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                    {row.step}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-sky-700 dark:text-sky-400 whitespace-nowrap">
                    {row.time}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.whatToDo}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 italic">
                    {row.sayOutLoud}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 12 Core Building Blocks Selector */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {sd.coreTopics.length} Core System Design Building Blocks
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {Object.values(masteredSdTopics).filter(Boolean).length} / {sd.coreTopics.length} mastered
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {sd.coreTopics.map((topic) => {
            const isActive = topic.id === activeCore?.id;
            const done = Boolean(masteredSdTopics[topic.id]);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedCoreId(topic.id)}
                aria-pressed={isActive}
                className={`text-left rounded-lg border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? 'border-sky-600 dark:border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {String(topic.order).padStart(2, '0')} · {topic.category}
                  </span>
                  {done && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">Done</span>
                  )}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                  {topic.shortTitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Core Building Block Deep Dive */}
      {activeCore && (
        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Building Block {activeCore.order} of {sd.coreTopics.length} · {activeCore.category}
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {activeCore.title}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeCore.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleSdTopicMastered(activeCore.id)}
              aria-pressed={coreMastered}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 self-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                coreMastered
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400'
              }`}
            >
              {coreMastered ? (
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Circle className="w-4 h-4" aria-hidden="true" />
              )}
              {coreMastered ? 'Mastered' : 'Mark Mastered'}
            </button>
          </div>

          <GuideCodeBlock code={activeCore.diagram} label="Architecture Diagram" language="diagram" />

          {(() => {
            const sdLens = getSystemDesignTopicLensNote(activeCore.id);
            if (!sdLens) return null;
            return (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 max-w-[70ch]">
                    <div className="text-xs font-mono font-semibold text-sky-700 dark:text-sky-400">
                      PLAIN-ENGLISH SUMMARY &amp; 4-WRITER LENSES
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-7">
                      {sdLens.plainTranslation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAcronyms((v) => !v)}
                    aria-expanded={showAcronyms}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 transition-colors shrink-0"
                  >
                    {showAcronyms ? 'Hide Acronym Glossary' : 'Plain Acronym Glossary'}
                    {showAcronyms ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="border-l-2 border-slate-300 dark:border-slate-700 pl-3.5 space-y-0.5">
                    <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                      Alex Xu · System Design Interview, Vol. 1
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-6">{sdLens.scopeAndFlow}</p>
                  </div>
                  <div className="border-l-2 border-slate-300 dark:border-slate-700 pl-3.5 space-y-0.5">
                    <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                      Roberto Vitillo · Distributed Systems
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-6">{sdLens.failureAssumption}</p>
                  </div>
                  <div className="border-l-2 border-slate-300 dark:border-slate-700 pl-3.5 space-y-0.5">
                    <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                      Martin Kleppmann · Data-Intensive Apps
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-6">{sdLens.dataGuarantee}</p>
                  </div>
                  <div className="border-l-2 border-slate-300 dark:border-slate-700 pl-3.5 space-y-0.5">
                    <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                      Gaurav Sen · Stepwise Design
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-6">{sdLens.interviewOrder}</p>
                  </div>
                </div>

                {showAcronyms && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Common Acronyms in Simple Words ({SD_WRITER_LENSES.length} reference lenses · {PLAIN_SYSTEM_ACRONYMS.length} terms)
                    </div>
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                      {PLAIN_SYSTEM_ACRONYMS.map((entry) => (
                        <div key={entry.term} className="space-y-0.5">
                          <dt className="font-semibold text-slate-900 dark:text-slate-100">
                            {entry.term}{' '}
                            <span className="font-normal text-slate-500 dark:text-slate-400">
                              ({entry.fullName})
                            </span>
                          </dt>
                          <dd className="text-slate-700 dark:text-slate-300 leading-5">
                            {entry.plainMeaning}{' '}
                            <span className="text-slate-500 dark:text-slate-400">
                              Ex: {entry.simpleExample}
                            </span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            );
          })()}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">What It Is</h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeCore.whatIs}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Why It Is Used (Engineering Problem Solved)
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeCore.whyUsed}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                When to Use (and When Not to Over-Engineer)
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeCore.whenToUse}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                How It Works Internally
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeCore.howItWorks}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/30 p-4 space-y-1">
            <h4 className="text-sm font-semibold text-sky-900 dark:text-sky-200">
              10-Year Architectural Reasoning &amp; Tradeoffs
            </h4>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {activeCore.reasoning}
            </p>
          </div>

          <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-1">
            <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
              Production Failure Modes &amp; Mitigations
            </h4>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {activeCore.failureModes}
            </p>
          </div>

          {/* Sub-concepts */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Sub-Concepts &amp; Rules of Thumb ({activeCore.subConcepts.length})
            </h4>
            <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Concept
                    </th>
                    <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Mechanics
                    </th>
                    <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Rule of Thumb
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {activeCore.subConcepts.map((sc) => (
                    <tr key={sc.name}>
                      <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {sc.name}
                      </td>
                      <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                        {sc.mechanics}
                      </td>
                      <td className="py-2 px-3 text-sky-800 dark:text-sky-300">
                        {sc.ruleOfThumb}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Worked Example
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {activeCore.workedExample}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-1.5">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Real-World Production Example
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeCore.realWorld}
              </p>
              <h5 className="text-xs font-semibold text-slate-500 dark:text-slate-400 pt-2">
                Key Points
              </h5>
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {activeCore.keyPoints.map((kp) => (
                  <li key={kp}>{kp}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interview Probes */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Interview Probes ({activeCore.interviewProbes.length})
            </h4>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
              {activeCore.interviewProbes.map((probe, idx) => {
                const key = `${activeCore.id}-${idx}`;
                const open = Boolean(openCoreProbes[key]);
                return (
                  <div key={key}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenCoreProbes((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                      aria-expanded={open}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500"
                    >
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {probe.q}
                      </span>
                      {open ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                    {open && (
                      <div className="px-4 pb-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {probe.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      )}

      {/* Tradeoff Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Architecture Tradeoff Matrix ({sd.tradeoffMatrix.length})
        </h3>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Decision
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Option A
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Option B
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sd.tradeoffMatrix.map((row) => (
                <tr key={row.decision}>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.decision}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.optionA}</td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.optionB}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Estimation Formulas & Reference Numbers */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Back-of-the-Envelope Estimation Formulas ({sd.estimationFormulas.length})
          </h3>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Metric
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Formula
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Example
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {sd.estimationFormulas.map((row) => (
                  <tr key={row.metric}>
                    <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.metric}
                    </td>
                    <td className="py-2 px-3 font-mono text-sky-700 dark:text-sky-400">
                      {row.formula}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Latency &amp; Scale Reference Numbers ({sd.estimationNumbers.length})
          </h3>
          <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Metric
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                    Value
                  </th>
                  <th className="py-2 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                    Usage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {sd.estimationNumbers.map((row) => (
                  <tr key={row.metric}>
                    <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100">
                      {row.metric}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.value}
                    </td>
                    <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{row.usage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 10 Senior Red Flags */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 min-w-0">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Senior Red Flags to Avoid ({sd.seniorRedFlags.length})
        </h3>
        <div className="overflow-x-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Mistake
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Why It Fails
                </th>
                <th className="py-2.5 px-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                  Say Instead
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sd.seniorRedFlags.map((row) => (
                <tr key={row.mistake}>
                  <td className="py-2.5 px-3 font-medium text-rose-700 dark:text-rose-400">
                    {row.mistake}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{row.whyFails}</td>
                  <td className="py-2.5 px-3 font-medium text-emerald-800 dark:text-emerald-300">
                    {row.sayInstead}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
