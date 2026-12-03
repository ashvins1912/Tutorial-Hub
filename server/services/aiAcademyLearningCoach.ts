export type CoachProgressRecord = {
  lessonId: string; completed?: boolean; completedAt?: Date | string | null;
  quizAttempts?: number; quizPassed?: boolean; quizLastCorrect?: boolean | null;
  lastAccessedAt?: Date | string | null; practiceCompletedAt?: Date | string | null;
  nextReviewAt?: Date | string | null; revisionIntervalDays?: number;
};
export type LearningCoachRecommendation = {
  id: string; lessonId: string; kind: 'recover' | 'revise' | 'practice' | 'continue';
  priority: 'high' | 'medium' | 'low'; reason: string; action: 'quiz' | 'learn' | 'project';
};
export function buildAiAcademyLearningCoach(records: CoachProgressRecord[], lessonIds: string[], now = new Date()) {
  const byLesson = new Map(records.map((record) => [record.lessonId, record]));
  const recommendations: LearningCoachRecommendation[] = [];
  const add = (item: LearningCoachRecommendation) => {
    if (!recommendations.some((existing) => existing.lessonId === item.lessonId && existing.kind === item.kind)) recommendations.push(item);
  };
  const weak = records.filter((record) => record.quizLastCorrect === false)
    .sort((a, b) => new Date(b.lastAccessedAt ?? 0).getTime() - new Date(a.lastAccessedAt ?? 0).getTime());
  for (const record of weak.slice(0, 2)) add({
    id: `recover:${record.lessonId}`, lessonId: record.lessonId, kind: 'recover', priority: 'high',
    reason: 'Your latest quiz attempt showed this concept needs reinforcement. Revisit the explanation, then retry the quiz.', action: 'quiz',
  });
  const due = records.filter((record) => record.nextReviewAt && new Date(record.nextReviewAt).getTime() <= now.getTime())
    .sort((a, b) => new Date(a.nextReviewAt!).getTime() - new Date(b.nextReviewAt!).getTime());
  for (const record of due.slice(0, 3)) add({
    id: `revise:${record.lessonId}`, lessonId: record.lessonId, kind: 'revise', priority: 'high',
    reason: 'This lesson is due in your spaced-revision schedule. Recall it before looking at the explanation.', action: 'quiz',
  });
  const practiceGaps = records.filter((record) => record.completed && !record.practiceCompletedAt && record.quizPassed);
  for (const record of practiceGaps.slice(0, 2)) add({
    id: `practice:${record.lessonId}`, lessonId: record.lessonId, kind: 'practice', priority: 'medium',
    reason: 'You passed the knowledge check. Apply the idea in the practical task to strengthen transfer.', action: 'project',
  });
  const nextLesson = lessonIds.find((id) => !byLesson.get(id)?.completed);
  if (nextLesson && recommendations.length < 5) add({
    id: `continue:${nextLesson}`, lessonId: nextLesson, kind: 'continue',
    priority: recommendations.length ? 'low' : 'medium',
    reason: byLesson.get(nextLesson) ? 'Continue the lesson you have started and complete its learning milestone.' : 'Start the next lesson in the curriculum to build knowledge in sequence.',
    action: 'learn',
  });
  const started = records.filter((record) => (record.quizAttempts ?? 0) > 0 || record.completed || record.practiceCompletedAt).length;
  const completed = records.filter((record) => record.completed).length;
  const attempts = records.reduce((sum, record) => sum + (record.quizAttempts ?? 0), 0);
  const reinforcement = new Set([...weak.map((record) => record.lessonId), ...due.map((record) => record.lessonId)]).size;
  const headline = weak.length ? 'Let’s strengthen the concepts that challenged you.' : due.length ? 'A short recall session will protect what you’ve learned.' : completed ? 'You’re building momentum. Let’s turn knowledge into skill.' : 'Let’s build your first learning win.';
  const summary = weak.length ? `${weak.length} lesson${weak.length === 1 ? '' : 's'} need reinforcement based on your latest quiz results.`
    : due.length ? `${due.length} spaced-revision lesson${due.length === 1 ? '' : 's'} are ready for active recall.`
    : 'Your next step is selected from your saved learning progress.';
  return { headline, summary, recommendations: recommendations.slice(0, 5),
    signals: { lessonsStarted: started, lessonsCompleted: completed, quizAttempts: attempts, needsReinforcement: reinforcement } };
}
