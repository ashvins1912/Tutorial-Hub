import { useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown, ChevronUp, Code2 } from 'lucide-react';
import { usePatternForgeStore } from '../../store/usePatternForgeStore';
import type { GuideSdRealWorldApp, GuideTopic } from '../../data/seniorMasteryGuide';
import {
  getGuideProblemCount,
  navigateToSeniorGuideTarget,
} from '../../data/seniorGuideCrossLinks';
import { GuideCodeBlock } from '../../features/senior-mastery/GuideCodeBlock';

interface TopicEnhancementProps {
  topic: GuideTopic;
  contextLabel?: string;
}

/**
 * Compact inline enhancement panel that brings the HTML-sourced DSA guide
 * (mental model, signal clues, reusable Java template, Top-450 problem count)
 * straight into existing Curriculum & 28-Pattern views without adding a new page.
 */
export function SeniorGuideTopicBanner({ topic, contextLabel }: TopicEnhancementProps) {
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);
  const [showTemplate, setShowTemplate] = useState(false);
  const problemCount = getGuideProblemCount(topic.id);

  return (
    <aside
      aria-label={`Senior Mastery Guide enhancement for ${topic.title}`}
      className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-sky-800 dark:text-sky-300">
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold">
              {contextLabel ?? 'Enhanced from Senior Mastery Guide'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{topic.shortTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{problemCount} Top-450 problems</span>
            <span aria-hidden="true">·</span>
            <span>{topic.week}</span>
          </div>
          <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
            <strong className="font-semibold">Mental model:</strong> {topic.mentalModel}
          </p>
          {topic.indications.length > 0 && (
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong className="font-semibold text-slate-700 dark:text-slate-300">
                Interview signals:
              </strong>{' '}
              {topic.indications.slice(0, 3).join(' · ')}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowTemplate((prev) => !prev)}
            aria-expanded={showTemplate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 dark:border-sky-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-900 dark:text-sky-200 hover:border-sky-500 transition-colors whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{showTemplate ? 'Hide Java Template' : 'Java Template'}</span>
            {showTemplate ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() =>
              navigateToSeniorGuideTarget(
                setActiveView,
                'roadmap',
                `senior-guide:${topic.id}`,
                topic.title
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <span>Open Full Guide</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showTemplate && (
        <div className="pt-2 border-t border-sky-200/80 dark:border-sky-900/60 space-y-2">
          <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            {topic.templateTitle}
          </div>
          <GuideCodeBlock code={topic.templateCode} language="java" />
        </div>
      )}
    </aside>
  );
}

interface AppEnhancementProps {
  app: GuideSdRealWorldApp;
}

/**
 * Compact inline bridge linking an existing Real-World System Design Blueprint
 * to its matching deep-dive entry inside the 15 Real-World Architectures tab.
 */
export function SeniorGuideSystemAppBanner({ app }: AppEnhancementProps) {
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);

  return (
    <aside
      aria-label={`Senior System Design deep dive for ${app.name}`}
      className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/50 dark:bg-sky-950/20 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="space-y-0.5 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-sky-800 dark:text-sky-300">
          <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-semibold">Senior Mastery Deep Dive</span>
          <span aria-hidden="true">·</span>
          <span>{app.name}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {app.deepDive.length} deep dives · {app.interviewQA.length} Q&amp;As
          </span>
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
          <strong className="font-semibold">Estimation:</strong> {app.estimation}
        </p>
      </div>
      <button
        type="button"
        onClick={() =>
          navigateToSeniorGuideTarget(
            setActiveView,
            'system-design',
            `senior-15-apps:${app.id}`,
            app.name
          )
        }
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
      >
        <span>Open Senior Architecture</span>
        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </button>
    </aside>
  );
}
