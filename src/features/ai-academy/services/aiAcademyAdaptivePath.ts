export type AdaptiveLesson = { id: string; title: string; level: string; duration: string };
export type AdaptiveRecord = {
  lessonId: string;
  completed?: boolean;
  quizPassed?: boolean;
  quizAttempts?: number;
  quizLastCorrect?: boolean | null;
  practiceCompletedAt?: string | Date | null;
  consecutiveCorrectReviews?: number;
  reviewHistory?: Array<{ attemptedAt: string | Date; correct: boolean }>;
};
export type AdaptiveReview = { lessonId: string; status: 'due' | 'scheduled'; dueAt: string; intervalDays: number };
export type AdaptiveMode = 'reinforce' | 'guided' | 'standard' | 'stretch';
export type AdaptiveRecommendation = {
  lessonId: string; title: string; mode: AdaptiveMode; reason: string;
  minutes: number; tab: 'learn' | 'quiz' | 'project'; priority: 'high' | 'medium' | 'steady';
};
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
function durationMinutes(value: string) {
  const match = value.match(/\d+/);
  return match ? clamp(Number(match[0]), 10, 60) : 30;
}

/** Deterministic sequencing based on saved evidence; never gates lessons or mutates progress. */
export function buildAiAcademyAdaptivePath(
  lessons: AdaptiveLesson[], completedIds: string[], quizPassedIds: string[],
  records: AdaptiveRecord[], reviewQueue: AdaptiveReview[], currentLessonId?: string,
) {
  const completed = new Set(completedIds);
  const passed = new Set(quizPassedIds);
  const byId = new Map(records.map((record) => [record.lessonId, record]));
  const lessonIndex = new Map(lessons.map((lesson, index) => [lesson.id, index]));
  const evidence = lessons.map((lesson) => {
    const record = byId.get(lesson.id);
    const score = (completed.has(lesson.id) ? 20 : 0)
      + (passed.has(lesson.id) ? 35 : 0)
      + (record?.practiceCompletedAt ? 25 : 0)
      + Math.min(20, (record?.consecutiveCorrectReviews ?? 0) * 5);
    const recent = (record?.reviewHistory ?? []).slice(-3);
    return {
      lessonId: lesson.id, title: lesson.title, score,
      completed: completed.has(lesson.id), quizPassed: passed.has(lesson.id),
      practiceDone: Boolean(record?.practiceCompletedAt),
      recentCorrect: recent.filter((attempt) => attempt.correct).length,
      recentIncorrect: recent.filter((attempt) => !attempt.correct).length,
      hasEvidence: Boolean(record || completed.has(lesson.id) || passed.has(lesson.id)),
    };
  });
  const due = reviewQueue.filter((item) => item.status === 'due' && lessonIndex.has(item.lessonId))
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())[0];
  const weak = evidence.filter((item) => item.hasEvidence && (
    item.recentIncorrect > 0 || byId.get(item.lessonId)?.quizLastCorrect === false
  )).sort((a, b) => b.recentIncorrect - a.recentIncorrect || a.score - b.score)[0];
  const needsPractice = lessons.find((lesson) => completed.has(lesson.id) && !byId.get(lesson.id)?.practiceCompletedAt);
  const nextIncomplete = lessons.find((lesson) => !completed.has(lesson.id));
  const fallback = lessons.filter((lesson) => byId.has(lesson.id))
    .sort((a, b) => (evidence.find((item) => item.lessonId === a.id)?.score ?? 0)
      - (evidence.find((item) => item.lessonId === b.id)?.score ?? 0))[0];
  const selectedId = due?.lessonId ?? weak?.lessonId ?? needsPractice?.id ?? nextIncomplete?.id ?? fallback?.id;
  const selected = lessons.find((lesson) => lesson.id === selectedId);
  if (!selected) return {
    recommendation: null as AdaptiveRecommendation | null, mode: 'guided' as AdaptiveMode,
    readiness: { score: 0, label: 'Start with foundations', prerequisiteTitle: null as string | null },
    signals: { assessedLessons: evidence.filter((item) => item.hasEvidence).length, totalLessons: lessons.length, averageEvidence: 0 },
    explanation: 'Start with the first lesson. The pathway adapts as you complete lessons, quizzes, practical work and recall checks.',
  };

  const selectedEvidence = evidence.find((item) => item.lessonId === selected.id)!;
  const selectedIndex = lessonIndex.get(selected.id) ?? 0;
  const prerequisite = selectedIndex > 0 ? lessons[selectedIndex - 1] : null;
  const prerequisiteEvidence = prerequisite ? evidence.find((item) => item.lessonId === prerequisite.id) : null;
  const readinessScore = prerequisite ? prerequisiteEvidence?.score ?? 0 : 100;
  const mode: AdaptiveMode = due || weak ? 'reinforce'
    : selectedEvidence.score >= 75 && selectedEvidence.recentCorrect >= 2 ? 'stretch'
      : !selectedEvidence.quizPassed || selectedEvidence.score < 40 ? 'guided'
        : selectedEvidence.score < 75 ? 'standard' : 'stretch';
  const reason = due
    ? 'A ' + due.intervalDays + '-day spaced-recall checkpoint is due. Retrieve the concept before moving to new material.'
    : weak
      ? 'Recent incorrect evidence suggests a short recovery loop: review the explanation, retrieve the answer, then retry.'
      : selectedEvidence.completed && !selectedEvidence.practiceDone
        ? 'The lesson is complete, but practical evidence is missing. Implement the idea and test edge cases before accelerating.'
        : mode === 'stretch'
          ? 'Recent successful recall and strong completion evidence support a more challenging implementation or transfer task.'
          : mode === 'guided'
            ? 'Build a reliable foundation with the explanation and a worked example, then verify understanding with the quiz.'
            : 'Your evidence supports the standard path. Continue with the next lesson and verify recall before advancing.';
  const tab: AdaptiveRecommendation['tab'] = due || weak ? 'quiz'
    : selectedEvidence.completed && !selectedEvidence.practiceDone ? 'project' : 'learn';
  const recommendation: AdaptiveRecommendation = {
    lessonId: selected.id, title: selected.title, mode, reason,
    minutes: due || weak ? 12 : tab === 'project' ? 25 : durationMinutes(selected.duration),
    tab, priority: due || weak ? 'high' : mode === 'stretch' ? 'medium' : 'steady',
  };
  const averageEvidence = evidence.length ? Math.round(evidence.reduce((sum, item) => sum + item.score, 0) / evidence.length) : 0;
  return {
    recommendation, mode,
    readiness: {
      score: readinessScore,
      label: !prerequisite ? 'Foundational entry point' : readinessScore >= 60 ? 'Prerequisite evidence looks ready' : 'Reinforce the previous lesson first',
      prerequisiteTitle: prerequisite?.title ?? null,
    },
    signals: { assessedLessons: evidence.filter((item) => item.hasEvidence).length, totalLessons: lessons.length, averageEvidence },
    explanation: currentLessonId && currentLessonId !== selected.id
      ? 'The suggested path is based on your saved evidence, not simply the lesson currently open.'
      : 'The suggested path updates from your saved lesson, quiz, practical and spaced-recall evidence.',
  };
}
