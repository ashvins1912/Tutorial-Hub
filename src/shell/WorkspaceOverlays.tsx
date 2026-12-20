import { Suspense, lazy } from 'react';
import type { CustomPattern28Problem } from '../data/dsa28Patterns';
import { usePatternForgeStore } from '../store/usePatternForgeStore';
import { useSprintStore } from '../store/useSprintStore';

// Every modal & drawer is code-split and mounted STRICTLY when opened
const PatternRecognitionQuizModal = lazy(() =>
  import('../features/quiz/components/PatternRecognitionQuizModal').then((m) => ({
    default: m.PatternRecognitionQuizModal,
  }))
);
const InterviewContextDrawer = lazy(() =>
  import('../components/InterviewContextDrawer').then((m) => ({
    default: m.InterviewContextDrawer,
  }))
);
const ConceptAcademyDrawer = lazy(() =>
  import('../components/cognitive/ConceptAcademyDrawer').then((m) => ({
    default: m.ConceptAcademyDrawer,
  }))
);
const PatternTemplateModal = lazy(() =>
  import('../components/cognitive/PatternTemplateModal').then((m) => ({
    default: m.PatternTemplateModal,
  }))
);
const ScratchpadDrawer = lazy(() =>
  import('../components/cognitive/ScratchpadDrawer').then((m) => ({
    default: m.ScratchpadDrawer,
  }))
);
const SrtbotWorksheetModal = lazy(() =>
  import('../components/cognitive/SrtbotWorksheetModal').then((m) => ({
    default: m.SrtbotWorksheetModal,
  }))
);
const TopicPatternQuizModal = lazy(() =>
  import('../components/cognitive/TopicPatternQuizModal').then((m) => ({
    default: m.TopicPatternQuizModal,
  }))
);
const SprintConfiguratorModal = lazy(() =>
  import('../components/sprint/SprintConfiguratorModal').then((m) => ({
    default: m.SprintConfiguratorModal,
  }))
);
const Mock45SimulatorModal = lazy(() =>
  import('../components/sprint/Mock45SimulatorModal').then((m) => ({
    default: m.Mock45SimulatorModal,
  }))
);
const AlgorithmMatcherModal = lazy(() =>
  import('../components/AlgorithmMatcherModal').then((m) => ({
    default: m.AlgorithmMatcherModal,
  }))
);
const AddCustomProblemModal = lazy(() =>
  import('../components/AddCustomProblemModal').then((m) => ({
    default: m.AddCustomProblemModal,
  }))
);

interface WorkspaceOverlaysProps {
  drillModalOpen: boolean;
  onCloseDrill: () => void;
  academyOpen: boolean;
  onCloseAcademy: () => void;
  templatesOpen: boolean;
  onCloseTemplates: () => void;
  scratchpadOpen: boolean;
  onCloseScratchpad: () => void;
  srtbotOpen: boolean;
  onCloseSrtbot: () => void;
  matcherOpen: boolean;
  onCloseMatcher: () => void;
  addCustomProblemOpen: boolean;
  onCloseAddCustom: () => void;
  addCustomDefaultPatternId?: string;
  customProblems: CustomPattern28Problem[];
  onOpenCurriculumTopic: (topicId: string) => void;
  onProblemAdded: (problem: CustomPattern28Problem, opts: { openInSolver: boolean }) => void;
}

/**
 * Lazy Overlay Host: zero bytes downloaded for closed modals/drawers.
 */
export function WorkspaceOverlays({
  drillModalOpen,
  onCloseDrill,
  academyOpen,
  onCloseAcademy,
  templatesOpen,
  onCloseTemplates,
  scratchpadOpen,
  onCloseScratchpad,
  srtbotOpen,
  onCloseSrtbot,
  matcherOpen,
  onCloseMatcher,
  addCustomProblemOpen,
  onCloseAddCustom,
  addCustomDefaultPatternId,
  customProblems,
  onOpenCurriculumTopic,
  onProblemAdded,
}: WorkspaceOverlaysProps) {
  const interviewDrawerOpen = usePatternForgeStore((s) => s.interviewDrawerOpen);
  const quizModalOpen = usePatternForgeStore((s) => s.quizModalOpen);
  const configuratorOpen = useSprintStore((s) => s.configuratorOpen);
  const mock45Open = useSprintStore((s) => s.mock45Open);

  return (
    <Suspense fallback={null}>
      {drillModalOpen && (
        <PatternRecognitionQuizModal
          open={drillModalOpen}
          onClose={onCloseDrill}
          onOpenTopic={onOpenCurriculumTopic}
        />
      )}
      {interviewDrawerOpen && <InterviewContextDrawer />}
      {academyOpen && <ConceptAcademyDrawer open={academyOpen} onClose={onCloseAcademy} />}
      {templatesOpen && <PatternTemplateModal open={templatesOpen} onClose={onCloseTemplates} />}
      {scratchpadOpen && <ScratchpadDrawer open={scratchpadOpen} onClose={onCloseScratchpad} />}
      {srtbotOpen && <SrtbotWorksheetModal open={srtbotOpen} onClose={onCloseSrtbot} />}
      {quizModalOpen && <TopicPatternQuizModal />}
      {configuratorOpen && <SprintConfiguratorModal />}
      {mock45Open && <Mock45SimulatorModal />}
      {matcherOpen && (
        <AlgorithmMatcherModal
          open={matcherOpen}
          onClose={onCloseMatcher}
          onSelectTopic={onOpenCurriculumTopic}
        />
      )}
      {addCustomProblemOpen && (
        <AddCustomProblemModal
          open={addCustomProblemOpen}
          onClose={onCloseAddCustom}
          existingProblems={customProblems}
          defaultPatternId={addCustomDefaultPatternId}
          onProblemAdded={onProblemAdded}
        />
      )}
    </Suspense>
  );
}
