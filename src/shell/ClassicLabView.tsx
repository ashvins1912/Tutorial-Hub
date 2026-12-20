import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Compass,
  FileCode2,
  NotebookPen,
} from 'lucide-react';
import { usePatternForgeStore } from '../store/usePatternForgeStore';
import { useAsyncCatalog } from '../hooks/useAsyncCatalog';
import { MasteryStepper } from '../components/MasteryStepper';
import { PolyaWorkflowBar } from '../components/cognitive/PolyaWorkflowBar';
import { ProblemXRayReader } from '../components/ProblemXRayReader';
import { VisualSandbox } from '../components/VisualSandbox';
import { LogicBlockBuilder } from '../components/LogicBlockBuilder';
import { RaceModeVisualizer } from '../components/RaceModeVisualizer';
import { DPLadderVisualizer } from '../components/cognitive/DPLadderVisualizer';
import { DpLearningLab } from '../components/DpLearningLab';

interface ClassicLabViewProps {
  onBackToCurriculum: () => void;
  onOpenMatcher: () => void;
  onOpenAcademy: () => void;
  onOpenTemplates: () => void;
  onOpenScratchpad: () => void;
  onOpenTwists: () => void;
  onOpenSrtbot: () => void;
}

/**
 * Isolated lazy-loaded micro-frontend for the 5-Stage Classic Interactive Lab.
 * Keeps ProblemXRayReader, VisualSandbox, LogicBlockBuilder, RaceModeVisualizer,
 * DPLadderVisualizer, and DpLearningLab completely out of the initial shell chunk.
 */
export function ClassicLabView({
  onBackToCurriculum,
  onOpenMatcher,
  onOpenAcademy,
  onOpenTemplates,
  onOpenScratchpad,
  onOpenTwists,
  onOpenSrtbot,
}: ClassicLabViewProps) {
  const activeProblemId = usePatternForgeStore((s) => s.activeProblemId);
  const selectProblem = usePatternForgeStore((s) => s.selectProblem);
  const currentStage = usePatternForgeStore((s) => s.currentStage);
  const brainProfile = usePatternForgeStore((s) => s.brainProfile);
  const { data: problems } = useAsyncCatalog('interactive-problems');

  const activeProblem = problems.find((p) => p.id === activeProblemId) ?? problems[0];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToCurriculum}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Curriculum
          </button>
          <label
            htmlFor="problem-select"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Active Lab ({problems.length}):
          </label>
          <select
            id="problem-select"
            value={activeProblem.id}
            onChange={(e) => selectProblem(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-slate-100 max-w-[240px] sm:max-w-none truncate"
          >
            {problems.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.number} {p.title} ({p.difficulty} · {p.patternName})
              </option>
            ))}
          </select>
          <span className="hidden sm:inline text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            · Rank:{' '}
            <strong className="text-slate-900 dark:text-slate-100">
              {brainProfile.currentTier}
            </strong>{' '}
            · Accuracy {brainProfile.cognitiveMetrics.logicAssemblyAccuracy}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenMatcher}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/40 text-xs font-semibold text-sky-800 dark:text-sky-300 hover:border-sky-500 whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            Matcher
          </button>
          <button
            type="button"
            onClick={onOpenAcademy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Academy
          </button>
          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileCode2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Templates
          </button>
          <button
            type="button"
            onClick={onOpenScratchpad}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <NotebookPen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Scratchpad
          </button>
          <button
            type="button"
            onClick={onOpenTwists}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Briefcase className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Twists
          </button>
          {activeProblem.hasDpLadder && (
            <button
              type="button"
              onClick={onOpenSrtbot}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-xs font-semibold text-amber-800 dark:text-amber-300 whitespace-nowrap"
            >
              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
              SRTBOT
            </button>
          )}
        </div>
      </div>

      <PolyaWorkflowBar />
      <MasteryStepper />

      {currentStage === 1 && <ProblemXRayReader />}
      {currentStage === 2 && <VisualSandbox />}
      {currentStage === 3 && <LogicBlockBuilder />}
      {currentStage === 4 && (
        <div className="space-y-6">
          <RaceModeVisualizer />
          {activeProblem.hasDpLadder && <DPLadderVisualizer />}
        </div>
      )}
      {currentStage === 5 && <DpLearningLab />}
    </>
  );
}
