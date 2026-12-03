import { useMemo } from 'react';
import type { LearningTopic } from '../../../shared/learningContract';
import { computeTopicMastery, createEmptyMasteryEvidence } from '../../../shared/masteryEngine';
import { useUnifiedLearningStore } from './useUnifiedLearningStore';

export function useTopicMastery(topic: LearningTopic) {
  const evidence = useUnifiedLearningStore((state) => state.evidenceByTopic[topic.id]);

  return useMemo(
    () =>
      computeTopicMastery(
        evidence ?? createEmptyMasteryEvidence(topic.id, topic.version.version),
        topic.problems
      ),
    [evidence, topic]
  );
}
