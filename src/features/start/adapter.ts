import type { CanonicalLearningUnit, LearningEvidenceKind } from '../../../shared/unifiedLearningContract';
import type { LessonStageId, MasteryDimensionId } from '../../../shared/learningContract';
import type { Lesson } from './lessons';

export function studyUnit(lesson: Lesson): CanonicalLearningUnit {
  const id = 'start/' + lesson.id;
  const steps: [LessonStageId, MasteryDimensionId, LearningEvidenceKind, string][] = [
    ['understand', 'understanding', 'explain-back', lesson.goal],
    ['visualize', 'visualization', 'prediction', lesson.prediction],
    ['implement', 'implementation', 'verified-artifact', lesson.example],
    ['practice', 'debugging', 'independent-practice', lesson.practice],
    ['master', 'transferAbility', 'unseen-transfer', lesson.transfer],
  ];
  const objectives = steps.map(([stage, dimension, , statement]) => ({
    id: id + '/' + stage,
    stage,
    dimension,
    statement,
  }));
  return {
    id,
    academyId: 'start',
    audience: 'Absolute beginners',
    difficulty: 'Easy',
    title: lesson.title,
    description: lesson.why,
    prerequisites: lesson.requires.map((key) => 'start/' + key),
    objectives,
    assets: [
      {
        id: id + '/reading',
        kind: 'reference',
        title: lesson.reading.title,
        description: lesson.reading.guide,
        contentRef: lesson.reading.url,
        verified: false,
      },
    ],
    stages: steps.map(([stage, , kind, content], i) => ({
      id: stage,
      order: i + 1,
      content: [content],
      assetIds: stage === 'understand' ? [id + '/reading'] : [],
      evidenceRequirements: [
        { id: id + '/' + kind, kind, objectiveIds: [objectives[i].id], description: content, required: true },
      ],
    })),
    version: {
      contentId: id,
      version: '1.0.0',
      publicationStatus: 'pilot',
      verificationStatus: 'Draft',
      author: 'Tutorial-Hub',
      createdAt: '2026-12-15',
      updatedAt: '2026-12-15',
      technicalReviewer: null,
      learningReviewer: null,
      reviewHistory: [],
    },
  };
}
