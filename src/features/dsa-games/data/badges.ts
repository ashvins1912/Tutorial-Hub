import type { BadgeDefinition, DsaGameChallenge, DsaGamesPersistedState } from '../types';

export const BADGES_CATALOG: BadgeDefinition[] = [
  {
    id: 'first-clear',
    title: 'First Clear',
    description: 'Completed your very first full DSA mission from reasoning to judged code.',
    rarity: 'core',
    iconKey: 'trophy',
    ruleText: 'Clear any 1 challenge end-to-end.',
  },
  {
    id: 'signal-sleuth',
    title: 'Signal Sleuth',
    description: 'Zero mistakes while matching constraints, data structures, and invariants.',
    rarity: 'core',
    iconKey: 'compass',
    ruleText: 'Clear Stage 1 (Foundation Match) with 0 mistakes.',
  },
  {
    id: 'pipeline-architect',
    title: 'Pipeline Architect',
    description: 'Assembled an entire algorithm blueprint cleanly on the first try.',
    rarity: 'core',
    iconKey: 'layers',
    ruleText: 'Clear Stage 2 (Pattern Pipeline) with 0 mistakes.',
  },
  {
    id: 'trap-dodger',
    title: 'Trap Dodger',
    description: 'Avoided every distractor bug across both Foundation and Pipeline puzzles.',
    rarity: 'rare',
    iconKey: 'shield',
    ruleText: 'Clear both drag-and-drop stages with 0 mistakes on a challenge.',
  },
  {
    id: 'linear-time-ace',
    title: 'Linear Time Ace',
    description: 'Delivered a judged O(N) solution where brute force would stall at O(N²).',
    rarity: 'core',
    iconKey: 'zap',
    ruleText: 'Earn optimal O(N) Time verdict on a linear-time challenge.',
  },
  {
    id: 'log-sniper',
    title: 'Logarithmic Sniper',
    description: 'Halved the search space cleanly to achieve judged O(log N) speed.',
    rarity: 'rare',
    iconKey: 'target',
    ruleText: 'Earn optimal O(log N) Time verdict on Binary Search.',
  },
  {
    id: 'o1-space-minimalist',
    title: 'O(1) Minimalist',
    description: 'Solved a challenge in-place with constant auxiliary memory.',
    rarity: 'rare',
    iconKey: 'feather',
    ruleText: 'Earn optimal O(1) Space verdict on any challenge.',
  },
  {
    id: 'zero-hint-purist',
    title: 'Zero-Hint Purist',
    description: 'Conquered a complete challenge with zero hints opened.',
    rarity: 'rare',
    iconKey: 'sparkles',
    ruleText: 'Complete any challenge using 0 hints.',
  },
  {
    id: 'hot-streak',
    title: 'Hot Streak',
    description: 'Chained three winning challenge clears back to back.',
    rarity: 'rare',
    iconKey: 'flame',
    ruleText: 'Reach a 3-challenge win streak.',
  },
  {
    id: 'triple-crown',
    title: 'Triple Crown',
    description: 'Earned S-Rank mastery on three separate DSA missions.',
    rarity: 'legendary',
    iconKey: 'award',
    ruleText: 'Achieve S-Rank on 3 challenges.',
  },
  {
    id: 'foundation-graduate',
    title: 'Foundation Graduate',
    description: 'Cleared every challenge in the Foundations tier.',
    rarity: 'rare',
    iconKey: 'graduation',
    ruleText: 'Complete all Foundations-tier missions.',
  },
  {
    id: 'grand-algorithm-master',
    title: 'Grand Algorithm Master',
    description: 'Conquered all core DSA arcade challenges end-to-end.',
    rarity: 'legendary',
    iconKey: 'crown',
    ruleText: 'Complete all core challenges.',
  },
  {
    id: 'web-problem-forger',
    title: 'Web Problem Forger',
    description: 'Converted a real internet problem (LeetCode, GFG, NeetCode, or TUF) into a playable game.',
    rarity: 'rare',
    iconKey: 'globe',
    ruleText: 'Import any problem from the web converter.',
  },
  {
    id: 'rps-survivor',
    title: '1M RPS Survivor',
    description: 'Stopped the 1M req/s flash ticket drop outage with zero cascading DB crash.',
    rarity: 'rare',
    iconKey: 'server',
    ruleText: 'Pass the 1M RPS Ticket Drop Crisis scenario.',
  },
  {
    id: 'zero-downtime-sre',
    title: 'Zero-Downtime SRE',
    description: 'Mitigated 3 or more live System Design failure scenarios passing every orchestrator test.',
    rarity: 'legendary',
    iconKey: 'shield',
    ruleText: 'Pass 3 System Design crisis scenarios.',
  },
  {
    id: 'sql-architect',
    title: 'SQL Architect',
    description: 'Solved DDL, DML, and query optimization challenges without destructive traps.',
    rarity: 'rare',
    iconKey: 'database',
    ruleText: 'Clear 3 SQL Arena challenges.',
  },
  {
    id: 'window-wizard',
    title: 'Window Function Wizard',
    description: 'Mastered complex analytical SQL with CTEs and window rankings.',
    rarity: 'legendary',
    iconKey: 'sparkles',
    ruleText: 'Clear 6 SQL Arena challenges.',
  },
  {
    id: 'quiz-blitz-champ',
    title: 'Quiz Blitz Champion',
    description: 'Crushed DSA, System Design, and SQL rapid-fire interview questions.',
    rarity: 'rare',
    iconKey: 'brain',
    ruleText: 'Score 800+ points in a Quiz Blitz run.',
  },
  {
    id: 'dsa-28-tactician',
    title: 'Pattern Tactician',
    description: 'Mastered 10 or more DSA patterns across the 28-pattern mastery bank.',
    rarity: 'rare',
    iconKey: 'compass',
    ruleText: 'Master 10+ DSA patterns/algorithms in drills.',
  },
  {
    id: 'sd-30-architect',
    title: 'Real-Time Systems Architect',
    description: 'Stabilized 8 or more live P0/P1 production incidents across payments, GPS, chat, video, and AI.',
    rarity: 'legendary',
    iconKey: 'server',
    ruleText: 'Clear 8+ System Design crisis scenarios.',
  },
  {
    id: 'full-stack-polymath',
    title: 'Full-Stack Polymath',
    description: 'Cleared quizzes across 6 or more engineering domains from DSA to OS, DB, Networking, Cloud, and AI.',
    rarity: 'rare',
    iconKey: 'layers',
    ruleText: 'Clear quizzes in 6+ engineering domains.',
  },
  {
    id: 'app-mastery-legend',
    title: 'Full-App Mastery Legend',
    description: 'Mastered 25+ concepts, patterns, and real-world case studies inside the unified Mastery Hub.',
    rarity: 'legendary',
    iconKey: 'crown',
    ruleText: 'Master 25+ topics in the Mastery Hub.',
  },
  {
    id: 'fde-field-responder',
    title: 'FDE Field Responder',
    description: 'Stabilized a live Forward Deployed Engineering customer escalation inside the Crisis Simulator.',
    rarity: 'rare',
    iconKey: 'shield',
    ruleText: 'Clear any 1 FDE Crisis Simulator scenario.',
  },
  {
    id: 'fde-master-operator',
    title: 'FDE Master Operator',
    description: 'Cleared all 4 enterprise FDE crisis scenarios and completed the FDE Quiz Blitz domain.',
    rarity: 'legendary',
    iconKey: 'award',
    ruleText: 'Clear all 4 FDE Crisis Sims and the FDE Quiz Blitz domain.',
  },
];

export function evaluateUnlockedBadges(
  state: DsaGamesPersistedState,
  challenges: DsaGameChallenge[],
): string[] {
  const unlocked = new Set<string>(state.unlockedBadgeIds);
  const completedRecords = Object.values(state.records).filter((r) => r.completed);
  const challengeMap = new Map(challenges.map((c) => [c.id, c]));

  if (completedRecords.length >= 1) {
    unlocked.add('first-clear');
  }

  for (const r of Object.values(state.records)) {
    const ch = challengeMap.get(r.challengeId);
    if (r.foundationCleared && r.foundationMistakes === 0) {
      unlocked.add('signal-sleuth');
    }
    if (r.pipelineCleared && r.pipelineMistakes === 0) {
      unlocked.add('pipeline-architect');
    }
    if (
      r.foundationCleared &&
      r.foundationMistakes === 0 &&
      r.pipelineCleared &&
      r.pipelineMistakes === 0
    ) {
      unlocked.add('trap-dodger');
    }
    if (r.completed && ch) {
      if (ch.targetTime === 'O(N)' && r.bestTimeComplexity === 'O(N)') {
        unlocked.add('linear-time-ace');
      }
      if (ch.targetTime === 'O(log N)' && r.bestTimeComplexity === 'O(log N)') {
        unlocked.add('log-sniper');
      }
      if (ch.targetSpace === 'O(1)' && r.bestSpaceComplexity === 'O(1)') {
        unlocked.add('o1-space-minimalist');
      }
      if (r.hintsUsed === 0) {
        unlocked.add('zero-hint-purist');
      }
    }
  }

  if (state.bestStreak >= 3) {
    unlocked.add('hot-streak');
  }

  const sRankCount = completedRecords.filter((r) => r.bestGrade === 'S').length;
  if (sRankCount >= 3) {
    unlocked.add('triple-crown');
  }

  const foundationIds = challenges.filter((c) => c.tier === 'foundations').map((c) => c.id);
  if (
    foundationIds.length > 0 &&
    foundationIds.every((id) => state.records[id]?.completed)
  ) {
    unlocked.add('foundation-graduate');
  }

  if (
    challenges.length > 0 &&
    challenges.every((c) => state.records[c.id]?.completed)
  ) {
    unlocked.add('grand-algorithm-master');
  }

  if ((state.customChallenges?.length ?? 0) >= 1) {
    unlocked.add('web-problem-forger');
  }

  const sdCleared = state.sdClearedIds ?? [];
  if (sdCleared.includes('flash-1m-ticket-drop')) {
    unlocked.add('rps-survivor');
  }
  if (sdCleared.length >= 3) {
    unlocked.add('zero-downtime-sre');
  }

  const sqlCleared = state.sqlClearedIds ?? [];
  if (sqlCleared.length >= 3) {
    unlocked.add('sql-architect');
  }
  if (sqlCleared.length >= 6) {
    unlocked.add('window-wizard');
  }

  if ((state.quizBestScore ?? 0) >= 800) {
    unlocked.add('quiz-blitz-champ');
  }

  const mastered = state.masteredTopicIds ?? [];
  const dsaMasteredCount = mastered.filter((id) => id.startsWith('pattern:') || id.startsWith('algo:')).length;
  if (dsaMasteredCount >= 10) {
    unlocked.add('dsa-28-tactician');
  }
  if (sdCleared.length >= 8) {
    unlocked.add('sd-30-architect');
  }
  if ((state.quizDomainsCleared ?? []).length >= 6) {
    unlocked.add('full-stack-polymath');
  }
  if (mastered.length >= 25) {
    unlocked.add('app-mastery-legend');
  }

  const fdeCleared = sdCleared.filter((id) => id.startsWith('fde-'));
  if (fdeCleared.length >= 1) {
    unlocked.add('fde-field-responder');
  }
  if (
    fdeCleared.includes('fde-rag-acl-leak') &&
    fdeCleared.includes('fde-legacy-erp-sync') &&
    fdeCleared.includes('fde-airgap-vpc-cutover') &&
    fdeCleared.includes('fde-webhook-replay-storm') &&
    (state.quizDomainsCleared ?? []).includes('FDE')
  ) {
    unlocked.add('fde-master-operator');
  }

  return Array.from(unlocked);
}
