import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  Lightbulb,
  Play,
  Terminal,
} from 'lucide-react';
import type { SixPillarLinkMap } from '../../data/sixPillarLearningMap';
import { usePatternForgeStore } from '../../store/usePatternForgeStore';
import { setPendingGlobalSearchTarget, GLOBAL_SEARCH_NAVIGATE_EVENT } from '../../utils/globalSearchEngine';

interface SixPillarLearningBarProps {
  map: SixPillarLinkMap;
  context: 'curriculum' | 'pattern28' | 'algorithm';
  onOpenExplain?: () => void;
  onOpenUnderstand?: () => void;
  onOpenVisualize?: () => void;
  onOpenAnimate?: () => void;
  onOpenSimulate?: () => void;
}

export const SixPillarLearningBar: React.FC<SixPillarLearningBarProps> = ({
  map,
  context,
  onOpenExplain,
  onOpenUnderstand,
  onOpenVisualize,
  onOpenAnimate,
  onOpenSimulate,
}) => {
  const setActiveView = usePatternForgeStore((s) => s.setActiveView);
  const openAlgorithm = usePatternForgeStore((s) => s.openAlgorithm);

  const jumpToCurriculum = () => {
    setPendingGlobalSearchTarget({
      view: 'workspace',
      subSection: map.curriculumTopicId,
      docId: `curriculum:${map.curriculumTopicId}`,
      title: map.curriculumTopicTitle,
    });
    setActiveView('workspace');
    window.dispatchEvent(
      new CustomEvent(GLOBAL_SEARCH_NAVIGATE_EVENT, {
        detail: { action: { type: 'view', view: 'workspace', subSection: map.curriculumTopicId } },
      })
    );
  };

  const jumpToPattern28 = () => {
    setPendingGlobalSearchTarget({
      view: 'roadmap',
      subSection: 'patterns28',
      docId: `pattern28:${map.pattern28Id}`,
      title: map.pattern28Title,
    });
    setActiveView('roadmap');
    window.dispatchEvent(
      new CustomEvent(GLOBAL_SEARCH_NAVIGATE_EVENT, {
        detail: { action: { type: 'view', view: 'roadmap', subSection: 'patterns28' } },
      })
    );
  };

  const jumpToAlgo = () => {
    openAlgorithm(map.algorithmId);
  };

  const pillars = [
    {
      id: 'explain',
      label: 'Explain',
      meta: map.hasTutorGuide ? 'Plain why & clues' : 'Core guide',
      icon: BookOpen,
      active: context === 'curriculum',
      onClick: onOpenExplain ?? jumpToCurriculum,
    },
    {
      id: 'understand',
      label: 'Understand',
      meta: map.hasTemplate ? 'Model & code' : 'Invariants',
      icon: Lightbulb,
      active: false,
      onClick: onOpenUnderstand ?? jumpToCurriculum,
    },
    {
      id: 'visualize',
      label: 'Visualize',
      meta: 'Diagram & state',
      icon: Eye,
      active: false,
      onClick: onOpenVisualize ?? jumpToAlgo,
    },
    {
      id: 'animate',
      label: 'Animate',
      meta: `${map.frameCount} step frames`,
      icon: Play,
      active: context === 'algorithm',
      onClick: onOpenAnimate ?? jumpToAlgo,
    },
    {
      id: 'simulate',
      label: 'Simulate',
      meta: map.hasPractice ? 'Runnable lab' : 'Interactive',
      icon: Terminal,
      active: false,
      onClick: onOpenSimulate ?? jumpToAlgo,
    },
    {
      id: 'curriculum28',
      label: `Pattern #${map.pattern28Number}`,
      meta: map.curriculumTopicTitle,
      icon: Compass,
      active: context === 'pattern28',
      onClick: context === 'pattern28' ? jumpToCurriculum : jumpToPattern28,
    },
  ];

  return (
    <nav
      aria-label="Six-pillar learning journey"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 p-2.5 sm:p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-0.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          6-PILLAR LEARNING FLOW · {map.curriculumTopicTitle} ↔ P#{map.pattern28Number} {map.pattern28Title} ↔ {map.algorithmShortName}
        </span>
        <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
          6/6 linked
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={p.onClick}
              className={`min-w-0 text-left px-2.5 py-2 rounded-lg border transition-colors ${
                p.active
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-600'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Icon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{p.label}</span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {p.meta}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
