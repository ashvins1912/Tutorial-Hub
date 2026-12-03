export type CoachLesson = { id: string; title: string; level: string; duration: string; project: string };
export type CoachRecord = {
  lessonId: string;
  completed?: boolean;
  quizPassed?: boolean;
  quizAttempts?: number;
  quizLastCorrect?: boolean | null;
  practiceCompletedAt?: string | Date | null;
  lastReviewedAt?: string | Date | null;
  revisionStageIndex?: number;
  consecutiveCorrectReviews?: number;
  reviewHistory?: Array<{ attemptedAt: string | Date; correct: boolean; intervalDays?: number; stageIndex?: number }>;
};
export type CoachReview = { lessonId: string; status: 'due' | 'scheduled'; dueAt: string; intervalDays: number };

export type CoachAction = {
  kind: 'review' | 'recover' | 'practice' | 'learn';
  lessonId: string;
  title: string;
  reason: string;
  minutes: number;
  label: string;
  priority: 'high' | 'medium' | 'steady';
};

export function buildAiAcademyCoachPlan(
  lessons: CoachLesson[],
  completedIds: string[],
  quizPassedIds: string[],
  records: CoachRecord[],
  reviewQueue: CoachReview[],
) {
  const completed = new Set(completedIds);
  const passed = new Set(quizPassedIds);
  const byLesson = new Map(records.map((record) => [record.lessonId, record]));
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const dueReviews = reviewQueue
    .filter((item) => item.status === 'due' && lessonById.has(item.lessonId))
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

  const mastery = lessons.map((lesson) => {
    const record = byLesson.get(lesson.id);
    const revisionScore = record?.consecutiveCorrectReviews
      ? Math.min(20, record.consecutiveCorrectReviews * 5)
      : record?.lastReviewedAt ? 5 : 0;
    const score = (completed.has(lesson.id) ? 20 : 0)
      + (passed.has(lesson.id) ? 35 : 0)
      + (record?.practiceCompletedAt ? 25 : 0)
      + revisionScore;
    return { lessonId: lesson.id, title: lesson.title, score, completed: completed.has(lesson.id), quizPassed: passed.has(lesson.id), practiceDone: Boolean(record?.practiceCompletedAt) };
  });

  const weak = lessons
    .map((lesson) => ({ lesson, record: byLesson.get(lesson.id) }))
    .filter((item) => item.record && (
      item.record.quizLastCorrect === false ||
      (item.record.reviewHistory ?? []).slice(-2).some((attempt) => !attempt.correct)
    ))
    .sort((a, b) => {
      const aWrong = (a.record?.reviewHistory ?? []).filter((attempt) => !attempt.correct).length;
      const bWrong = (b.record?.reviewHistory ?? []).filter((attempt) => !attempt.correct).length;
      return bWrong - aWrong || (b.record?.quizAttempts ?? 0) - (a.record?.quizAttempts ?? 0);
    });

  const actions: CoachAction[] = [];
  const due = dueReviews[0];
  if (due) {
    const lesson = lessonById.get(due.lessonId)!;
    actions.push({
      kind: 'review', lessonId: lesson.id, title: lesson.title,
      reason: `A spaced-repetition checkpoint is due after a ${due.intervalDays}-day interval. Retrieve the idea before rereading.`,
      minutes: 10, label: 'Start recall', priority: 'high',
    });
  }
  const recovery = weak.find((item) => !actions.some((action) => action.lessonId === item.lesson.id));
  if (recovery) {
    actions.push({
      kind: 'recover', lessonId: recovery.lesson.id, title: recovery.lesson.title,
      reason: 'Recent quiz evidence shows this concept needs reinforcement. Revisit the explanation, then solve the question from memory.',
      minutes: 15, label: 'Recover topic', priority: 'high',
    });
  }
  const practice = lessons.find((lesson) => completed.has(lesson.id) && !byLesson.get(lesson.id)?.practiceCompletedAt && !actions.some((action) => action.lessonId === lesson.id));
  if (practice) {
    actions.push({
      kind: 'practice', lessonId: practice.id, title: practice.title,
      reason: 'You completed the lesson; now turn the concept into an implementation and test its edge cases.',
      minutes: 25, label: 'Build it', priority: 'medium',
    });
  }
  const next = lessons.find((lesson) => !completed.has(lesson.id) && !actions.some((action) => action.lessonId === lesson.id));
  if (next) {
    actions.push({
      kind: 'learn', lessonId: next.id, title: next.title,
      reason: 'This is the next unfinished lesson in the curriculum sequence. Build understanding before moving ahead.',
      minutes: 30, label: 'Continue learning', priority: 'steady',
    });
  }

  const strongest = [...mastery].sort((a, b) => b.score - a.score).find((item) => item.score >= 70);
  const weakest = [...mastery].sort((a, b) => a.score - b.score).find((item) => item.completed || item.quizPassed);
  const masteredCount = mastery.filter((item) => item.score >= 80).length;
  const averageMastery = mastery.length ? Math.round(mastery.reduce((sum, item) => sum + item.score, 0) / mastery.length) : 0;

  return {
    actions: actions.slice(0, 3),
    mastery: { average: averageMastery, masteredCount, assessedLessons: mastery.filter((item) => item.completed || item.quizPassed).length, totalLessons: lessons.length },
    strength: strongest ? { lessonId: strongest.lessonId, title: strongest.title, score: strongest.score } : null,
    focus: weak[0] ? { lessonId: weak[0].lesson.id, title: weak[0].lesson.title } : weakest ? { lessonId: weakest.lessonId, title: weakest.title } : null,
    message: dueReviews.length
      ? `You have ${dueReviews.length} due recall checkpoint${dueReviews.length === 1 ? '' : 's'}. Protect retention before adding too much new material.`
      : weak.length
        ? 'A recent incorrect answer is a useful signal, not a setback. Strengthen that concept before increasing difficulty.'
        : 'Keep the learning loop balanced: understand, retrieve, implement, and revisit.',
  };
}
