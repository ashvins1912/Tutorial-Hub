export const AI_ACADEMY_REVISION_INTERVALS = [1, 3, 7, 14, 30] as const;
export type AiAcademyRevisionInterval = typeof AI_ACADEMY_REVISION_INTERVALS[number];

export interface AiAcademyRevisionState {
  revisionStageIndex: number;
  revisionIntervalDays: number;
  nextReviewAt: Date | null;
  lastReviewedAt: Date | null;
  consecutiveCorrectReviews: number;
  reviewHistory: Array<{ attemptedAt: Date; correct: boolean; intervalDays: number; stageIndex: number }>;
}

export function advanceAiAcademyRevision(
  current: Pick<AiAcademyRevisionState, 'revisionStageIndex' | 'revisionIntervalDays' | 'nextReviewAt' | 'lastReviewedAt' | 'consecutiveCorrectReviews' | 'reviewHistory'>,
  correct: boolean,
  now = new Date(),
): AiAcademyRevisionState {
  const existingDueAt = current.nextReviewAt ? new Date(current.nextReviewAt) : null;
  const correctTooEarly = correct && existingDueAt && existingDueAt.getTime() > now.getTime();
  const stageIndex = correctTooEarly
    ? current.revisionStageIndex
    : correct
      ? Math.min(AI_ACADEMY_REVISION_INTERVALS.length - 1, Math.max(0, current.revisionStageIndex + 1))
      : 0;
  const intervalDays = correctTooEarly
    ? current.revisionIntervalDays as AiAcademyRevisionInterval
    : AI_ACADEMY_REVISION_INTERVALS[stageIndex];
  const nextReviewAt = correctTooEarly
    ? existingDueAt!
    : new Date(now.getTime() + intervalDays * 86_400_000);
  const history = [
    ...current.reviewHistory.slice(-29),
    { attemptedAt: now, correct, intervalDays, stageIndex },
  ];
  return {
    revisionStageIndex: stageIndex,
    revisionIntervalDays: intervalDays,
    nextReviewAt,
    lastReviewedAt: correctTooEarly ? current.lastReviewedAt : now,
    consecutiveCorrectReviews: correctTooEarly ? current.consecutiveCorrectReviews : correct ? current.consecutiveCorrectReviews + 1 : 0,
    reviewHistory: history,
  };
}

export function buildAiAcademyReviewQueue<T extends {
  lessonId: string;
  quizAttempts: number;
  revisionStageIndex: number;
  revisionIntervalDays: number;
  nextReviewAt: Date | string | null;
  lastReviewedAt: Date | string | null;
  quizLastCorrect: boolean | null;
}>(records: T[], now = new Date()) {
  return records
    .filter((record) => record.quizAttempts > 0 && record.nextReviewAt)
    .map((record) => {
      const dueAt = new Date(record.nextReviewAt as Date | string);
      const validDueAt = Number.isFinite(dueAt.getTime());
      return {
        lessonId: record.lessonId,
        stageIndex: record.revisionStageIndex,
        intervalDays: record.revisionIntervalDays,
        dueAt: validDueAt ? dueAt.toISOString() : null,
        lastReviewedAt: record.lastReviewedAt ? new Date(record.lastReviewedAt).toISOString() : null,
        lastAttemptCorrect: record.quizLastCorrect,
        status: validDueAt && dueAt.getTime() <= now.getTime() ? 'due' as const : 'scheduled' as const,
      };
    })
    .filter((item) => item.dueAt !== null)
    .sort((a, b) => new Date(a.dueAt!).getTime() - new Date(b.dueAt!).getTime());
}
