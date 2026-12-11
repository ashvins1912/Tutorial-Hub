import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckSquare,
  Cpu,
  HardDrive,
  Layers,
  Lock,
  MemoryStick,
} from 'lucide-react';
import { MEMORY_PROBLEM_BANK, OS_MASTERY_QUIZ } from '../../data/operatingSystemsData';
import { useAccountState } from '../../hooks/useAccountState';
import { withStudioBoundary } from '../hoc';
import { ConceptQuizPanel, SegmentedTabBar } from '../ui';
import { OsFoundationLab } from './OsFoundationLab';
import { OsProcessManagementLab } from './OsProcessManagementLab';
import { OsCpuSchedulingLab } from './OsCpuSchedulingLab';
import { OsSyncDeadlockLab } from './OsSyncDeadlockLab';
import { OsMemoryManagementLab } from './OsMemoryManagementLab';
import { OsFileDiskLab } from './OsFileDiskLab';
import {
  consumePendingGlobalSearchTarget,
  GLOBAL_SEARCH_NAVIGATE_EVENT,
  type GlobalSearchAction,
} from '../../utils/globalSearchEngine';

type OsModuleTab =
  | 'foundations'
  | 'processes'
  | 'cpu-scheduling'
  | 'sync-deadlock'
  | 'memory'
  | 'file-disk'
  | 'mastery-quiz';

interface OsProgressState {
  visitedModules: OsModuleTab[];
  solvedMemoryProblemIds: string[];
  quizAnswers: Record<string, string>;
}

const DEFAULT_OS_PROGRESS: OsProgressState = {
  visitedModules: ['foundations'],
  solvedMemoryProblemIds: [],
  quizAnswers: {},
};

const BoundedOsFoundationLab = withStudioBoundary(OsFoundationLab, {
  studioName: 'OS Introduction & Architecture Lab',
});
const BoundedOsProcessManagementLab = withStudioBoundary(OsProcessManagementLab, {
  studioName: 'Process Management & States Lab',
});
const BoundedOsCpuSchedulingLab = withStudioBoundary(OsCpuSchedulingLab, {
  studioName: 'CPU Scheduling Simulator',
});
const BoundedOsSyncDeadlockLab = withStudioBoundary(OsSyncDeadlockLab, {
  studioName: 'Process Synchronization & Deadlock Lab',
});
const BoundedOsMemoryManagementLab = withStudioBoundary(OsMemoryManagementLab, {
  studioName: 'Memory Management & Problem Solving Lab',
});
const BoundedOsFileDiskLab = withStudioBoundary(OsFileDiskLab, {
  studioName: 'File Systems & Disk Scheduling Lab',
});

export function OperatingSystemsStudio() {
  const [activeTab, setActiveTab] = useState<OsModuleTab>('foundations');
  const [progress, setProgress] = useAccountState<OsProgressState>(
    'os-internals-progress',
    DEFAULT_OS_PROGRESS,
    'patternforge_os_internals_progress_v1'
  );

  useEffect(() => {
    const validTabs = new Set<OsModuleTab>([
      'foundations',
      'processes',
      'cpu-scheduling',
      'sync-deadlock',
      'memory',
      'file-disk',
      'mastery-quiz',
    ]);
    const applySub = (sub?: string) => {
      if (sub && validTabs.has(sub as OsModuleTab)) {
        setActiveTab(sub as OsModuleTab);
      }
    };
    const pending = consumePendingGlobalSearchTarget('os-internals');
    if (pending?.subSection) applySub(pending.subSection);
    const onNav = (ev: Event) => {
      const detail = (ev as CustomEvent<{ action?: GlobalSearchAction }>).detail;
      if (detail?.action?.type === 'view' && detail.action.view === 'os-internals') {
        applySub(detail.action.subSection);
      }
    };
    window.addEventListener(GLOBAL_SEARCH_NAVIGATE_EVENT, onNav);
    return () => window.removeEventListener(GLOBAL_SEARCH_NAVIGATE_EVENT, onNav);
  }, []);

  const visitedModules = Array.isArray(progress?.visitedModules) ? progress.visitedModules : ['foundations'];
  const solvedMemoryProblemIds = Array.isArray(progress?.solvedMemoryProblemIds)
    ? progress.solvedMemoryProblemIds
    : [];
  const quizAnswers =
    progress?.quizAnswers && typeof progress.quizAnswers === 'object' ? progress.quizAnswers : {};

  const correctQuizCount = OS_MASTERY_QUIZ.filter(
    (q) => quizAnswers[q.id] === q.correctOptionId
  ).length;
  const totalChecks = 6 + MEMORY_PROBLEM_BANK.length + OS_MASTERY_QUIZ.length;
  const completedChecks =
    visitedModules.filter((m) => m !== 'mastery-quiz').length +
    solvedMemoryProblemIds.length +
    correctQuizCount;
  const completionPct = Math.round((completedChecks / Math.max(1, totalChecks)) * 100);

  const handleSelectTab = useCallback(
    (tab: OsModuleTab) => {
      setActiveTab(tab);
      setProgress((prev) => {
        const prevVisited = Array.isArray(prev?.visitedModules) ? prev.visitedModules : [];
        if (prevVisited.includes(tab)) return prev;
        return {
          visitedModules: [...prevVisited, tab],
          solvedMemoryProblemIds: Array.isArray(prev?.solvedMemoryProblemIds)
            ? prev.solvedMemoryProblemIds
            : [],
          quizAnswers: prev?.quizAnswers ?? {},
        };
      });
    },
    [setProgress]
  );

  const handleSolveMemoryProblem = useCallback(
    (problemId: string) => {
      setProgress((prev) => {
        const prevSolved = Array.isArray(prev?.solvedMemoryProblemIds)
          ? prev.solvedMemoryProblemIds
          : [];
        if (prevSolved.includes(problemId)) return prev;
        return {
          visitedModules: Array.isArray(prev?.visitedModules) ? prev.visitedModules : ['foundations'],
          solvedMemoryProblemIds: [...prevSolved, problemId],
          quizAnswers: prev?.quizAnswers ?? {},
        };
      });
    },
    [setProgress]
  );

  const handleSelectQuizAnswer = useCallback(
    (questionId: string, optionId: string) => {
      setProgress((prev) => ({
        visitedModules: Array.isArray(prev?.visitedModules) ? prev.visitedModules : ['foundations'],
        solvedMemoryProblemIds: Array.isArray(prev?.solvedMemoryProblemIds)
          ? prev.solvedMemoryProblemIds
          : [],
        quizAnswers: { ...(prev?.quizAnswers ?? {}), [questionId]: optionId },
      }));
    },
    [setProgress]
  );

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <header className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Operating Systems Core Curriculum · 6 Interactive Modules · Simulators & Problem Solving
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Operating Systems Mastery Studio
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Explore Von Neumann hardware foundations, 7-state process lifecycles, 8 live CPU schedulers, semaphores and Banker's Algorithm, virtual memory paging problems, and disk scheduling plots.
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-200 dark:border-slate-800 font-mono tabular-nums">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Memory Problems</div>
              <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {solvedMemoryProblemIds.length}/{MEMORY_PROBLEM_BANK.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Mastery Quiz</div>
              <div className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {correctQuizCount}/{OS_MASTERY_QUIZ.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">Course Progress</div>
              <div className="text-lg font-semibold text-sky-700 dark:text-sky-400">
                {completionPct}%
              </div>
            </div>
          </div>
        </div>

        <SegmentedTabBar
          ariaLabel="Operating Systems curriculum modules"
          activeTab={activeTab}
          onChange={handleSelectTab}
          wrap
          tabs={[
            { id: 'foundations', label: '1. Intro & Architecture', shortLabel: '1. Intro', icon: Layers },
            { id: 'processes', label: '2. Process Management', shortLabel: '2. Process', icon: Activity },
            { id: 'cpu-scheduling', label: '3. CPU Scheduling', shortLabel: '3. CPU', icon: Cpu },
            { id: 'sync-deadlock', label: '4. Sync & Deadlock', shortLabel: '4. Sync', icon: Lock },
            { id: 'memory', label: '5. Memory & Problems', shortLabel: '5. Memory', icon: MemoryStick },
            { id: 'file-disk', label: '6. File & Disk', shortLabel: '6. Disk', icon: HardDrive },
            {
              id: 'mastery-quiz',
              label: 'Mastery Check',
              shortLabel: 'Quiz',
              icon: CheckSquare,
              count: OS_MASTERY_QUIZ.length,
            },
          ]}
        />
      </header>

      {/* Active Module Stage */}
      {activeTab === 'foundations' && <BoundedOsFoundationLab />}
      {activeTab === 'processes' && <BoundedOsProcessManagementLab />}
      {activeTab === 'cpu-scheduling' && <BoundedOsCpuSchedulingLab />}
      {activeTab === 'sync-deadlock' && <BoundedOsSyncDeadlockLab />}
      {activeTab === 'memory' && (
        <BoundedOsMemoryManagementLab
          solvedProblemIds={solvedMemoryProblemIds}
          onSolveProblem={handleSolveMemoryProblem}
        />
      )}
      {activeTab === 'file-disk' && <BoundedOsFileDiskLab />}
      {activeTab === 'mastery-quiz' && (
        <ConceptQuizPanel
          heading="Operating Systems Comprehensive Knowledge Check"
          questions={OS_MASTERY_QUIZ}
          answers={quizAnswers}
          onSelectAnswer={handleSelectQuizAnswer}
        />
      )}
    </div>
  );
}
