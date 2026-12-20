import { BIG_TECH_36_PROBLEMS } from '../../server/seed/bigTechTopicSeed';
import { useSprintStore } from '../store/useSprintStore';
import { HowToIdentifyTrainer } from '../components/interview/HowToIdentifyTrainer';
import { BigTechRubricScorecard } from '../components/interview/BigTechRubricScorecard';

interface BigTechTrainerViewProps {
  slug: string;
  onExitToSprint: () => void;
}

/**
 * Isolated lazy-loaded micro-frontend for the Big Tech Pattern Trainer + Rubric Scorecard.
 * Keeps the 138 KB `bigTechTopicSeed` dataset out of the initial App Shell chunk.
 */
export function BigTechTrainerView({ slug, onExitToSprint }: BigTechTrainerViewProps) {
  const closeTrainer = useSprintStore((s) => s.closeTrainer);
  const activeRubricResult = useSprintStore((s) => s.activeRubricResult);
  const clearRubricResult = useSprintStore((s) => s.clearRubricResult);
  const activeSprintTaskContext = useSprintStore((s) => s.activeSprintTaskContext);

  const trainerProblem = BIG_TECH_36_PROBLEMS.find((p) => p.slug === slug) ?? null;
  if (!trainerProblem) return null;

  const handleClose = () => {
    const fromSprint = Boolean(activeSprintTaskContext);
    clearRubricResult();
    closeTrainer();
    if (fromSprint) onExitToSprint();
  };

  if (activeRubricResult && activeRubricResult.problemSlug === trainerProblem.slug) {
    return (
      <BigTechRubricScorecard
        problem={trainerProblem}
        result={activeRubricResult}
        onContinue={handleClose}
      />
    );
  }

  return (
    <HowToIdentifyTrainer
      problem={trainerProblem}
      onBack={() => {
        const fromSprint = Boolean(activeSprintTaskContext);
        closeTrainer();
        if (fromSprint) onExitToSprint();
      }}
    />
  );
}
