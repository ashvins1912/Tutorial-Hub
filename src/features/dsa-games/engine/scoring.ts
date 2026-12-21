import type {
  ChallengeRecord,
  ComplexityVerdict,
  DsaGameChallenge,
  DsaGamesPersistedState,
  GameGrade,
  ScoreBreakdown,
} from '../types';
import { evaluateUnlockedBadges } from '../data/badges';

export const DSA_GAMES_STORAGE_KEY = 'patternforge_dsa_games_state_v1';

export function createInitialGameState(): DsaGamesPersistedState {
  return {
    version: 1,
    totalScore: 0,
    xp: 0,
    currentStreak: 0,
    bestStreak: 0,
    unlockedBadgeIds: [],
    records: {},
    customChallenges: [],
    sdClearedIds: [],
    sqlClearedIds: [],
    quizBestScore: 0,
    muted: false,
  };
}

export function loadGameState(storage: Pick<Storage, 'getItem'> | null): DsaGamesPersistedState {
  if (!storage) return createInitialGameState();
  try {
    const raw = storage.getItem(DSA_GAMES_STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<DsaGamesPersistedState>;
    if (!parsed || parsed.version !== 1 || typeof parsed.records !== 'object' || !parsed.records) {
      return createInitialGameState();
    }
    return {
      version: 1,
      totalScore: typeof parsed.totalScore === 'number' && Number.isFinite(parsed.totalScore) ? parsed.totalScore : 0,
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
      currentStreak: typeof parsed.currentStreak === 'number' && Number.isFinite(parsed.currentStreak) ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' && Number.isFinite(parsed.bestStreak) ? parsed.bestStreak : 0,
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds.filter((x) => typeof x === 'string') : [],
      records: parsed.records,
      customChallenges: Array.isArray(parsed.customChallenges)
        ? parsed.customChallenges.filter((c): c is DsaGameChallenge => Boolean(c && typeof c.id === 'string' && typeof c.title === 'string'))
        : [],
      sdClearedIds: Array.isArray(parsed.sdClearedIds) ? parsed.sdClearedIds.filter((x) => typeof x === 'string') : [],
      sqlClearedIds: Array.isArray(parsed.sqlClearedIds) ? parsed.sqlClearedIds.filter((x) => typeof x === 'string') : [],
      quizBestScore: typeof parsed.quizBestScore === 'number' && Number.isFinite(parsed.quizBestScore) ? parsed.quizBestScore : 0,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(
  storage: Pick<Storage, 'setItem'> | null,
  state: DsaGamesPersistedState,
): void {
  if (!storage) return;
  try {
    storage.setItem(DSA_GAMES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota errors
  }
}

export function calculateGrade(totalPoints: number): GameGrade {
  if (totalPoints >= 950) return 'S';
  if (totalPoints >= 800) return 'A';
  if (totalPoints >= 650) return 'B';
  return 'C';
}

export function computeScoreBreakdown(params: {
  foundationCleared: boolean;
  foundationMistakes: number;
  pipelineCleared: boolean;
  pipelineMistakes: number;
  passedCount: number;
  totalCount: number;
  complexity: ComplexityVerdict | null;
  hintsUsed: number;
  streak: number;
}): ScoreBreakdown {
  const foundationPoints = params.foundationCleared
    ? Math.max(100, 250 - params.foundationMistakes * 35)
    : 0;

  const pipelinePoints = params.pipelineCleared
    ? Math.max(100, 250 - params.pipelineMistakes * 35)
    : 0;

  const passRatio =
    params.totalCount > 0 ? Math.min(1, params.passedCount / params.totalCount) : 0;
  const correctnessPoints = Math.round(passRatio * (params.complexity?.unmeasured ? 500 : 300));

  const timePoints =
    params.complexity && !params.complexity.unmeasured && passRatio === 1
      ? params.complexity.timeOptimal
        ? 100
        : 40
      : 0;

  const spacePoints =
    params.complexity && !params.complexity.unmeasured && passRatio === 1
      ? params.complexity.spaceOptimal
        ? 100
        : 45
      : 0;

  const cleanStagesBonus =
    params.foundationCleared &&
    params.pipelineCleared &&
    params.foundationMistakes === 0 &&
    params.pipelineMistakes === 0
      ? 50
      : 0;
  const zeroHintBonus = passRatio === 1 && params.hintsUsed === 0 ? 50 : 0;
  const hintPenalty = Math.min(60, params.hintsUsed * 20);
  const bonusPoints = Math.max(0, cleanStagesBonus + zeroHintBonus - hintPenalty);

  const baseSubtotal =
    foundationPoints +
    pipelinePoints +
    correctnessPoints +
    timePoints +
    spacePoints +
    bonusPoints;

  const streakMultiplier = params.streak >= 5 ? 1.2 : params.streak >= 3 ? 1.1 : 1.0;
  const totalPoints = Math.round(baseSubtotal * streakMultiplier);

  return {
    foundationPoints,
    pipelinePoints,
    correctnessPoints,
    timePoints,
    spacePoints,
    bonusPoints,
    streakMultiplier,
    totalPoints,
    grade: calculateGrade(totalPoints),
  };
}

export function getLevelFromXp(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const step = 600;
  const level = Math.floor(Math.max(0, xp) / step) + 1;
  const titles = [
    'Novice Coder',
    'Pattern Scout',
    'Window Runner',
    'Pointer Tactician',
    'DP Architect',
    'Algorithm Master',
  ];
  const title = titles[Math.min(titles.length - 1, level - 1)];
  const currentLevelXp = xp % step;
  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp: step,
    progressPct: Math.min(100, Math.round((currentLevelXp / step) * 100)),
  };
}

const GRADE_RANK: Record<GameGrade, number> = { C: 1, B: 2, A: 3, S: 4 };

export function applyChallengeCompletion(params: {
  state: DsaGamesPersistedState;
  challenge: DsaGameChallenge;
  challenges: DsaGameChallenge[];
  foundationCleared: boolean;
  foundationMistakes: number;
  pipelineCleared: boolean;
  pipelineMistakes: number;
  codePassed: boolean;
  passedCount: number;
  totalCount: number;
  complexity: ComplexityVerdict;
  hintsUsed: number;
  savedCode: string;
}): {
  nextState: DsaGamesPersistedState;
  breakdown: ScoreBreakdown;
  newlyUnlockedBadgeIds: string[];
} {
  const { state, challenge, challenges } = params;
  const prev = state.records[challenge.id];
  const newStreak = params.codePassed ? state.currentStreak + 1 : 0;
  const bestStreak = Math.max(state.bestStreak, newStreak);

  const breakdown = computeScoreBreakdown({
    foundationCleared: params.foundationCleared,
    foundationMistakes: params.foundationMistakes,
    pipelineCleared: params.pipelineCleared,
    pipelineMistakes: params.pipelineMistakes,
    passedCount: params.passedCount,
    totalCount: params.totalCount,
    complexity: params.complexity,
    hintsUsed: params.hintsUsed,
    streak: newStreak,
  });

  const bestScore = Math.max(prev?.bestScore ?? 0, breakdown.totalPoints);
  const bestGrade: GameGrade =
    prev && GRADE_RANK[prev.bestGrade] > GRADE_RANK[breakdown.grade]
      ? prev.bestGrade
      : breakdown.grade;

  const isCompletedNow =
    Boolean(prev?.completed) ||
    (params.foundationCleared && params.pipelineCleared && params.codePassed);

  const nextRecord: ChallengeRecord = {
    challengeId: challenge.id,
    completed: isCompletedNow,
    bestScore,
    bestGrade,
    foundationCleared: Boolean(prev?.foundationCleared || params.foundationCleared),
    foundationMistakes: prev?.foundationCleared
      ? Math.min(prev.foundationMistakes, params.foundationMistakes)
      : params.foundationMistakes,
    pipelineCleared: Boolean(prev?.pipelineCleared || params.pipelineCleared),
    pipelineMistakes: prev?.pipelineCleared
      ? Math.min(prev.pipelineMistakes, params.pipelineMistakes)
      : params.pipelineMistakes,
    codePassed: Boolean(prev?.codePassed || params.codePassed),
    bestTimeComplexity: params.codePassed && !params.complexity.unmeasured
      ? params.complexity.detectedTime
      : prev?.bestTimeComplexity ?? null,
    bestSpaceComplexity: params.codePassed && !params.complexity.unmeasured
      ? params.complexity.detectedSpace
      : prev?.bestSpaceComplexity ?? null,
    hintsUsed: prev?.completed
      ? Math.min(prev.hintsUsed, params.hintsUsed)
      : params.hintsUsed,
    attempts: (prev?.attempts ?? 0) + 1,
    savedCode: params.savedCode,
    lastPlayedAt: new Date().toISOString(),
  };

  const nextRecords = {
    ...state.records,
    [challenge.id]: nextRecord,
  };

  const totalScore = Object.values(nextRecords).reduce((sum, r) => sum + r.bestScore, 0);
  const xpGain = params.codePassed ? (prev?.completed ? 60 : Math.round(breakdown.totalPoints * 0.45)) : 25;

  const candidateState: DsaGamesPersistedState = {
    ...state,
    totalScore,
    xp: state.xp + xpGain,
    currentStreak: newStreak,
    bestStreak,
    records: nextRecords,
  };

  const allUnlocked = evaluateUnlockedBadges(candidateState, challenges);
  const prevSet = new Set(state.unlockedBadgeIds);
  const newlyUnlockedBadgeIds = allUnlocked.filter((id) => !prevSet.has(id));

  return {
    nextState: {
      ...candidateState,
      unlockedBadgeIds: allUnlocked,
    },
    breakdown,
    newlyUnlockedBadgeIds,
  };
}
