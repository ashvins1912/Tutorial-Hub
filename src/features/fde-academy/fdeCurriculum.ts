import { FDE_PHASES_PART_A } from './fdeCurriculumPartA';
import {
  FDE_FIELD_SIMULATOR_SCENARIOS,
  FDE_FINAL_ASSESSMENT,
  FDE_PHASES_PART_B,
} from './fdeCurriculumPartB';
import type { FdeLesson, FdePhase } from './fdeCurriculumTypes';

export type {
  FdeAssessmentQuestion,
  FdeFieldDecisionOption,
  FdeFieldScenario,
  FdeLesson,
  FdeLessonCheck,
  FdeLevel,
  FdePhase,
} from './fdeCurriculumTypes';

export const FDE_PHASES: FdePhase[] = [...FDE_PHASES_PART_A, ...FDE_PHASES_PART_B];

export const ALL_FDE_LESSONS: FdeLesson[] = FDE_PHASES.flatMap((phase) => phase.lessons);

export { FDE_FIELD_SIMULATOR_SCENARIOS, FDE_FINAL_ASSESSMENT };
