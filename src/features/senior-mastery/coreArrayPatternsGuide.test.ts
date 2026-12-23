import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  BOYER_MOORE_DRY_RUN_INPUT,
  BOYER_MOORE_DRY_RUN_STEPS,
  BOYER_MOORE_PATTERNS,
  CORE_ARRAY_CLUE_TABLE,
  CORE_ARRAY_PATTERNS,
  CORE_ARRAY_PRACTICE_PROBLEMS,
} from '../../data/coreArrayPatternsGuide';
import { GUIDE_TOPICS } from '../../data/seniorMasteryGuide';

test('core array patterns guide has complete data and valid topicId links', () => {
  const validTopicIds = new Set(GUIDE_TOPICS.map((t) => t.id));
  assert.equal(CORE_ARRAY_CLUE_TABLE.length, 11);
  assert.equal(BOYER_MOORE_PATTERNS.length, 3);
  assert.equal(CORE_ARRAY_PATTERNS.length, 10);
  assert.equal(CORE_ARRAY_PRACTICE_PROBLEMS.length, 12);
  assert.equal(BOYER_MOORE_DRY_RUN_STEPS.length, BOYER_MOORE_DRY_RUN_INPUT.length);

  for (const row of CORE_ARRAY_CLUE_TABLE) {
    assert.ok(validTopicIds.has(row.topicId), `Invalid clue topicId: ${row.topicId}`);
  }
  const patternIds = new Set([
    ...BOYER_MOORE_PATTERNS.map((p) => p.id),
    ...CORE_ARRAY_PATTERNS.map((p) => p.id),
  ]);
  for (const p of [...BOYER_MOORE_PATTERNS, ...CORE_ARRAY_PATTERNS]) {
    assert.ok(validTopicIds.has(p.topicId), `Invalid pattern topicId: ${p.topicId}`);
  }
  for (const prob of CORE_ARRAY_PRACTICE_PROBLEMS) {
    assert.ok(patternIds.has(prob.patternId), `Invalid practice patternId: ${prob.patternId}`);
    assert.ok(validTopicIds.has(prob.topicId), `Invalid practice topicId: ${prob.topicId}`);
  }
});

test('Boyer-Moore dry-run table matches exact majority voting trace', () => {
  let cand = 0;
  let count = 0;
  BOYER_MOORE_DRY_RUN_INPUT.forEach((x, idx) => {
    if (count === 0) cand = x;
    count += x === cand ? 1 : -1;
    assert.deepEqual(BOYER_MOORE_DRY_RUN_STEPS[idx], { x, candidate: cand, count });
  });
  assert.equal(cand, 2);
});

test('all 13 Java snippets compile and pass edge-case assertions', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'core-array-patterns-'));
  try {
    const methods = [
      ...BOYER_MOORE_PATTERNS.map((p) => p.code),
      ...CORE_ARRAY_PATTERNS.map((p) => p.code),
    ].join('\n\n');

    const javaSrc = `import java.util.*;

public class CoreArrayPatternsTest {
${methods}

    private static void eq(int actual, int expected, String msg) {
        if (actual != expected) throw new AssertionError(msg + ": got " + actual + ", expected " + expected);
    }

    public static void main(String[] args) {
        // 1. majority
        eq(majority(new int[]{2, 2, 1, 1, 1, 2, 2}), 2, "majority basic");
        eq(majority(new int[]{1, 2, 3}), -1, "majority none");
        eq(majority(new int[]{}), -1, "majority empty");

        // 2. majority3
        if (!majority3(new int[]{3, 2, 3}).equals(List.of(3))) throw new AssertionError("majority3 [3,2,3]");
        if (!majority3(new int[]{1, 2}).equals(List.of(1, 2))) throw new AssertionError("majority3 [1,2]");
        if (!majority3(new int[]{0, 0, 0}).equals(List.of(0))) throw new AssertionError("majority3 zeros");
        if (!majority3(new int[]{1, 2, 3}).isEmpty()) throw new AssertionError("majority3 none");

        // 3. Boyer-Moore string search
        eq(search("abacaabadcabacabaabb", "abacab"), 10, "bm search hit");
        eq(search("hello", "world"), -1, "bm search miss");
        eq(search("abc", ""), 0, "bm search empty pat");

        // 4. pair
        if (!Arrays.equals(pair(new int[]{2, 7, 11, 15}, 9), new int[]{0, 1})) throw new AssertionError("pair hit");
        if (!Arrays.equals(pair(new int[]{Integer.MAX_VALUE - 1, Integer.MAX_VALUE}, (int) 0), new int[0])) throw new AssertionError("pair overflow-safe");

        // 5. maxSumK
        eq(maxSumK(new int[]{1, 12, -5, -6, 50, 3}, 4), 51, "maxSumK");

        // 6. minLen
        eq(minLen(new int[]{2, 3, 1, 2, 4, 3}, 7), 2, "minLen hit");
        eq(minLen(new int[]{1, 1, 1}, 10), 0, "minLen none");

        // 7. subarraySum
        eq(subarraySum(new int[]{1, 1, 1}, 2), 2, "subarraySum pos");
        eq(subarraySum(new int[]{1, -1, 0}, 0), 3, "subarraySum neg/zero");

        // 8. kadane
        eq(kadane(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}), 6, "kadane mixed");
        eq(kadane(new int[]{-5, -2, -9}), -2, "kadane all-neg");

        // 9. lowerBound
        eq(lowerBound(new int[]{1, 2, 2, 4}, 2), 1, "lowerBound dup");
        eq(lowerBound(new int[]{1, 2, 4}, 5), 3, "lowerBound end");

        // 10. sortColors
        int[] colors = {2, 0, 2, 1, 1, 0};
        sortColors(colors);
        if (!Arrays.equals(colors, new int[]{0, 0, 1, 1, 2, 2})) throw new AssertionError("sortColors");

        // 11. firstMissing
        eq(firstMissing(new int[]{3, 4, -1, 1}), 2, "firstMissing gap");
        eq(firstMissing(new int[]{1, 1}), 2, "firstMissing dup");
        eq(firstMissing(new int[]{1, 2, 3}), 4, "firstMissing next");

        // 12. nextGreater
        if (!Arrays.equals(nextGreater(new int[]{2, 1, 2, 4, 3}), new int[]{4, 2, 4, -1, -1})) throw new AssertionError("nextGreater");

        // 13. merge
        int[][] raw = {{1, 3}, {2, 6}, {8, 10}, {15, 18}};
        int[][] merged = merge(raw);
        if (merged.length != 3 || !Arrays.equals(merged[0], new int[]{1, 6})) throw new AssertionError("merge");
        if (raw[0][1] != 3) throw new AssertionError("merge mutated input inner array");
    }
}
`;
    const file = path.join(tmpDir, 'CoreArrayPatternsTest.java');
    fs.writeFileSync(file, javaSrc, 'utf8');
    execFileSync('javac', ['-d', tmpDir, file], { stdio: 'pipe' });
    execFileSync('java', ['-cp', tmpDir, 'CoreArrayPatternsTest'], { stdio: 'pipe' });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
