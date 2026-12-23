import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SENIOR_MASTERY_GUIDE, resolveGuideTopicId } from '../../data/seniorMasteryGuide';
import { usePatternForgeStore, type TopView } from '../../store/usePatternForgeStore';
import {
  GLOBAL_SEARCH_NAVIGATE_EVENT,
  setPendingGlobalSearchTarget,
} from '../../utils/globalSearchEngine';
import { getCurriculumTopicIdForGuideTopic } from '../../data/dsaUnifiedChapterRegistry';
import { useSeniorMasteryProgress } from './useSeniorMasteryProgress';
import { DsaTopicsRoadmapSection } from './DsaTopicsRoadmapSection';
import { BruteForceSignalsSection } from './BruteForceSignalsSection';
import { ProblemBank450Section } from './ProblemBank450Section';
import { CustomDataStructuresSection } from './CustomDataStructuresSection';
import { DbSqlMasterySection } from './DbSqlMasterySection';
import { SystemDesignMasterySection } from './SystemDesignMasterySection';
import { SeniorPlaybookToolkitSection } from './SeniorPlaybookToolkitSection';

export type SeniorMasteryTabId =
  | 'guide'
  | 'decoder'
  | 'bank'
  | 'custom-ds'
  | 'db-mastery'
  | 'sd-core'
  | 'sd-apps'
  | 'senior-playbook'
  | 'toolkit'
  | 'plan';

interface SeniorMasteryStudySuiteProps {
  initialTab?: SeniorMasteryTabId;
  /** Optional topic ID to focus when deep-linked from Quick Revision or Global Search. */
  requestedTopicId?: string | null;
  /** When embedded inside the Problem Banks studio, non-DSA modules link to their canonical studio tabs instead of mounting duplicates. */
  embedded?: boolean;
}

const STUDY_TABS: readonly { id: SeniorMasteryTabId; label: string }[] = [
  { id: 'guide', label: 'DSA Topics (20)' },
  { id: 'decoder', label: 'Brute Force & Signals' },
  { id: 'bank', label: 'Top-450 Bank' },
  { id: 'custom-ds', label: 'Custom DS (12)' },
  { id: 'db-mastery', label: 'DB & SQL (10-Yr)' },
  { id: 'sd-core', label: 'SD: Core & Interview' },
  { id: 'sd-apps', label: 'SD: Real-World (15)' },
  { id: 'senior-playbook', label: '10-Yr Playbook & Tips' },
  { id: 'toolkit', label: 'Java Toolkit' },
  { id: 'plan', label: '8-Week Plan' },
];

const EMBEDDED_TABS: readonly { id: Extract<SeniorMasteryTabId, 'guide' | 'bank'>; label: string }[] = [
  { id: 'guide', label: 'DSA Topics (20)' },
  { id: 'bank', label: 'Top-450 Bank' },
];

const CANONICAL_COMPANION_LINKS: readonly {
  label: string;
  targetView: TopView;
  subSection: string;
  studioName: string;
}[] = [
  {
    label: 'Signals, Playbook & 8-Week Plan',
    targetView: 'revision',
    subSection: 'senior-playbook',
    studioName: 'Quick Revision Hub',
  },
  {
    label: 'Java Toolkit & Custom DS (12)',
    targetView: 'languages',
    subSection: 'java-toolkit-custom-ds',
    studioName: 'Languages Studio',
  },
  {
    label: 'DB & SQL (10-Yr Playbook)',
    targetView: 'db-internals',
    subSection: 'db-sql-playbook',
    studioName: 'DB Internals',
  },
  {
    label: 'SD: Core & Interview',
    targetView: 'system-design',
    subSection: 'senior-core-playbook',
    studioName: 'System Design',
  },
  {
    label: 'SD: Real-World (15 Apps)',
    targetView: 'system-design',
    subSection: 'senior-15-apps',
    studioName: 'System Design',
  },
];

export function SeniorMasteryStudySuite({
  initialTab = 'guide',
  requestedTopicId = null,
  embedded = false,
}: SeniorMasteryStudySuiteProps) {
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);
  const safeInitial: SeniorMasteryTabId =
    embedded && initialTab !== 'guide' && initialTab !== 'bank' ? 'guide' : initialTab;
  const [activeTab, setActiveTab] = useState<SeniorMasteryTabId>(safeInitial);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    requestedTopicId ? resolveGuideTopicId(requestedTopicId) : SENIOR_MASTERY_GUIDE.topics[0]?.id ?? 'big-o'
  );

  useEffect(() => {
    if (!requestedTopicId) return;
    setSelectedTopicId(resolveGuideTopicId(requestedTopicId));
    setActiveTab('guide');
  }, [requestedTopicId]);

  const {
    progress,
    masteredTopicsCount,
    solvedProblemsCount,
    masteredSdTopicsCount,
    masteredCustomDsCount,
    toggleTopic,
    toggleProblem,
    toggleSdTopic,
    toggleCustomDs,
  } = useSeniorMasteryProgress();

  const handleJumpToTopic = (topicId: string) => {
    setSelectedTopicId(resolveGuideTopicId(topicId));
    setActiveTab('guide');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenCanonicalCompanion = (
    targetView: TopView,
    subSection: string,
    title: string
  ) => {
    setPendingGlobalSearchTarget({
      view: targetView,
      subSection,
      docId: `senior-companion:${subSection}`,
      title,
    });
    setActiveView(targetView);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(GLOBAL_SEARCH_NAVIGATE_EVENT));
    }
  };

  const tabsToShow = embedded ? EMBEDDED_TABS : STUDY_TABS;

  return (
    <div className="space-y-5 min-w-0 max-w-full overflow-x-hidden">
      {/* Inline Study Section Navigation (No duplicate application header) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 space-y-3 min-w-0">
        <div
          role="tablist"
          aria-label="Study guide sections"
          className="flex flex-wrap gap-1.5"
        >
          {tabsToShow.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {embedded && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5">
            <button
              type="button"
              onClick={() =>
                handleOpenCanonicalCompanion(
                  'workspace',
                  getCurriculumTopicIdForGuideTopic(selectedTopicId),
                  'Unified DSA Chapter'
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-600 text-white text-[11px] font-semibold hover:bg-sky-500 transition-colors mr-1"
            >
              <span>Read Complete Chapter in One Place (Curriculum)</span>
              <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
            </button>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
              Companion chapters (canonical homes):
            </span>
            {CANONICAL_COMPANION_LINKS.map((link) => (
              <button
                key={link.subSection}
                type="button"
                onClick={() =>
                  handleOpenCanonicalCompanion(link.targetView, link.subSection, link.label)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                title={`Open in ${link.studioName}`}
              >
                <span>{link.label}</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums border-t border-slate-100 dark:border-slate-800 pt-2.5">
          <span>
            Topics mastered: <strong className="text-slate-900 dark:text-slate-100">{masteredTopicsCount}</strong>/{SENIOR_MASTERY_GUIDE.topics.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Problems solved: <strong className="text-slate-900 dark:text-slate-100">{solvedProblemsCount}</strong>/{SENIOR_MASTERY_GUIDE.problemBank.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Custom DS: <strong className="text-slate-900 dark:text-slate-100">{masteredCustomDsCount}</strong>/{SENIOR_MASTERY_GUIDE.customDataStructures.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            SD building blocks: <strong className="text-slate-900 dark:text-slate-100">{masteredSdTopicsCount}</strong>/{SENIOR_MASTERY_GUIDE.systemDesign.coreTopics.length}
          </span>
        </div>
      </div>

      {/* Active Study Section */}
      <div role="tabpanel" className="min-w-0">
        {activeTab === 'guide' && (
          <DsaTopicsRoadmapSection
            selectedTopicId={selectedTopicId}
            onSelectTopic={setSelectedTopicId}
            masteredTopics={progress.masteredTopics}
            onToggleTopicMastered={toggleTopic}
          />
        )}
        {activeTab === 'bank' && (
          <ProblemBank450Section
            solvedProblems={progress.solvedProblems}
            onToggleProblemSolved={toggleProblem}
            onJumpToTopic={handleJumpToTopic}
          />
        )}
        {!embedded && activeTab === 'decoder' && (
          <BruteForceSignalsSection onJumpToTopic={handleJumpToTopic} />
        )}
        {!embedded && activeTab === 'custom-ds' && (
          <CustomDataStructuresSection
            masteredCustomDs={progress.masteredCustomDs}
            onToggleCustomDsMastered={toggleCustomDs}
          />
        )}
        {!embedded && activeTab === 'db-mastery' && <DbSqlMasterySection />}
        {!embedded && activeTab === 'sd-core' && (
          <SystemDesignMasterySection
            mode="core"
            masteredSdTopics={progress.masteredSdTopics}
            onToggleSdTopicMastered={toggleSdTopic}
          />
        )}
        {!embedded && activeTab === 'sd-apps' && (
          <SystemDesignMasterySection
            mode="apps"
            masteredSdTopics={progress.masteredSdTopics}
            onToggleSdTopicMastered={toggleSdTopic}
          />
        )}
        {!embedded && activeTab === 'senior-playbook' && <SeniorPlaybookToolkitSection section="playbook" />}
        {!embedded && activeTab === 'toolkit' && <SeniorPlaybookToolkitSection section="toolkit" />}
        {!embedded && activeTab === 'plan' && <SeniorPlaybookToolkitSection section="plan" />}
      </div>
    </div>
  );
}
