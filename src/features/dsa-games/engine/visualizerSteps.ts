import type { DsaGameChallenge, VizStep } from '../types';

/**
 * Generates deterministic, step-by-step visualization frames for both the
 * 2D Blueprint and 3D Isometric algorithm visualizers.
 */
export function buildVisualizerSteps(challenge: DsaGameChallenge): VizStep[] {
  if (challenge.topic) return [challenge.testCases[0],challenge.testCases[0],challenge.testCases[1]].map((tc,i)=>({
    title: ['Input', 'Decision rule', 'Second example'][i],
    explanation:i===1?challenge.complexityTips.time:challenge.summary,
    values:tc.args[0] as number[],
    stateChips:[{label:'Return',value:String(tc.expected)},{label:'Topic',value:challenge.pattern}]
  }));
  switch (challenge.id) {
    case 'two-sum':
      return [
        {
          title: 'Setup HashMap',
          explanation: 'We scan nums = [2, 7, 11, 15] looking for target = 9. Remember each seen number → index in a Map.',
          values: [2, 7, 11, 15],
          pointers: [{ index: 0, label: 'i=0', color: 'sky' }],
          activeIndices: [0],
          stateChips: [
            { label: 'Target', value: '9' },
            { label: 'Map', value: '{}' },
          ],
        },
        {
          title: 'Check index 0 (value 2)',
          explanation: 'Need complement 9 - 2 = 7. Not in map yet, so store { 2 → 0 } and advance i.',
          values: [2, 7, 11, 15],
          pointers: [{ index: 0, label: 'i=0', color: 'sky' }],
          activeIndices: [0],
          stateChips: [
            { label: 'Need', value: '7' },
            { label: 'Map', value: '{ 2: 0 }' },
          ],
        },
        {
          title: 'Check index 1 (value 7)',
          explanation: 'Need complement 9 - 7 = 2. HIT! Map has 2 at index 0.',
          values: [2, 7, 11, 15],
          pointers: [
            { index: 0, label: 'seen', color: 'emerald' },
            { index: 1, label: 'i=1', color: 'amber' },
          ],
          activeIndices: [1],
          compareIndices: [0],
          stateChips: [
            { label: 'Need', value: '2 (HIT!)' },
            { label: 'Map', value: '{ 2: 0 }' },
          ],
        },
        {
          title: 'Return [0, 1]',
          explanation: 'Solved in one O(N) pass with O(N) hash space instead of O(N²) nested pairs.',
          values: [2, 7, 11, 15],
          doneIndices: [0, 1],
          stateChips: [
            { label: 'Answer', value: '[0, 1]' },
            { label: 'Time / Space', value: 'O(N) / O(N)' },
          ],
        },
      ];

    case 'valid-anagram':
      return [
        {
          title: 'Count First Word',
          explanation: 'Compare s = "anagram" vs t = "nagaram". Tally each character in a frequency map.',
          values: ['a', 'n', 'a', 'g', 'r', 'a', 'm'],
          activeIndices: [0, 2, 5],
          stateChips: [
            { label: 'a', value: '3' },
            { label: 'n/g/r/m', value: '1 each' },
          ],
        },
        {
          title: 'Decrement Second Word',
          explanation: 'Scan t = "nagaram". Every character lowers its bucket count. Zero negatives means no mismatch.',
          values: ['n', 'a', 'g', 'a', 'r', 'a', 'm'],
          windowRange: [0, 3],
          activeIndices: [0, 1, 2, 3],
          stateChips: [
            { label: 'Remaining', value: 'a:1, r:1, m:1' },
            { label: 'Status', value: 'Balanced' },
          ],
        },
        {
          title: 'All Counts Hit Zero',
          explanation: 'Every bucket equals 0 → return true in O(N) time without sorting.',
          values: ['a:0', 'n:0', 'g:0', 'r:0', 'm:0'],
          doneIndices: [0, 1, 2, 3, 4],
          stateChips: [
            { label: 'Answer', value: 'true' },
            { label: 'Time / Space', value: 'O(N) / O(1)*' },
          ],
        },
      ];

    case 'valid-parentheses':
      return [
        {
          title: 'Push Opening Bracket',
          explanation: 'Scan s = "{[]}". Push "{" onto the LIFO stack.',
          values: ['{', '[', ']', '}'],
          pointers: [{ index: 0, label: 'cur', color: 'sky' }],
          activeIndices: [0],
          stateChips: [{ label: 'Stack', value: '["{"]' }],
        },
        {
          title: 'Push Nested Bracket',
          explanation: 'Next is "[" — push onto stack so it closes first.',
          values: ['{', '[', ']', '}'],
          pointers: [{ index: 1, label: 'cur', color: 'sky' }],
          activeIndices: [1],
          stateChips: [{ label: 'Stack', value: '["{", "["]' }],
        },
        {
          title: 'Match & Pop "]"',
          explanation: 'Top of stack is "[", which matches "]". Pop it cleanly!',
          values: ['{', '[', ']', '}'],
          pointers: [
            { index: 1, label: 'pop', color: 'emerald' },
            { index: 2, label: 'cur', color: 'amber' },
          ],
          compareIndices: [1, 2],
          stateChips: [{ label: 'Stack', value: '["{"]' }],
        },
        {
          title: 'Match "}" → Empty Stack',
          explanation: 'Final "}" pops "{". Stack is empty → valid nested structure!',
          values: ['{', '[', ']', '}'],
          doneIndices: [0, 1, 2, 3],
          stateChips: [
            { label: 'Stack', value: '[] (empty)' },
            { label: 'Answer', value: 'true' },
          ],
        },
      ];

    case 'binary-search':
      return [
        {
          title: 'Full Sorted Range',
          explanation: 'Search target = 9 in [-1, 0, 3, 5, 9, 12]. Set lo = 0, hi = 5.',
          values: [-1, 0, 3, 5, 9, 12],
          pointers: [
            { index: 0, label: 'lo', color: 'sky' },
            { index: 2, label: 'mid', color: 'amber' },
            { index: 5, label: 'hi', color: 'rose' },
          ],
          windowRange: [0, 5],
          activeIndices: [2],
          stateChips: [
            { label: 'nums[mid]', value: '3 < 9' },
            { label: 'Action', value: 'Move lo → mid + 1' },
          ],
        },
        {
          title: 'Discard Left Half',
          explanation: 'Search space halved! Now lo = 3, hi = 5, mid = 4.',
          values: [-1, 0, 3, 5, 9, 12],
          pointers: [
            { index: 3, label: 'lo', color: 'sky' },
            { index: 4, label: 'mid', color: 'emerald' },
            { index: 5, label: 'hi', color: 'rose' },
          ],
          windowRange: [3, 5],
          activeIndices: [4],
          stateChips: [
            { label: 'nums[mid]', value: '9 === 9' },
            { label: 'Action', value: 'FOUND!' },
          ],
        },
        {
          title: 'Return Index 4',
          explanation: 'Found target 9 in just 2 comparisons (O(log N)) instead of scanning all 6 elements.',
          values: [-1, 0, 3, 5, 9, 12],
          doneIndices: [4],
          stateChips: [
            { label: 'Index', value: '4' },
            { label: 'Time / Space', value: 'O(log N) / O(1)' },
          ],
        },
      ];

    case 'container-water':
      return [
        {
          title: 'Widest Two Walls',
          explanation: 'Start L = 0 (h=1) and R = 8 (h=7). Area = min(1,7) × 8 = 8. Move shorter wall inward!',
          values: [1, 8, 6, 2, 5, 4, 8, 3, 7],
          pointers: [
            { index: 0, label: 'L', color: 'sky' },
            { index: 8, label: 'R', color: 'rose' },
          ],
          compareIndices: [0, 8],
          stateChips: [
            { label: 'Area', value: '8' },
            { label: 'Best', value: '8' },
          ],
        },
        {
          title: 'Advance Shorter Wall → L=1',
          explanation: 'L = 1 (h=8), R = 8 (h=7). Area = min(8,7) × 7 = 49! New maximum!',
          values: [1, 8, 6, 2, 5, 4, 8, 3, 7],
          pointers: [
            { index: 1, label: 'L', color: 'emerald' },
            { index: 8, label: 'R', color: 'emerald' },
          ],
          windowRange: [1, 8],
          activeIndices: [1, 8],
          stateChips: [
            { label: 'Area', value: '49' },
            { label: 'Best', value: '49 (MAX!)' },
          ],
        },
        {
          title: 'Move R=7 → Area 18',
          explanation: 'Shorter wall was R=8 (h=7), so step R left to 7 (h=3). Area = 3 × 6 = 18.',
          values: [1, 8, 6, 2, 5, 4, 8, 3, 7],
          pointers: [
            { index: 1, label: 'L', color: 'sky' },
            { index: 7, label: 'R', color: 'amber' },
          ],
          compareIndices: [1, 7],
          stateChips: [
            { label: 'Area', value: '18' },
            { label: 'Best', value: '49' },
          ],
        },
        {
          title: 'Best Container = 49',
          explanation: 'Greedy inward squeeze guarantees we never miss a taller pair in O(N) time.',
          values: [1, 8, 6, 2, 5, 4, 8, 3, 7],
          doneIndices: [1, 8],
          windowRange: [1, 8],
          stateChips: [
            { label: 'Max Water', value: '49' },
            { label: 'Time / Space', value: 'O(N) / O(1)' },
          ],
        },
      ];

    case 'longest-unique-substring':
      return [
        {
          title: 'Expand Window',
          explanation: 'Scan s = "abcabcbb". Grow right pointer across unique chars "a", "b", "c".',
          values: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'],
          windowRange: [0, 2],
          pointers: [
            { index: 0, label: 'L', color: 'sky' },
            { index: 2, label: 'R', color: 'emerald' },
          ],
          activeIndices: [0, 1, 2],
          stateChips: [
            { label: 'Window', value: '"abc"' },
            { label: 'Best Len', value: '3' },
          ],
        },
        {
          title: 'Duplicate "a" Detected!',
          explanation: 'At R=3, "a" was last seen at index 0. Jump L directly to max(L, 0 + 1) = 1.',
          values: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'],
          windowRange: [1, 3],
          pointers: [
            { index: 1, label: 'L', color: 'amber' },
            { index: 3, label: 'R', color: 'rose' },
          ],
          compareIndices: [0, 3],
          stateChips: [
            { label: 'Window', value: '"bca"' },
            { label: 'Best Len', value: '3' },
          ],
        },
        {
          title: 'Slide to Finish',
          explanation: 'Every character is added & jumped past at most once → O(N) time total!',
          values: ['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'],
          doneIndices: [0, 1, 2],
          stateChips: [
            { label: 'Max Length', value: '3' },
            { label: 'Time / Space', value: 'O(N) / O(min(N,Σ))' },
          ],
        },
      ];

    case 'max-subarray':
      return [
        {
          title: 'Start Kadane Running Sum',
          explanation: 'Array: [-2, 1, -3, 4, -1, 2, 1, -5, 4]. Drop negative prefixes whenever starting fresh beats extending.',
          values: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
          pointers: [{ index: 0, label: 'i', color: 'sky' }],
          activeIndices: [0],
          stateChips: [
            { label: 'curSum', value: '-2' },
            { label: 'best', value: '-2' },
          ],
        },
        {
          title: 'Fresh Start at index 3 (4)',
          explanation: 'Previous sum (-2) drags 4 down, so Kadane resets window to start at 4!',
          values: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
          windowRange: [3, 3],
          pointers: [{ index: 3, label: 'reset', color: 'amber' }],
          activeIndices: [3],
          stateChips: [
            { label: 'curSum', value: '4' },
            { label: 'best', value: '4' },
          ],
        },
        {
          title: 'Extend Through [4, -1, 2, 1]',
          explanation: 'Even with -1, prefix stays positive (+3), so extending reaches peak sum 6!',
          values: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
          windowRange: [3, 6],
          doneIndices: [3, 4, 5, 6],
          stateChips: [
            { label: 'Subarray', value: '[4,-1,2,1]' },
            { label: 'Max Sum', value: '6' },
          ],
        },
      ];

    case 'merge-intervals':
      return [
        {
          title: 'Sort by Start Time',
          explanation: 'Intervals sorted: [1,3], [2,6], [8,10], [15,18].',
          values: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
          pointers: [{ index: 0, label: 'cur', color: 'sky' }],
          activeIndices: [0],
          stateChips: [{ label: 'Merged', value: '[[1,3]]' }],
        },
        {
          title: 'Overlap [1,3] & [2,6]',
          explanation: '2 <= 3 → overlap! Expand end to max(3, 6) = 6.',
          values: ['[1,3]', '[2,6]', '[8,10]', '[15,18]'],
          compareIndices: [0, 1],
          activeIndices: [1],
          stateChips: [{ label: 'Merged', value: '[[1,6]]' }],
        },
        {
          title: 'Disjoint [8,10] & [15,18]',
          explanation: '8 > 6 and 15 > 10 → push both intervals untouched.',
          values: ['[1,6]', '[8,10]', '[15,18]'],
          doneIndices: [0, 1, 2],
          stateChips: [
            { label: 'Result', value: '3 intervals' },
            { label: 'Time / Space', value: 'O(N log N) / O(N)' },
          ],
        },
      ];

    case 'climbing-stairs':
      return [
        {
          title: 'Base Cases',
          explanation: 'Ways to reach step 0 = 1, step 1 = 1.',
          values: [1, 1, '?', '?', '?', '?'],
          doneIndices: [0, 1],
          stateChips: [
            { label: 'prev2', value: '1' },
            { label: 'prev1', value: '1' },
          ],
        },
        {
          title: 'Step 2 = prev1 + prev2',
          explanation: 'dp[2] = 1 + 1 = 2 ways ([1+1] or [2]).',
          values: [1, 1, 2, '?', '?', '?'],
          compareIndices: [0, 1],
          activeIndices: [2],
          stateChips: [{ label: 'dp[2]', value: '2' }],
        },
        {
          title: 'Slide Rolling Variables to Step 5',
          explanation: 'Keep only two variables instead of a full DP array → O(N) time, O(1) space!',
          values: [1, 1, 2, 3, 5, 8],
          doneIndices: [0, 1, 2, 3, 4, 5],
          stateChips: [
            { label: 'dp[5]', value: '8 ways' },
            { label: 'Space', value: 'O(1)' },
          ],
        },
      ];

    case 'number-of-islands': {
      const cells = [
        ['1', '1', '0', '0'],
        ['1', '0', '0', '1'],
        ['0', '0', '1', '1'],
      ];
      return [
        {
          title: 'Scan Land Cell (0,0)',
          explanation: 'Find unvisited "1" at (0,0). Increment island count = 1 and launch DFS flood fill.',
          values: ['Islands: 1'],
          stateChips: [
            { label: 'Count', value: '1' },
            { label: 'Queue/DFS', value: '(0,0)' },
          ],
          grid: {
            rows: 3,
            cols: 4,
            cells,
            visited: [
              [true, false, false, false],
              [false, false, false, false],
              [false, false, false, false],
            ],
            current: [0, 0],
          },
        },
        {
          title: 'Flood-Fill Island #1',
          explanation: 'Recursively visit 4-directionally adjacent land cells (0,1) and (1,0) so we never recount them.',
          values: ['Islands: 1'],
          stateChips: [
            { label: 'Count', value: '1' },
            { label: 'Marked', value: '3 cells' },
          ],
          grid: {
            rows: 3,
            cols: 4,
            cells,
            visited: [
              [true, true, false, false],
              [true, false, false, false],
              [false, false, false, false],
            ],
            current: [1, 0],
          },
        },
        {
          title: 'Discover Island #2',
          explanation: 'Next unvisited "1" at (1,3) triggers DFS flood fill covering (1,3), (2,3), and (2,2). Total = 2 islands!',
          values: ['Islands: 2'],
          stateChips: [
            { label: 'Count', value: '2' },
            { label: 'Time / Space', value: 'O(R×C)' },
          ],
          grid: {
            rows: 3,
            cols: 4,
            cells,
            visited: [
              [true, true, false, false],
              [true, false, false, true],
              [false, false, true, true],
            ],
            current: [2, 2],
          },
        },
      ];
    }

    default: {
      // Smart fallback for web-imported challenges
      const sampleInput = challenge.examples?.[0]?.input ?? '[1, 2, 3, 4]';
      const sampleOutput = challenge.examples?.[0]?.output ?? 'OK';
      const tokens = sampleInput
        .replace(/[^\w.,[\]-]/g, ' ')
        .split(/[\s,]+/)
        .filter((t) => t.length > 0 && t.length <= 10)
        .slice(0, 8);
      const displayVals = tokens.length >= 2 ? tokens : ['Start', 'Scan', 'State', 'Answer'];
      return [
        {
          title: `1. Input Overview (${challenge.pattern})`,
          explanation: challenge.desiAnalogy.hook,
          values: displayVals,
          activeIndices: [0],
          stateChips: [
            { label: 'Target Time', value: challenge.targetTime },
            { label: 'Target Space', value: challenge.targetSpace },
          ],
        },
        {
          title: '2. Apply Core Invariant',
          explanation: challenge.desiAnalogy.intuition,
          values: displayVals,
          windowRange: [0, Math.min(displayVals.length - 1, Math.max(1, Math.floor(displayVals.length / 2)))],
          pointers: [
            { index: 0, label: 'L', color: 'sky' },
            { index: displayVals.length - 1, label: 'R', color: 'amber' },
          ],
          stateChips: [{ label: 'Brute Force', value: `${challenge.bruteTime} → ${challenge.targetTime}` }],
        },
        {
          title: '3. Optimal Result',
          explanation: challenge.complexityTips.time,
          values: displayVals,
          doneIndices: displayVals.map((_, idx) => idx),
          stateChips: [
            { label: 'Expected', value: sampleOutput },
            { label: 'Pattern', value: challenge.pattern },
          ],
        },
      ];
    }
  }
}
