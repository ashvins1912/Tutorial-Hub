import test from 'node:test';
import assert from 'node:assert/strict';
import { DSA_GAME_CHALLENGES } from '../data/challenges';
import { BADGES_CATALOG, evaluateUnlockedBadges } from '../data/badges';
import { ALL_SYSTEM_CRISIS_SCENARIOS as SYSTEM_CRISIS_SCENARIOS } from '../data/allSystemDesignScenarios';
import { buildFullAppQuizDeck, buildMasteryCatalog, buildMasteryTrackSummaries } from './fullContentGameBuilder';
import { convertProblemOffline } from './offlineProblemConverter';
import { SQL_GAME_CHALLENGES } from '../data/sqlChallenges';
import { QUIZ_BLITZ_QUESTIONS } from '../data/quizQuestions';
import {
  DSA_CHALLENGE_CONTENT_LINKS,
  QUIZ_DOMAIN_CONTENT_LINKS,
  SD_SCENARIO_CONTENT_LINKS,
  SQL_CHALLENGE_CONTENT_LINKS,
  VIEW_TO_GAME_LINKS,
  getContentLinkForChallenge,
} from '../data/contentGameLinks';
import { buildVisualizerSteps } from './visualizerSteps';
import { evaluateSystemScenario } from './systemDesignSim';
import { judgeSqlSubmission } from './sqlJudge';
import {
  buildComplexityVerdict,
  classifyEmpiricalCurve,
  classifyStaticSpaceComplexity,
  classifyStaticTimeComplexity,
} from './complexityJudge';
import { evaluateTrustedSolutionForTests } from './codeSandboxRunner';
import {
  applyChallengeCompletion,
  calculateGrade,
  computeScoreBreakdown,
  createInitialGameState,
  getLevelFromXp,
  loadGameState,
  saveGameState,
} from './scoring';

test('all 300 challenges have unique IDs, valid foundation slots, pipeline slots, and distractors', () => {
  assert.equal(DSA_GAME_CHALLENGES.length, 300);
  const ids = new Set<string>();
  for (const ch of DSA_GAME_CHALLENGES) {
    assert.ok(!ids.has(ch.id), `Duplicate challenge id: ${ch.id}`);
    ids.add(ch.id);

    const foundationTargets = ch.foundationCards.map((c) => c.targetSlot);
    assert.ok(foundationTargets.includes('budget'), `${ch.id}: missing budget card`);
    assert.ok(foundationTargets.includes('structure'), `${ch.id}: missing structure card`);
    assert.ok(foundationTargets.includes('invariant'), `${ch.id}: missing invariant card`);
    assert.ok(foundationTargets.filter((t) => t === null).length >= 2, `${ch.id}: needs foundation distractors`);

    const pipelineTargets = ch.pipelineBlocks.map((b) => b.targetSlot);
    for (const slot of ['init', 'loop', 'transition', 'return']) {
      assert.ok(pipelineTargets.includes(slot as 'init'), `${ch.id}: missing pipeline slot ${slot}`);
    }
    assert.ok(pipelineTargets.filter((t) => t === null).length >= 2, `${ch.id}: needs pipeline distractors`);
    assert.ok(ch.testCases.length >= 4, `${ch.id}: needs at least 4 test cases`);
  }
});

test('every challenge reference solution passes 100% of its test cases and benchmarked originals meet static targets', () => {
  for (const ch of DSA_GAME_CHALLENGES) {
    const result = evaluateTrustedSolutionForTests(ch, ch.referenceSolution);
    assert.equal(
      result.passedCount,
      result.totalCount,
      `${ch.id} failed tests: ${result.failures.join('; ')}`,
    );

    if(ch.topic) {
      assert.ok(ch.testCases.some(t=>t.hidden));
      assert.ok(new Set(ch.testCases.map(t=>t.expected)).size>1,ch.id);
      assert.ok(ch.testCases.every(t=>Number.isSafeInteger(t.expected)));
      assert.equal(ch.functionName,'solve');
      continue;
    }
    const verdict = buildComplexityVerdict({
      code: ch.referenceSolution,
      functionName: ch.functionName,
      targetTime: ch.targetTime,
      targetSpace: ch.targetSpace,
      empiricalPoints: [],
    });

    assert.equal(
      verdict.timeOptimal,
      true,
      `${ch.id}: expected time <= ${ch.targetTime}, got ${verdict.detectedTime} (${verdict.timeReason})`,
    );
    assert.equal(
      verdict.spaceOptimal,
      true,
      `${ch.id}: expected space <= ${ch.targetSpace}, got ${verdict.detectedSpace} (${verdict.spaceReason})`,
    );
  }
});

test('static complexity classifier differentiates O(1), O(log N), O(N), O(N log N), O(N^2), and O(2^N)', () => {
  const o1 = classifyStaticTimeComplexity('function f(x) { return x + 1; }', 'f');
  assert.equal(o1.complexity, 'O(1)');

  const oLogN = classifyStaticTimeComplexity(
    `function bs(nums, t) {
      let left = 0, right = nums.length - 1;
      while (left <= right) {
        const mid = left + Math.floor((right - left) / 2);
        if (nums[mid] === t) return mid;
        if (nums[mid] < t) left = mid + 1; else right = mid - 1;
      }
      return -1;
    }`,
    'bs',
  );
  assert.equal(oLogN.complexity, 'O(log N)');

  const oNLogN = classifyStaticTimeComplexity(
    'function s(a) { return [...a].sort((x, y) => x - y); }',
    's',
  );
  assert.equal(oNLogN.complexity, 'O(N log N)');

  const oN2 = classifyStaticTimeComplexity(
    `function pair(nums, t) {
      for (let i = 0; i < nums.length; i++) {
        for (let j = i + 1; j < nums.length; j++) {
          if (nums[i] + nums[j] === t) return [i, j];
        }
      }
      return [];
    }`,
    'pair',
  );
  assert.equal(oN2.complexity, 'O(N²)');

  const o2N = classifyStaticTimeComplexity(
    `function climb(n) {
      if (n <= 2) return n;
      return climb(n - 1) + climb(n - 2);
    }`,
    'climb',
  );
  assert.equal(o2N.complexity, 'O(2^N)');

  const spaceO1 = classifyStaticSpaceComplexity(
    'function anag(s, t) { const c = new Int32Array(26); for (let i = 0; i < s.length; i++) c[0]++; return true; }',
    'anag',
  );
  assert.equal(spaceO1.complexity, 'O(1)');

  const spaceON = classifyStaticSpaceComplexity(
    'function two(a) { const m = new Map(); for (let i = 0; i < a.length; i++) m.set(a[i], i); return []; }',
    'two',
  );
  assert.equal(spaceON.complexity, 'O(N)');
});

test('empirical curve classifier detects flat, linear, and quadratic growth accurately', () => {
  const flat = classifyEmpiricalCurve([
    { size: 100, avgMs: 0.01, repeats: 50 },
    { size: 1600, avgMs: 0.011, repeats: 50 },
  ]);
  assert.equal(flat.empiricalClass, 'O(1)');

  const linear = classifyEmpiricalCurve([
    { size: 100, avgMs: 0.05, repeats: 20 },
    { size: 1600, avgMs: 0.8, repeats: 20 },
  ]);
  assert.equal(linear.empiricalClass, 'O(N)');

  const quad = classifyEmpiricalCurve([
    { size: 100, avgMs: 0.05, repeats: 10 },
    { size: 1600, avgMs: 12.8, repeats: 2 },
  ]);
  assert.equal(quad.empiricalClass, 'O(N²)');
});

test('scoring, grade thresholds, XP levels, and badge unlocking behave predictably', () => {
  const perfectVerdict = {
    detectedTime: 'O(N)' as const,
    detectedSpace: 'O(N)' as const,
    targetTime: 'O(N)' as const,
    targetSpace: 'O(N)' as const,
    timeOptimal: true,
    spaceOptimal: true,
    timeReason: 'ok',
    spaceReason: 'ok',
    empiricalTimeClass: 'O(N)' as const,
    empiricalRatio: 4,
    empiricalPoints: [],
  };

  const perfect = computeScoreBreakdown({
    foundationCleared: true,
    foundationMistakes: 0,
    pipelineCleared: true,
    pipelineMistakes: 0,
    passedCount: 5,
    totalCount: 5,
    complexity: perfectVerdict,
    hintsUsed: 0,
    streak: 1,
  });
  assert.equal(perfect.totalPoints, 1100);
  assert.equal(perfect.grade, 'S');
  assert.equal(calculateGrade(820), 'A');
  assert.equal(calculateGrade(660), 'B');
  assert.equal(calculateGrade(500), 'C');

  const penalized = computeScoreBreakdown({
    foundationCleared: true,
    foundationMistakes: 2,
    pipelineCleared: true,
    pipelineMistakes: 1,
    passedCount: 5,
    totalCount: 5,
    complexity: { ...perfectVerdict, timeOptimal: false, spaceOptimal: false },
    hintsUsed: 2,
    streak: 1,
  });
  assert.ok(penalized.totalPoints < perfect.totalPoints);

  let state = createInitialGameState();
  const foundationChallenges = DSA_GAME_CHALLENGES.filter((c) => c.tier === 'foundations');
  let newlyUnlocked: string[] = [];

  for (const ch of foundationChallenges) {
    const out = applyChallengeCompletion({
      state,
      challenge: ch,
      challenges: DSA_GAME_CHALLENGES,
      foundationCleared: true,
      foundationMistakes: 0,
      pipelineCleared: true,
      pipelineMistakes: 0,
      codePassed: true,
      passedCount: ch.testCases.length,
      totalCount: ch.testCases.length,
      complexity: {
        ...perfectVerdict,
        detectedTime: ch.targetTime,
        detectedSpace: ch.targetSpace,
        targetTime: ch.targetTime,
        targetSpace: ch.targetSpace,
      },
      hintsUsed: 0,
      savedCode: ch.referenceSolution,
    });
    state = out.nextState;
    newlyUnlocked = [...newlyUnlocked, ...out.newlyUnlockedBadgeIds];
  }

  assert.equal(state.currentStreak, foundationChallenges.length);
  assert.ok(state.unlockedBadgeIds.includes('first-clear'));
  assert.ok(state.unlockedBadgeIds.includes('signal-sleuth'));
  assert.ok(state.unlockedBadgeIds.includes('pipeline-architect'));
  assert.ok(state.unlockedBadgeIds.includes('trap-dodger'));
  assert.ok(state.unlockedBadgeIds.includes('hot-streak'));
  assert.ok(state.unlockedBadgeIds.includes('triple-crown'));
  assert.ok(state.unlockedBadgeIds.includes('foundation-graduate'));
  assert.ok(state.unlockedBadgeIds.includes('zero-hint-purist'));
  assert.ok(newlyUnlocked.length >= 6);

  const lvl = getLevelFromXp(state.xp);
  assert.ok(lvl.level >= 2);
  assert.equal(BADGES_CATALOG.length, 24);

  // Idempotency check on evaluateUnlockedBadges
  const reeval = evaluateUnlockedBadges(state, DSA_GAME_CHALLENGES);
  assert.equal(reeval.length, state.unlockedBadgeIds.length);
});

test('localStorage load/save handles round-trip and corrupted payloads cleanly', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  const state = createInitialGameState();
  state.totalScore = 990;
  state.currentStreak = 2;
  state.unlockedBadgeIds = ['first-clear'];
  state.sdClearedIds = ['flash-1m-ticket-drop'];
  state.sqlClearedIds = ['sql-ddl-orders-schema'];
  state.quizBestScore = 820;
  saveGameState(mockStorage, state);

  const loaded = loadGameState(mockStorage);
  assert.equal(loaded.totalScore, 990);
  assert.equal(loaded.currentStreak, 2);
  assert.deepEqual(loaded.unlockedBadgeIds, ['first-clear']);
  assert.deepEqual(loaded.sdClearedIds, ['flash-1m-ticket-drop']);
  assert.deepEqual(loaded.sqlClearedIds, ['sql-ddl-orders-schema']);
  assert.equal(loaded.quizBestScore, 820);

  mockStorage.setItem('patternforge_dsa_games_state_v1', '{broken-json');
  const fallback = loadGameState(mockStorage);
  assert.equal(fallback.totalScore, 0);
  assert.deepEqual(fallback.unlockedBadgeIds, []);
  assert.deepEqual(fallback.sdClearedIds, []);
  assert.deepEqual(fallback.sqlClearedIds, []);
  assert.equal(fallback.quizBestScore, 0);
});

test('2D/3D visualizer generates step frames for every built-in challenge and fallback for imported challenges', () => {
  for (const ch of DSA_GAME_CHALLENGES) {
    const steps = buildVisualizerSteps(ch);
    assert.ok(steps.length >= 3, `${ch.id}: expected >= 3 visualizer steps`);
    assert.ok(steps[0].title.length > 0 && steps[0].explanation.length > 0);
  }
  const custom = { ...DSA_GAME_CHALLENGES[0], id: 'web-custom-example' };
  const fallbackSteps = buildVisualizerSteps(custom);
  assert.ok(fallbackSteps.length >= 3);
});

test('System Design crisis simulator passes optimal architectures and rejects trap mitigations', () => {
  assert.equal(SYSTEM_CRISIS_SCENARIOS.length, 16);

  for (const sc of SYSTEM_CRISIS_SCENARIOS) {
    const nonTraps = sc.mitigations.filter((m) => !m.isTrap).map((m) => m.id);
    const optimal = evaluateSystemScenario(sc, nonTraps);
    assert.equal(
      optimal.allPassed,
      true,
      `${sc.id} optimal config failed: ${optimal.testResults.filter((t) => !t.passed).map((t) => t.name).join(', ')} (budget ${optimal.budgetUsed}/${sc.budget})`,
    );
    assert.equal(optimal.overBudget, false);
    assert.equal(optimal.trapWarnings.length, 0);

    const traps = sc.mitigations.filter((m) => m.isTrap).map((m) => m.id);
    assert.ok(traps.length >= 1, `${sc.id} should include at least one trap`);
    const bad = evaluateSystemScenario(sc, traps);
    assert.equal(bad.allPassed, false);
    assert.ok(bad.trapWarnings.length >= 1);
  }
});

test('SQL judge accepts every optimal query, rejects empty/starter SQL, and flags unsafe UPDATE without WHERE', () => {
  assert.equal(SQL_GAME_CHALLENGES.length, 6);

  for (const ch of SQL_GAME_CHALLENGES) {
    const pass = judgeSqlSubmission(ch, ch.optimalSql);
    assert.equal(
      pass.passed,
      true,
      `${ch.id} optimalSql failed: ${pass.checks.filter((c) => !c.passed).map((c) => c.label).join(', ')} ${pass.warnings.join('; ')}`,
    );
    assert.equal(pass.grade, 'S');

    const starter = judgeSqlSubmission(ch, ch.starterSql);
    assert.equal(starter.passed, false, `${ch.id} starterSql should not pass`);
  }

  const dmlChallenge = SQL_GAME_CHALLENGES.find((c) => c.id === 'sql-dml-safe-update')!;
  const unsafe = judgeSqlSubmission(dmlChallenge, 'UPDATE products SET price = price * 1.10;');
  assert.equal(unsafe.passed, false);
  assert.ok(unsafe.warnings.some((w) => /WHERE/i.test(w)));
});

test('Quiz Blitz question bank and new mode badges unlock accurately', () => {
  assert.ok(QUIZ_BLITZ_QUESTIONS.length >= 9);
  for (const q of QUIZ_BLITZ_QUESTIONS) {
    assert.ok(q.options.length >= 3);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
  }

  const state = createInitialGameState();
  state.customChallenges = [{ ...DSA_GAME_CHALLENGES[0], id: 'custom-1' }];
  state.sdClearedIds = [
    'flash-1m-ticket-drop',
    'db-primary-crash-checkout',
    'viral-fanout-herd',
  ];
  state.sqlClearedIds = SQL_GAME_CHALLENGES.map((c) => c.id);
  state.quizBestScore = 900;

  const unlocked = evaluateUnlockedBadges(state, DSA_GAME_CHALLENGES);
  assert.ok(unlocked.includes('web-problem-forger'));
  assert.ok(unlocked.includes('rps-survivor'));
  assert.ok(unlocked.includes('zero-downtime-sre'));
  assert.ok(unlocked.includes('sql-architect'));
  assert.ok(unlocked.includes('window-wizard'));
  assert.ok(unlocked.includes('quiz-blitz-champ'));

  // Verify full-app quiz deck, linked mastery catalog, and offline problem converter
  const deck = buildFullAppQuizDeck();
  assert.ok(deck.length >= 250, `Expected 250+ verified quiz questions, got ${deck.length}`);
  for (const q of deck) {
    assert.ok(q.options.length >= 2, `${q.id}: needs >= 2 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `${q.id}: invalid correctIndex`);
  }

  const catalog = buildMasteryCatalog();
  assert.ok(catalog.length >= 300, `Expected 300+ linked mastery items, got ${catalog.length}`);
  const tracks = buildMasteryTrackSummaries();
  assert.equal(tracks.length, 11);

  const offline = convertProblemOffline({
    platform: 'LeetCode',
    query: 'Best Time to Buy and Sell Stock',
    statement: 'Given prices array, maximize single buy/sell profit in O(n) time and O(1) space.',
  });
  assert.ok(offline.title.includes('Buy and Sell Stock'));
  assert.ok(offline.foundationCards.length >= 4);
  assert.ok(offline.pipelineBlocks.length >= 4);

  // Verify 4 new full-app mastery badges unlock accurately
  state.sdClearedIds = SYSTEM_CRISIS_SCENARIOS.slice(0, 8).map((s) => s.id);
  state.quizDomainsCleared = ['DSA', 'System Design', 'Case Studies', 'SQL & DB', 'OS Internals', 'Networking'];
  state.masteredTopicIds = catalog.slice(0, 25).map((i) => i.id);
  const fullUnlocked = evaluateUnlockedBadges(state, DSA_GAME_CHALLENGES);
  assert.ok(fullUnlocked.includes('dsa-28-tactician'));
  assert.ok(fullUnlocked.includes('sd-30-architect'));
  assert.ok(fullUnlocked.includes('full-stack-polymath'));
  assert.ok(fullUnlocked.includes('app-mastery-legend'));
});

test('bi-directional Content <-> Game links cover every mission, scenario, SQL challenge, quiz domain, and non-game view', () => {
  const challengeIds = new Set(DSA_GAME_CHALLENGES.map((c) => c.id));
  const scenarioIds = new Set(SYSTEM_CRISIS_SCENARIOS.map((s) => s.id));
  const sqlIds = new Set(SQL_GAME_CHALLENGES.map((c) => c.id));

  for (const ch of DSA_GAME_CHALLENGES) {
    const link = DSA_CHALLENGE_CONTENT_LINKS[ch.id];
    assert.ok(link, `Missing content link for DSA mission ${ch.id}`);
    assert.ok(link.label.length > 0 && link.summary.length > 0);
  }

  // Smart fallback for web-imported challenges
  const importedFallback = getContentLinkForChallenge({
    id: 'imported-trapping-rain-water-abc',
    pattern: 'Two Pointers',
    title: 'Trapping Rain Water',
  });
  assert.equal(importedFallback.algorithmId, 'two-pointers');

  for (const sc of SYSTEM_CRISIS_SCENARIOS) {
    const link = SD_SCENARIO_CONTENT_LINKS[sc.id];
    assert.ok(link, `Missing content link for SD scenario ${sc.id}`);
    assert.ok(link.label.length > 0);
  }

  for (const sql of SQL_GAME_CHALLENGES) {
    const link = SQL_CHALLENGE_CONTENT_LINKS[sql.id];
    assert.ok(link, `Missing content link for SQL challenge ${sql.id}`);
    assert.ok(link.label.length > 0);
  }

  for (const domain of [
    'ALL',
    'DSA',
    'System Design',
    'Case Studies',
    'SQL & DB',
    'OS Internals',
    'Networking',
    'Cloud & DevOps',
    'OOD & SOLID',
    'AI Engineering',
    'Desi Models',
    'FDE',
  ] as const) {
    assert.ok(QUIZ_DOMAIN_CONTENT_LINKS[domain], `Missing quiz content link for ${domain}`);
  }

  const views = Object.keys(VIEW_TO_GAME_LINKS);
  assert.equal(views.length, 26, `Expected 26 non-game TopViews mapped, got ${views.length}`);

  for (const [view, rec] of Object.entries(VIEW_TO_GAME_LINKS)) {
    const targets = [rec.target, ...(rec.secondaryTarget ? [rec.secondaryTarget] : [])];
    for (const target of targets) {
      if (target.mode === 'arcade' && target.challengeId) {
        assert.ok(challengeIds.has(target.challengeId), `${view}: invalid challengeId ${target.challengeId}`);
      }
      if (target.mode === 'system-design' && target.scenarioId) {
        assert.ok(scenarioIds.has(target.scenarioId), `${view}: invalid scenarioId ${target.scenarioId}`);
      }
      if (target.mode === 'sql' && target.sqlId) {
        assert.ok(sqlIds.has(target.sqlId), `${view}: invalid sqlId ${target.sqlId}`);
      }
    }
  }
});

import { catalogTopics } from '../../../../shared/brainCatalog';
import { starter, javaProgram } from './languageJudge';
import { missions, routeFor } from './topicRoutes';

test('each catalog topic rotates through its own missions and all languages have a valid entry point', () => {
  const all = DSA_GAME_CHALLENGES;
  assert.equal(new Set(all.map(c => c.title)).size, all.length);
  const ids = new Set(all.flatMap(c => c.topic ? [c.topic] : []));
  assert.deepEqual(ids, new Set(catalogTopics.map(t => t.topic)));
  assert.equal([...ids].filter(id => id.startsWith('pattern:')).length, 28);
  assert.equal([...ids].filter(id => id.startsWith('algo:')).length, 108);
  for (const id of ids) {
    const linked = all.filter(c => c.topic === id);
    assert.ok(linked.length >= 2, id);
    const routes = Array.from({length: linked.length + 3}, (_, i) => routeFor(id, 'DSA', i));
    for (const c of linked) {
      assert.equal(missions[c.id], id);
      assert.ok(routes.some(r => r.mode === 'arcade' && r.challengeId === c.id), c.id);
      assert.ok(c.constraints.every(Boolean));
    }
  }
  for (const c of all) {
    assert.ok(starter(c, 'python').startsWith('def ' + c.functionName + '('));
    const program = javaProgram(c, starter(c, 'java'), c.testCases);
    assert.ok(!program.includes('undefined'));
    assert.equal(program.split('__result__').length - 1, c.testCases.length);
  }
});

test('independent controls for repeat detection, signed sums and residual flow', () => {
  function verify(title: string, a: number[], expected: number) {
    const c = DSA_GAME_CHALLENGES.find(item => item.title === title)!;
    const testCases = [{ ...c.testCases[0], args: [a], expected }];
    assert.deepEqual(evaluateTrustedSolutionForTests({ ...c, testCases }, c.referenceSolution).failures, []);
  }
  for (let i = 0; i < 256; i++) {
    const a = Array.from({length: 4}, (_, j) => [-1, 0, 1, 3][(i >> (2*j)) & 3]);
    verify('First repeat', a, a.findIndex((x, j) => a.indexOf(x) < j));
    let count = 0;
    for (let l = 0; l < a.length; l++)
      for (let r = l+1; r <= a.length; r++)
        if (a.slice(l, r).reduce((s,x) => s+x) === 3) count++;
    verify('Prefix pairs', a, count);
  }
  // Paths through 1 and 2 can jointly saturate the two incoming sink edges.
  verify('Maximum delivery', [0,1,4, 0,2,2, 1,2,2, 1,4,1, 2,4,3], 4);
  verify('Maximum delivery', [0,2,3, 3,4,2], 0);
});
