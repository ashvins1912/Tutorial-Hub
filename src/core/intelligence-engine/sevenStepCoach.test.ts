import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeProblemForSevenSteps,
  BRAIN_TRAINING_TECHNIQUES,
  BOTTLENECK_PATTERN_RULES,
  buildTechniqueRecord,
  CONSTRAINT_COMPLEXITY_TABLE,
  DECODE_MENTAL_MODEL,
  evaluateConstraintStep,
  evaluateDissectionStep,
  evaluatePatternStep,
  NOVICE_VS_SOLVER_HABITS,
  STARTER_PROBLEMS,
} from './sevenStepCoach';
import { buildAppIntelligenceEngine } from './appCorpusAdapter';

test('D.E.C.O.D.E., Novice vs Solver, constraints table, and brain training data are complete', () => {
  assert.equal(CONSTRAINT_COMPLEXITY_TABLE.length, 4);
  assert.deepEqual(
    CONSTRAINT_COMPLEXITY_TABLE.map((r) => r.id),
    ['n20', 'n1000', 'n1e5', 'n1e8']
  );
  assert.equal(DECODE_MENTAL_MODEL.length, 5);
  assert.deepEqual(
    DECODE_MENTAL_MODEL.map((f) => f.letter),
    ['D', 'E', 'C', 'O', 'E']
  );
  assert.equal(NOVICE_VS_SOLVER_HABITS.length, 4);
  assert.equal(BRAIN_TRAINING_TECHNIQUES.length, 4);
  assert.ok(BOTTLENECK_PATTERN_RULES.length >= 6);
  assert.ok(STARTER_PROBLEMS.some((s) => s.prompt === 'Medium Trees'));
  assert.ok(STARTER_PROBLEMS.some((s) => s.prompt === 'Hard Graphs'));
});

test('analyzeProblemForSevenSteps detects clues, constraint tiers, B.U.D., and What-If twists accurately', () => {
  const negSubarray = analyzeProblemForSevenSteps(
    'Given integer array nums (N <= 10^5, negative values, duplicates), count contiguous subarrays with sum k.'
  );
  assert.equal(negSubarray.expectedTierId, 'n1e5');
  assert.equal(negSubarray.expectedPatternId, 'sliding-or-prefix');
  assert.ok(negSubarray.detectedClues.some((c) => c.id === 'contiguous'));
  assert.ok(negSubarray.detectedClues.some((c) => c.id === 'negatives'));
  assert.ok(negSubarray.alternativePatternNote?.includes('Prefix Sum'));
  assert.ok(negSubarray.decodeLens.budAudit.bottleneck.length > 10);
  assert.ok(negSubarray.decodeLens.budAudit.duplicatedWork.length > 10);
  assert.ok(negSubarray.decodeLens.whatIfTwists.length >= 2);

  const backtrack = analyzeProblemForSevenSteps(
    'Given N <= 18 unique numbers, generate all possible combinations summing to target.'
  );
  assert.equal(backtrack.expectedTierId, 'n20');
  assert.equal(backtrack.expectedPatternId, 'backtracking-recursion');

  const hugeRange = analyzeProblemForSevenSteps(
    'Given a sorted range N >= 10^9, find minimum feasible integer meeting condition.'
  );
  assert.equal(hugeRange.expectedTierId, 'n1e8');
  assert.equal(hugeRange.expectedPatternId, 'hash-or-bsearch');

  const topicDrill = analyzeProblemForSevenSteps('Hard Graphs');
  assert.equal(topicDrill.isTopicDifficultyPrompt, true);
  assert.equal(topicDrill.difficulty, 'Hard');
  assert.equal(topicDrill.expectedPatternId, 'graph-traversal');
});

test('step evaluators emit actionable corrections and build 1-line trigger log records', () => {
  const analysis = analyzeProblemForSevenSteps(
    'Given array nums (N <= 10^5) with negatives, count contiguous subarrays with sum k.'
  );

  // Dissection fails when missing critical edge case / note
  const badDissect = evaluateDissectionStep(analysis, ['empty'], '');
  assert.equal(badDissect.passed, false);
  assert.ok(badDissect.correction);

  const goodDissect = evaluateDissectionStep(
    analysis,
    analysis.edgeCases.filter((e) => e.critical).map((e) => e.id),
    'Return integer count; watch contiguous subarray and negative numbers.'
  );
  assert.equal(goodDissect.passed, true);

  // Constraint fails when picking O(N^2) for N <= 10^5
  const badConstraint = evaluateConstraintStep(analysis, 'n1000');
  assert.equal(badConstraint.passed, false);
  assert.ok(badConstraint.correction?.techniqueRule.includes('10^5'));

  const goodConstraint = evaluateConstraintStep(analysis, 'n1e5');
  assert.equal(goodConstraint.passed, true);

  // Pattern fails when picking wrong bottleneck rule
  const badPattern = evaluatePatternStep(analysis, 'heap-topk');
  assert.equal(badPattern.passed, false);
  assert.ok(badPattern.correction?.correction.includes('Sliding Window'));

  const goodPattern = evaluatePatternStep(analysis, 'sliding-or-prefix');
  assert.equal(goodPattern.passed, true);

  const record = buildTechniqueRecord(
    analysis,
    [badConstraint.correction!, badPattern.correction!],
    'Track prefixSum - k counts with a HashMap seeded with {0:1}.',
    true,
    'contiguous subarray with negative numbers'
  );
  assert.equal(record.triggerPhrase, 'contiguous subarray with negative numbers');
  assert.equal(record.unlockSentence, 'Track prefixSum - k counts with a HashMap seeded with {0:1}.');
  assert.equal(record.correctionsLearned.length, 2);
});

test('analyzeProblemForSevenSteps grounds recommendations in the live 6-pass Intelligence Engine', () => {
  const engine = buildAppIntelligenceEngine();
  const res = analyzeProblemForSevenSteps('Medium Trees', engine);
  assert.equal(res.engineMeta.activePasses, 6);
  assert.ok(res.engineRecommendations.length >= 3);
  assert.ok(res.engineRecommendations.every((r) => r.title.length > 0 && r.confidencePct > 0));
});

test('full multi-line problem parser extracts title, example, constraints, negatives, and guided option packs', () => {
  const fullText = `560. Subarray Sum Equals K
Given an array of integers nums and an integer k, return the total number of contiguous subarrays whose sum equals to k.

Example 1:
Input: nums = [1, 1, 1], k = 2
Output: 2
Explanation: Subarrays [1,1] at (0,1) and (1,2).

Constraints:
1 <= nums.length <= 2 * 10^4
-1000 <= nums[i] <= 1000`;

  const res = analyzeProblemForSevenSteps(fullText);
  assert.equal(res.parsedDetails.extractedTitle, 'Subarray Sum Equals K');
  assert.equal(res.problemTitle, 'Subarray Sum Equals K');
  assert.equal(res.parsedDetails.returnTypeId, 'count-or-num');
  assert.equal(res.parsedDetails.hasNegativeBounds, true);
  assert.equal(res.parsedDetails.examples.length, 1);
  assert.equal(res.parsedDetails.examples[0].input, 'nums = [1, 1, 1], k = 2');
  assert.equal(res.parsedDetails.examples[0].output, '2');
  assert.equal(res.expectedTierId, 'n1e5');
  assert.equal(res.expectedPatternId, 'sliding-or-prefix');
  assert.ok(res.tinyExample.input.includes('nums = [1, 1, 1], k = 2'));

  // Verify every correlated step question has exactly 1 recommended option and distractors with feedback
  const questions = [
    res.guidedPrompts.step1ReturnTypeQuestion,
    res.guidedPrompts.step1ClueQuestion,
    res.guidedPrompts.step2EliminationQuestion,
    res.guidedPrompts.step3MemoryQuestion,
    res.guidedPrompts.step4BruteForceQuestion,
    res.guidedPrompts.step4BudQuestion,
    res.guidedPrompts.step6BreakerQuestion,
  ];
  for (const q of questions) {
    assert.ok(q.options.length >= 3, `${q.id} should offer >= 3 options`);
    assert.equal(
      q.options.filter((o) => o.isRecommended).length,
      1,
      `${q.id} should have exactly 1 recommended option`
    );
    assert.ok(q.options.every((o) => o.feedback.length > 10), `${q.id} options should have feedback`);
  }
  assert.ok(res.guidedPrompts.codeBlueprint.steps.length >= 4);
  assert.ok(res.guidedPrompts.step7TwistQuizzes.length >= 2);
  assert.ok(res.guidedPrompts.triggerSuggestions.length >= 1);

  // Verify Course Schedule preset parses cleanly as graph-traversal + boolean
  const cs = STARTER_PROBLEMS.find((p) => p.id === 'course-schedule');
  assert.ok(cs);
  const csRes = analyzeProblemForSevenSteps(cs!.prompt);
  assert.equal(csRes.problemTitle, 'Course Schedule');
  assert.equal(csRes.parsedDetails.returnTypeId, 'boolean');
  assert.equal(csRes.expectedPatternId, 'graph-traversal');
  assert.equal(csRes.expectedTierId, 'n1000');

  // Verify Combination Sum preset detects N <= 18 backtracking
  const combo = STARTER_PROBLEMS.find((p) => p.id === 'all-subsets-backtrack');
  assert.ok(combo);
  const comboRes = analyzeProblemForSevenSteps(combo!.prompt);
  assert.equal(comboRes.expectedTierId, 'n20');
  assert.equal(comboRes.expectedPatternId, 'backtracking-recursion');
  assert.equal(comboRes.parsedDetails.returnTypeId, 'all-lists');
});
