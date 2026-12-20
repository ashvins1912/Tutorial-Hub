import { FDE_PHASES_PART_A } from './fdeCurriculumPartA';
import {
  FDE_FIELD_SIMULATOR_SCENARIOS as FDE_SIM_BASE,
  FDE_FINAL_ASSESSMENT as FDE_EXAM_BASE,
  FDE_PHASES_PART_B,
} from './fdeCurriculumPartB';
import {
  FDE_EXTRA_ASSESSMENT,
  FDE_EXTRA_LESSONS_BY_PHASE,
  FDE_EXTRA_SIMULATOR_SCENARIOS,
  FDE_PHASES_PART_C,
} from './fdeCurriculumPartC';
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

export const FDE_PHASES: FdePhase[] = [
  ...FDE_PHASES_PART_A,
  ...FDE_PHASES_PART_B,
  ...FDE_PHASES_PART_C,
].map((phase) => {
  const extras = FDE_EXTRA_LESSONS_BY_PHASE[phase.id];
  return extras?.length ? { ...phase, lessons: [...phase.lessons, ...extras] } : phase;
});

export const ALL_FDE_LESSONS: FdeLesson[] = FDE_PHASES.flatMap((phase) => phase.lessons);

export const FDE_FIELD_SIMULATOR_SCENARIOS = [
  ...FDE_SIM_BASE,
  ...FDE_EXTRA_SIMULATOR_SCENARIOS,
];

export const FDE_FINAL_ASSESSMENT = [
  ...FDE_EXAM_BASE,
  ...FDE_EXTRA_ASSESSMENT,
];

export {
  FDE_CODE_BLUEPRINTS,
  FDE_FIELD_CHECKLISTS,
  type CodeBlueprintLanguage,
  type FdeCodeBlueprint,
  type FdeFieldChecklist,
} from './fdeCodeReadyKit';
