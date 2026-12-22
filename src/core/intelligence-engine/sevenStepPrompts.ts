import type {
  BottleneckPatternId,
  ConstraintTierId,
  DetectedClue,
  ProblemDifficulty,
} from './sevenStepCoach';

export interface ParsedProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface ParsedProblemDetails {
  extractedTitle: string | null;
  statementSummary: string;
  expectedReturnType: string;
  returnTypeId: ReturnTypeOptionId;
  rawConstraints: string[];
  hasNegativeBounds: boolean;
  hasZeroOrEmptyBound: boolean;
  hasDuplicatesHint: boolean;
  hasSortedHint: boolean;
  examples: ParsedProblemExample[];
  detectedKeywords: string[];
  isFullProblemStatement: boolean;
}

export type ReturnTypeOptionId =
  | 'count-or-num'
  | 'min-max-opt'
  | 'indices-or-array'
  | 'boolean'
  | 'all-lists'
  | 'string-val';

export interface LogicOptionChoice {
  id: string;
  label: string;
  hint: string;
  isRecommended: boolean;
  feedback: string;
}

export interface GuidedStepQuestion {
  id: string;
  stepNumber: number;
  prompt: string;
  whyThisMatters: string;
  options: LogicOptionChoice[];
}

export interface CodeBlueprintOutline {
  languageLabel: string;
  steps: string[];
  invariantNote: string;
  complexitySummary: string;
}

export interface GuidedLogicPack {
  step1ReturnTypeQuestion: GuidedStepQuestion;
  step1ClueQuestion: GuidedStepQuestion;
  step2EliminationQuestion: GuidedStepQuestion;
  step3MemoryQuestion: GuidedStepQuestion;
  step4BruteForceQuestion: GuidedStepQuestion;
  step4BudQuestion: GuidedStepQuestion;
  step6BreakerQuestion: GuidedStepQuestion;
  step7TwistQuizzes: Array<{
    question: string;
    options: LogicOptionChoice[];
  }>;
  triggerSuggestions: string[];
  unlockSuggestions: string[];
  codeBlueprint: CodeBlueprintOutline;
}

const RETURN_TYPE_LABELS: Record<ReturnTypeOptionId, string> = {
  'count-or-num': 'Integer count / total ways',
  'min-max-opt': 'Minimum / maximum optimal value',
  'indices-or-array': 'Array / list of indices or values',
  boolean: 'Boolean (true / false feasibility)',
  'all-lists': 'All valid subsets / combinations / paths',
  'string-val': 'String / substring result',
};

/**
 * Parses a full multi-line coding problem statement (LeetCode / Codeforces / interview style),
 * extracting title, return type, constraints, negative/empty bounds, and Example 1 input/output.
 */
export function parseCompleteProblemText(rawInput: string): ParsedProblemDetails {
  const cleaned = rawInput.replace(/\r\n/g, '\n').trim();
  const lines = cleaned.split('\n').map((l) => l.trim()).filter(Boolean);

  // 1. Detect optional heading title (short first line like "560. Subarray Sum Equals K" or "Course Schedule")
  let extractedTitle: string | null = null;
  if (lines.length >= 2) {
    const first = lines[0];
    const looksLikeTitle =
      first.length >= 3 &&
      first.length <= 72 &&
      !/^example\b|^constraints?\b|^input\b|^output\b|^given\b/i.test(first) &&
      !first.endsWith('.');
    if (looksLikeTitle) {
      extractedTitle = first.replace(/^\d+[\.\)\s-]+/, '').trim() || first;
    }
  }

  // 2. Extract Example blocks (Input: ..., Output: ..., Explanation: ...)
  const examples: ParsedProblemExample[] = [];
  const inputMatches = Array.from(cleaned.matchAll(/Input\s*:\s*([^\n]+)/gi));
  const outputMatches = Array.from(cleaned.matchAll(/Output\s*:\s*([^\n]+)/gi));
  const explanationMatches = Array.from(cleaned.matchAll(/Explanation\s*:\s*([^\n]+)/gi));
  const exCount = Math.min(inputMatches.length, outputMatches.length, 3);
  for (let i = 0; i < exCount; i++) {
    examples.push({
      input: inputMatches[i][1].trim(),
      output: outputMatches[i][1].trim(),
      explanation: explanationMatches[i]?.[1]?.trim(),
    });
  }

  // 3. Extract Constraints section lines
  const rawConstraints: string[] = [];
  const constraintIdx = lines.findIndex((l) => /^constraints?\s*:?/i.test(l));
  if (constraintIdx !== -1) {
    for (let i = constraintIdx + 1; i < lines.length; i++) {
      const line = lines[i].replace(/^(?:[-•*]\s+)/, '').trim();
      if (!line) continue;
      if (/^(follow[\s-]?up|note|hint|example)\b/i.test(line)) break;
      rawConstraints.push(line);
    }
  } else {
    // Also grab inline constraint expressions mentioning <=, >=, <, >
    for (const line of lines) {
      if (/(?:<=|≤|>=|≥|\b10\^\d|\b1e\d)/.test(line) && line.length <= 120 && !/^input\b|^output\b/i.test(line)) {
        rawConstraints.push(line.replace(/^(?:[-•*]\s+)/, '').trim());
      }
    }
  }

  const constraintBlob = rawConstraints.join(' ');
  const fullLower = cleaned.toLowerCase();

  // Detect negative value bounds (e.g., "-10^4 <= nums[i]", "-1000 <= x", "can be negative")
  const hasNegativeBounds =
    /-\s*\d+\s*(?:\^\d+)?\s*(?:<=|≤|<)/.test(cleaned) ||
    /\bnegatives?\b|\b<\s*0\b|\bsigned integer/i.test(fullLower);

  const hasZeroOrEmptyBound =
    /\b0\s*(?:<=|≤)\s*(?:[a-z_]+\.)?length\b|\bempty\b|\bn\s*(?:>=|≥|=)\s*0\b/i.test(cleaned);

  const hasDuplicatesHint =
    /\bduplicates?\b|\brepeat(?:ing|ed)?\b|\bnon-distinct\b|\bnot necessarily unique\b|\bfrequen(?:cy|t)\b/i.test(
      fullLower
    );

  const hasSortedHint =
    /\bsorted\b|\bnon-decreasing\b|\bascending\b|\bincreasing order\b|\bmonotonic\b/i.test(fullLower);

  // 4. Detect Return Type
  let returnTypeId: ReturnTypeOptionId = 'min-max-opt';
  if (/\ball possible\b|\ball valid\b|\ball combinations?\b|\ball subsets?\b|\ball permutations?\b|\bgenerate all\b/i.test(fullLower)) {
    returnTypeId = 'all-lists';
  } else if (/\breturn\s+(?:true|false|whether|if it is possible)\b|\bcan you\b|\bdetermine if\b|\bexists?\b|\bis possible\b/i.test(fullLower)) {
    returnTypeId = 'boolean';
  } else if (/\b(total number of|count of|how many|number of ways|return the count)\b/i.test(fullLower)) {
    returnTypeId = 'count-or-num';
  } else if (/\breturn\s+(?:the\s+)?(?:longest|shortest|minimum|maximum|largest|smallest)\s+substring\b/i.test(fullLower) && !/\blength of\b/i.test(fullLower)) {
    returnTypeId = 'string-val';
  } else if (/\breturn\s+(?:the\s+)?(?:indices|array|list|order|top\s*k|elements|pair|triplets|nodes)\b/i.test(fullLower)) {
    returnTypeId = 'indices-or-array';
  } else if (/\b(?:length|minimum|maximum|max|min|sum|profit|cost|distance|steps|diameter)\b/i.test(fullLower)) {
    returnTypeId = 'min-max-opt';
  }

  // 5. Compact statement summary (excluding Examples / Constraints)
  const descLines = lines.filter((l, idx) => {
    if (extractedTitle && idx === 0) return false;
    if (/^(example\s*\d*|input\s*:|output\s*:|explanation\s*:|constraints?\s*:|follow[\s-]?up)/i.test(l)) {
      return false;
    }
    if (constraintIdx !== -1 && idx > constraintIdx) return false;
    return true;
  });
  const statementSummary = (descLines.join(' ').trim() || cleaned).slice(0, 260);

  // 6. High-signal keywords extracted directly from the text
  const keywordCandidates = [
    'subarray',
    'substring',
    'contiguous',
    'subsequence',
    'sorted',
    'negative',
    'duplicate',
    'target',
    'shortest',
    'longest',
    'minimum',
    'maximum',
    'top k',
    'kth',
    'median',
    'tree',
    'graph',
    'grid',
    'island',
    'prerequisite',
    'dependency',
    'cycle',
    'palindrome',
    'subset',
    'permutation',
    'combination',
    'ways',
    'profit',
    'knapsack',
    'binary search',
  ];
  const detectedKeywords = keywordCandidates.filter((kw) => fullLower.includes(kw));

  const isFullProblemStatement =
    cleaned.length >= 90 || examples.length > 0 || rawConstraints.length > 0 || constraintBlob.length > 0;

  return {
    extractedTitle,
    statementSummary,
    expectedReturnType: RETURN_TYPE_LABELS[returnTypeId],
    returnTypeId,
    rawConstraints: rawConstraints.slice(0, 6),
    hasNegativeBounds,
    hasZeroOrEmptyBound,
    hasDuplicatesHint,
    hasSortedHint,
    examples,
    detectedKeywords,
    isFullProblemStatement,
  };
}

function buildReturnTypeQuestion(parsed: ParsedProblemDetails): GuidedStepQuestion {
  const pool: Array<{ id: ReturnTypeOptionId; label: string; hint: string }> = [
    { id: 'count-or-num', label: 'Integer count / total ways', hint: 'Often uses frequency map, prefix sum, or counting DP.' },
    { id: 'min-max-opt', label: 'Min / Max optimal value', hint: 'Often uses Sliding Window, Greedy, Binary Search on Answer, or DP.' },
    { id: 'indices-or-array', label: 'Indices / list / ordering', hint: 'Preserve original indices (avoid sorting blindly!) or use Kahn/Heap.' },
    { id: 'boolean', label: 'Boolean (true / false)', hint: 'Check early-exit feasibility, cycle detection, or HashSet.' },
    { id: 'all-lists', label: 'All valid combinations / paths', hint: 'Requires enumeration (Backtracking) — watch small N ≤ 20.' },
    { id: 'string-val', label: 'Exact string / substring', hint: 'Track best (start, len) indices instead of slicing strings inside loops.' },
  ];

  // Always include the true answer + 3 crisp distractors
  const correctItem = pool.find((p) => p.id === parsed.returnTypeId) ?? pool[0];
  const distractors = pool.filter((p) => p.id !== correctItem.id).slice(0, 3);
  const chosen = [correctItem, ...distractors].sort((a, b) => a.label.localeCompare(b.label));

  return {
    id: 'step1-return-type',
    stepNumber: 1,
    prompt: 'What exact output shape does this problem ask you to return?',
    whyThisMatters: 'Locking the output type first stops you from returning an index when asked for a length, or sorting away original indices.',
    options: chosen.map((item) => {
      const ok = item.id === correctItem.id;
      return {
        id: item.id,
        label: item.label,
        hint: item.hint,
        isRecommended: ok,
        feedback: ok
          ? `Exact match — returning "${item.label}" keeps your state design sharp. ${item.hint}`
          : `Re-read the final sentence of the prompt: it asks for "${correctItem.label}", not "${item.label}".`,
      };
    }),
  };
}

function buildClueQuestion(
  patternId: BottleneckPatternId,
  clues: DetectedClue[],
  parsed: ParsedProblemDetails
): GuidedStepQuestion {
  const bestLabel =
    clues[0]?.label ??
    (patternId === 'sliding-or-prefix'
      ? 'Contiguous subarray / substring'
      : patternId === 'graph-traversal'
        ? 'Connected nodes / dependencies / shortest path'
        : patternId === 'heap-topk'
          ? 'Dynamic Top-K / smallest or largest'
          : patternId === 'two-pointers'
            ? 'Sorted order / pairs / in-place'
            : patternId === 'dynamic-programming'
              ? 'Overlapping choice subproblems'
              : patternId === 'backtracking-recursion'
                ? 'All possible combinations / subsets'
                : 'Repeated lookup or monotonic range');

  const bestImplication =
    clues[0]?.implication ??
    (parsed.hasNegativeBounds
      ? 'Negative values break monotonic windows and Dijkstra — check Prefix Sum or Bellman-Ford.'
      : 'This phrase points straight to the core invariant you must maintain.');

  const decoyPool = [
    {
      id: 'decoy-sort',
      label: 'Arbitrary global sorting allowed',
      implication: 'Careful: sorting breaks contiguous order, original indices, and graph edges.',
    },
    {
      id: 'decoy-random',
      label: 'Random / unordered sampling',
      implication: 'The prompt is deterministic — look for structural constraints instead.',
    },
    {
      id: 'decoy-string',
      label: 'Pure string formatting / regex',
      implication: 'Focus on the algorithmic invariant rather than text parsing.',
    },
  ];

  const options: LogicOptionChoice[] = [
    {
      id: 'best-clue',
      label: bestLabel,
      hint: 'Signal phrase tied directly to the prompt structure',
      isRecommended: true,
      feedback: `Right clue spotted! ${bestImplication}`,
    },
    ...decoyPool.slice(0, 3).map((d) => ({
      id: d.id,
      label: d.label,
      hint: 'Check if the prompt truly guarantees this',
      isRecommended: false,
      feedback: `Not the primary clue here. ${d.implication} Better clue: "${bestLabel}".`,
    })),
  ].sort((a, b) => a.label.localeCompare(b.label));

  return {
    id: 'step1-clue',
    stepNumber: 1,
    prompt: 'Which hidden phrase in the problem gives away the core structure?',
    whyThisMatters: 'One trigger phrase narrows 28 patterns down to 1–2 candidates in seconds.',
    options,
  };
}

function buildEliminationQuestion(tierId: ConstraintTierId): GuidedStepQuestion {
  const specs: Record<ConstraintTierId, { bestId: string; options: LogicOptionChoice[] }> = {
    n20: {
      bestId: 'n20-ok',
      options: [
        {
          id: 'n20-ok',
          label: 'Greedy without proof (likely wrong for exact subsets)',
          hint: 'Small N ≤ 20 intentionally allows 2^N exploration.',
          isRecommended: true,
          feedback: 'Right! N ≤ 20 is a green light for exact Backtracking / Bitmask DP — greedy shortcuts often miss valid combinations.',
        },
        {
          id: 'n20-wrong-1',
          label: 'Backtracking O(2^N) must be eliminated',
          hint: 'Compute 2^20 first (~10^6 ops).',
          isRecommended: false,
          feedback: 'Wait — 2^20 is only ~1 million operations, which finishes well under 1 second! Backtracking is totally viable here.',
        },
        {
          id: 'n20-wrong-2',
          label: 'O(N) single pass must be eliminated',
          hint: 'Faster is never eliminated for time limits.',
          isRecommended: false,
          feedback: 'O(N) is always fast enough — the question is whether it can even solve the problem correctly.',
        },
      ],
    },
    n1000: {
      bestId: 'n1k-ok',
      options: [
        {
          id: 'n1k-ok',
          label: 'O(N^3) triple nested loops & O(2^N) recursion',
          hint: '1000^3 = 10^9 ops (TLE).',
          isRecommended: true,
          feedback: 'Spot on! 10^3 × 10^3 = 10^6 (passes), whereas 10^3 cubed is 10^9 and times out.',
        },
        {
          id: 'n1k-wrong-1',
          label: 'O(N^2) nested loops / 2D DP',
          hint: 'Compute 1,000 × 1,000.',
          isRecommended: false,
          feedback: 'Actually O(N^2) is ~10^6 ops — right in the sweet spot for N ≤ 10^3.',
        },
        {
          id: 'n1k-wrong-2',
          label: 'O(N log N) sorting',
          hint: '10^3 × 10 ≈ 10^4 ops.',
          isRecommended: false,
          feedback: 'O(N log N) takes under a millisecond for N ≤ 10^3.',
        },
      ],
    },
    n1e5: {
      bestId: 'n1e5-ok',
      options: [
        {
          id: 'n1e5-ok',
          label: 'O(N^2) nested loops (10^10 ops → TLE)',
          hint: 'Compare 10^5 squared against ~10^8 ops/sec budget.',
          isRecommended: true,
          feedback: 'Exact! With N ≤ 10^5, any quadratic nested loop hits 10^10 operations and times out. You need O(N) or O(N log N).',
        },
        {
          id: 'n1e5-wrong-1',
          label: 'O(N log N) sorting or heap',
          hint: '10^5 × 17 ≈ 1.7 × 10^6 ops.',
          isRecommended: false,
          feedback: 'O(N log N) easily passes for N ≤ 10^5 — cross off O(N^2) first.',
        },
        {
          id: 'n1e5-wrong-2',
          label: 'O(N) Hash Map / Sliding Window',
          hint: '10^5 ops finishes in a few milliseconds.',
          isRecommended: false,
          feedback: 'O(N) is your ideal target for N ≤ 10^5! Eliminate O(N^2) nested loops instead.',
        },
      ],
    },
    n1e8: {
      bestId: 'n1e8-ok',
      options: [
        {
          id: 'n1e8-ok',
          label: 'Even a full O(N) linear scan over 10^8+ items',
          hint: 'N ≥ 10^8 pushes past typical 1-second budgets.',
          isRecommended: true,
          feedback: 'Great instinct! When N ≥ 10^8 or 10^9, halve the space with Binary Search (≈30 steps) or compute directly in O(1)/O(√N).',
        },
        {
          id: 'n1e8-wrong-1',
          label: 'O(log N) binary search',
          hint: 'log2(10^9) ≈ 30 steps.',
          isRecommended: false,
          feedback: 'O(log N) is blazingly fast even at 10^18! It is O(N) and above that you must rule out.',
        },
        {
          id: 'n1e8-wrong-2',
          label: 'O(1) math or bit formula',
          hint: 'Constant time never times out.',
          isRecommended: false,
          feedback: 'O(1) is the fastest possible — eliminate O(N) and O(N log N) instead.',
        },
      ],
    },
  };

  return {
    id: 'step2-eliminate',
    stepNumber: 2,
    prompt: 'Quick gut-check: Which complexity MUST you rule out right away?',
    whyThisMatters: 'Eliminating impossible approaches prevents wasting 15 minutes optimizing a dead-end brute force.',
    options: specs[tierId].options,
  };
}

function buildStep3MemoryQuestion(
  patternId: BottleneckPatternId,
  hasNeg: boolean
): GuidedStepQuestion {
  const catalog: Record<BottleneckPatternId, { label: string; hint: string; feedback: string }> = {
    'sliding-or-prefix': hasNeg
      ? {
          label: 'Running prefix sum + how many times each prior sum appeared',
          hint: 'Because negatives mean sums go both up and down.',
          feedback: 'Yes! Remembering Map<prefixSum, count> lets you count every valid subarray ending at i in O(1).',
        }
      : {
          label: 'Current window boundaries [left..right] + active counts',
          hint: 'Shrink left only when the window breaks its rule.',
          feedback: 'Yes! Keeping the live window state avoids re-scanning elements between left and right.',
        },
    'heap-topk': {
      label: 'Only the K best items seen so far (evicting the weakest)',
      hint: 'You never need the bottom N − K items ordered.',
      feedback: 'Exact! A bounded min-heap of size K keeps the threshold winner ready for O(log K) eviction.',
    },
    'graph-traversal': {
      label: 'Which nodes are already visited (or remaining prerequisite count)',
      hint: 'Prevents infinite loops and duplicate work.',
      feedback: 'Exact! Tracking visited/indegree turns a messy web of edges into a clean linear O(V+E) traversal.',
    },
    'two-pointers': {
      label: 'Two moving index positions whose gap encloses every remaining candidate',
      hint: 'Move whichever side strictly closes the gap toward the target.',
      feedback: 'Exact! No extra memory needed when the pointer bounds rule out dead pairs at each step.',
    },
    'dynamic-programming': {
      label: 'The single best answer (or count) computed for earlier smaller indices',
      hint: 'You only look back at prior subproblem totals, never the full history.',
      feedback: 'Exact! Caching dp[i] collapses an exponential decision tree into a clean forward pass.',
    },
    'backtracking-recursion': {
      label: 'The active partial path + next candidate index (and undo on return)',
      hint: 'Choose → Explore → Unchoose.',
      feedback: 'Exact! Remembering your current path in-place keeps memory to O(depth) while exploring all valid branches.',
    },
    'hash-or-bsearch': {
      label: 'Previously seen values (HashMap) OR current [lo, hi] search bounds',
      hint: 'Avoids re-scanning elements or checking the dead half.',
      feedback: 'Exact! Either recall a needed partner in O(1) or cut the remaining search range in half.',
    },
  };

  const correct = catalog[patternId];
  const others = (Object.entries(catalog) as Array<[BottleneckPatternId, typeof correct]>)
    .filter(([k]) => k !== patternId)
    .slice(0, 3);

  const options: LogicOptionChoice[] = [
    {
      id: `mem-${patternId}`,
      label: correct.label,
      hint: correct.hint,
      isRecommended: true,
      feedback: correct.feedback,
    },
    ...others.map(([k, item]) => ({
      id: `mem-${k}`,
      label: item.label,
      hint: item.hint,
      isRecommended: false,
      feedback: `Notice how you solved the tiny case by hand — tracking "${correct.label.toLowerCase()}" directly matches this problem better.`,
    })),
  ].sort((a, b) => a.label.localeCompare(b.label));

  return {
    id: 'step3-memory',
    stepNumber: 3,
    prompt: 'As you trace the tiny example by hand, what ONE thing must your brain remember at each step?',
    whyThisMatters: 'Whatever you jot on scratch paper to avoid re-counting becomes your data structure in code.',
    options,
  };
}

function buildStep4Questions(
  patternId: BottleneckPatternId,
  hasNeg: boolean
): { brute: GuidedStepQuestion; bud: GuidedStepQuestion } {
  const bruteMap: Record<BottleneckPatternId, { label: string; time: string }> = {
    'sliding-or-prefix': { label: 'Try every (start, end) subarray and re-sum from scratch', time: 'O(N^2) – O(N^3)' },
    'heap-topk': { label: 'Sort all N elements completely, then return the first K', time: 'O(N log N)' },
    'graph-traversal': { label: 'Restart DFS/BFS from every node without reusing visited/indegree state', time: 'O(V × (V+E))' },
    'two-pointers': { label: 'Check every pair (i, j) with two nested loops', time: 'O(N^2)' },
    'dynamic-programming': { label: 'Explore every pick/skip decision recursively with no memo', time: 'O(2^N)' },
    'backtracking-recursion': { label: 'Generate all 2^N / N! outcomes blindly and filter at the end', time: 'O(N × 2^N)' },
    'hash-or-bsearch': { label: 'For each item or candidate, scan the full array/range linearly', time: 'O(N^2) or O(N)' },
  };

  const budMap: Record<BottleneckPatternId, { label: string; tag: string; detail: string }> = {
    'sliding-or-prefix': {
      tag: 'Duplicated work',
      label: hasNeg
        ? 'Re-summing overlapping interior elements across adjacent subarrays'
        : 'Re-checking characters inside the same valid window over and over',
      detail: 'Store the running prefix sum or window counts so every element enters and leaves at most once.',
    },
    'heap-topk': {
      tag: 'Unnecessary work',
      label: 'Sorting the bottom N − K elements that will be thrown away',
      detail: 'Keep only a size-K heap so you pay log K instead of sorting everything.',
    },
    'graph-traversal': {
      tag: 'Duplicated work',
      label: 'Re-exploring already-validated nodes, cycles, or shared subtrees',
      detail: 'Record visited state (on enqueue for BFS) or indegree counts to touch each edge once.',
    },
    'two-pointers': {
      tag: 'Unnecessary work',
      label: 'Testing even larger pairs after the sum already exceeded the target',
      detail: 'Monotonic order lets one pointer move rule out an entire row of impossible pairs.',
    },
    'dynamic-programming': {
      tag: 'Duplicated work',
      label: 'Re-computing identical subproblem index i across different branches',
      detail: 'Memoize or tabulate each state once and reuse it in O(1).',
    },
    'backtracking-recursion': {
      tag: 'Unnecessary work',
      label: 'Exploring deep branches whose partial sum/rule is already broken',
      detail: 'Prune invalid branches immediately and undo state in-place with push/pop.',
    },
    'hash-or-bsearch': {
      tag: 'Bottleneck',
      label: 'Linear inner search scanning values we already passed or can halve',
      detail: 'Replace the inner scan with O(1) HashMap lookup or O(log N) binary search.',
    },
  };

  const bruteCorrect = bruteMap[patternId];
  const bruteDistractors = (Object.entries(bruteMap) as Array<[BottleneckPatternId, typeof bruteCorrect]>)
    .filter(([k]) => k !== patternId)
    .slice(0, 2);

  const budCorrect = budMap[patternId];
  const budDistractors = (Object.entries(budMap) as Array<[BottleneckPatternId, typeof budCorrect]>)
    .filter(([k]) => k !== patternId)
    .slice(0, 2);

  return {
    brute: {
      id: 'step4-brute',
      stepNumber: 4,
      prompt: 'First, pick the simplest obvious brute force (even if it is slow):',
      whyThisMatters: 'You cannot optimize an algorithm you have not named clearly.',
      options: [
        {
          id: `bf-${patternId}`,
          label: `${bruteCorrect.label} (${bruteCorrect.time})`,
          hint: 'Direct translation of the problem statement',
          isRecommended: true,
          feedback: `Clean baseline! Now spot what wastes time inside this ${bruteCorrect.time} approach.`,
        },
        ...bruteDistractors.map(([k, d]) => ({
          id: `bf-${k}`,
          label: `${d.label} (${d.time})`,
          hint: 'Check if this actually models this problem',
          isRecommended: false,
          feedback: `That fits a different problem family. The most direct brute force here is: "${bruteCorrect.label}".`,
        })),
      ].sort((a, b) => a.label.localeCompare(b.label)),
    },
    bud: {
      id: 'step4-bud',
      stepNumber: 4,
      prompt: 'Where is the BIGGEST wasted work (B.U.D.) inside that brute force?',
      whyThisMatters: 'Naming the exact waste immediately reveals the optimal data structure.',
      options: [
        {
          id: `bud-${patternId}`,
          label: `${budCorrect.tag}: ${budCorrect.label}`,
          hint: 'Directly inspect the innermost loop or recursive branch',
          isRecommended: true,
          feedback: `Nailed it! ${budCorrect.detail}`,
        },
        ...budDistractors.map(([k, d]) => ({
          id: `bud-${k}`,
          label: `${d.tag}: ${d.label}`,
          hint: 'Look at what your brute force repeats most often',
          isRecommended: false,
          feedback: `Look closer at the core waste here: ${budCorrect.label}. ${budCorrect.detail}`,
        })),
      ].sort((a, b) => a.label.localeCompare(b.label)),
    },
  };
}

function buildStep6BreakerQuestion(
  patternId: BottleneckPatternId,
  hasNeg: boolean
): GuidedStepQuestion {
  const breakers: Record<BottleneckPatternId, { label: string; bug: string }> = {
    'sliding-or-prefix': hasNeg
      ? {
          label: 'Prefix sums matching k from index 0 (or all zeros [0,0,0], k=0)',
          bug: 'Forgetting to seed map with {0: 1} or storing boolean instead of frequency count drops valid subarrays.',
        }
      : {
          label: 'All identical chars ("bbbb") or empty string ""',
          bug: 'Moving left backward instead of Math.max(left, lastSeen + 1) creates invalid duplicate windows.',
        },
    'heap-topk': {
      label: 'Ties in frequency or K == unique count (or K == 1)',
      bug: 'Evicting before checking size > K, or accidentally using a max-heap instead of a min-heap.',
    },
    'graph-traversal': {
      label: 'Cycle ([0→1, 1→0]) or disconnected isolated node',
      bug: 'Forgetting visited-on-enqueue duplicates queue work; skipping an outer vertex loop misses disconnected nodes.',
    },
    'two-pointers': {
      label: 'All duplicates ([2,2,2,2]) or single-element input',
      bug: 'Using L <= R when distinct pairs are required, or omitting duplicate-skip guards.',
    },
    'dynamic-programming': {
      label: 'All negative numbers or 1-element input before dp[1]',
      bug: 'Initializing best to 0 instead of -Infinity, or indexing dp[1] when length is 1.',
    },
    'backtracking-recursion': {
      label: 'Duplicate candidates ([1,1,2]) or forgetting array copy on push',
      bug: 'Pushing the live `path` reference leaves empty arrays in the final answer after backtracking pops everything.',
    },
    'hash-or-bsearch': {
      label: 'Duplicates ([3,3], target=6) or target outside [min, max]',
      bug: 'Inserting into HashMap before checking complement pairs an element with itself; wrong hi bound causes off-by-one loop.',
    },
  };

  const correct = breakers[patternId];
  const distractors = (Object.entries(breakers) as Array<[BottleneckPatternId, typeof correct]>)
    .filter(([k]) => k !== patternId)
    .slice(0, 2);

  return {
    id: 'step6-breaker',
    stepNumber: 6,
    prompt: 'Before typing code, which breaker test case is MOST likely to expose a subtle bug?',
    whyThisMatters: 'Running one targeted breaker case on paper catches 80% of off-by-one and edge-case WA submissions.',
    options: [
      {
        id: `brk-${patternId}`,
        label: correct.label,
        hint: 'Targets the exact invariant boundary of this pattern',
        isRecommended: true,
        feedback: `Good catch! ${correct.bug}`,
      },
      ...distractors.map(([k, d]) => ({
        id: `brk-${k}`,
        label: d.label,
        hint: 'Does this attack the core assumption of your pattern?',
        isRecommended: false,
        feedback: `Even more dangerous here is "${correct.label}". ${correct.bug}`,
      })),
    ].sort((a, b) => a.label.localeCompare(b.label)),
  };
}

export function buildCodeBlueprintOutline(
  patternId: BottleneckPatternId,
  hasNeg: boolean
): CodeBlueprintOutline {
  switch (patternId) {
    case 'sliding-or-prefix':
      return hasNeg
        ? {
            languageLabel: 'Prefix Sum + HashMap Blueprint',
            steps: [
              '1. Initialize count = 0, runningSum = 0, freq = { 0: 1 }.',
              '2. Loop num of nums: runningSum += num.',
              '3. If freq.has(runningSum - k): count += freq.get(runningSum - k).',
              '4. Increment freq[runningSum] = (freq[runningSum] ?? 0) + 1.',
              '5. Return count.',
            ],
            invariantNote: 'freq holds counts of ONLY prior prefixes strictly before the current index.',
            complexitySummary: 'O(N) time · O(N) space',
          }
        : {
            languageLabel: 'Sliding Window Blueprint',
            steps: [
              '1. Initialize left = 0, best = 0, state (freq map / sum).',
              '2. Expand right from 0 to N - 1 and add nums[right] to state.',
              '3. While window violates validity rule: remove nums[left] and left += 1.',
              '4. Update best = max(best, right - left + 1).',
              '5. Return best.',
            ],
            invariantNote: 'After the while-loop, [left..right] is guaranteed valid.',
            complexitySummary: 'O(N) time · O(K) or O(1) space',
          };
    case 'heap-topk':
      return {
        languageLabel: 'Bounded Min-Heap Blueprint',
        steps: [
          '1. (If frequency-based) build freq map in one O(N) pass.',
          '2. Create min-heap ordered by score/frequency.',
          '3. For each candidate: push (score, item). If heap.size > K, pop min.',
          '4. Drain remaining K items from heap into result array.',
        ],
        invariantNote: 'Heap root always equals the weakest item currently in the Top-K.',
        complexitySummary: 'O(N log K) time · O(K) (+ map) space',
      };
    case 'graph-traversal':
      return {
        languageLabel: 'BFS / Kahn Topological Blueprint',
        steps: [
          '1. Build adjacency list (+ indegree[] for DAGs) and guard empty/null.',
          '2. Seed queue with start node(s) or all indegree == 0 nodes (mark visited on enqueue).',
          '3. While queue not empty: pop node, process it, push unvisited / newly-0-indegree neighbors.',
          '4. Wrap in outer loop over all vertices if graph can be disconnected.',
        ],
        invariantNote: 'No node enters the queue twice; BFS discovers unweighted shortest paths first.',
        complexitySummary: 'O(V + E) time · O(V + E) space',
      };
    case 'two-pointers':
      return {
        languageLabel: 'Converging Two Pointers Blueprint',
        steps: [
          '1. Guard N < 2 edge cases early.',
          '2. Set left = 0, right = N - 1.',
          '3. While left < right: evaluate pair/window.',
          '4. If too large, right -= 1; if too small, left += 1; if match, record & skip duplicates.',
        ],
        invariantNote: 'No valid answer exists outside [left..right].',
        complexitySummary: 'O(N) time · O(1) space',
      };
    case 'dynamic-programming':
      return {
        languageLabel: 'Bottom-Up DP Blueprint',
        steps: [
          '1. Write plain-English state definition for dp[i].',
          '2. Handle empty / N == 1 base cases explicitly.',
          '3. Fill dp in dependency order from base cases up using recurrence transition.',
          '4. Compress dp[] into rolling vars if only previous 1–2 states are read.',
        ],
        invariantNote: 'Before computing dp[i], every prerequisite state dp[j < i] is final.',
        complexitySummary: 'O(states × transitions) · often O(1) space',
      };
    case 'backtracking-recursion':
      return {
        languageLabel: 'Choose → Explore → Unchoose Blueprint',
        steps: [
          '1. Sort candidates first if duplicate skipping or early pruning applies.',
          '2. Base case: if valid target reached, push a COPY ([...path]) to result.',
          '3. Loop i from startIndex to N - 1: prune dead branches & skip duplicate siblings.',
          '4. path.push(c) → dfs(i + 1, remaining) → path.pop().',
        ],
        invariantNote: 'path returns to its exact prior contents immediately after every recursive call.',
        complexitySummary: 'O(2^N) or O(N!) time · O(N) stack space',
      };
    default:
      return {
        languageLabel: 'HashMap / Binary Search Blueprint',
        steps: [
          '1. For lookup: check complement (target - x) in Map BEFORE inserting x.',
          '2. For binary search: set inclusive lo, hi covering full monotonic answer range.',
          '3. Compute safe mid = lo + Math.floor((hi - lo) / 2).',
          '4. Test predicate(mid) and discard the provably dead half cleanly.',
        ],
        invariantNote: 'Binary Search always traps the true answer inside [lo, hi].',
        complexitySummary: 'O(N) HashMap or O(log N) Binary Search',
      };
  }
}

export function buildGuidedLogicPack(params: {
  patternId: BottleneckPatternId;
  tierId: ConstraintTierId;
  difficulty: ProblemDifficulty;
  clues: DetectedClue[];
  parsed: ParsedProblemDetails;
  rawInput: string;
  whatIfTwists: Array<{ question: string; impact: string; newPattern: string }>;
}): GuidedLogicPack {
  const { patternId, tierId, clues, parsed, rawInput, whatIfTwists } = params;
  const hasNeg = parsed.hasNegativeBounds || /\bnegative\b/i.test(rawInput);
  const { brute, bud } = buildStep4Questions(patternId, hasNeg);

  const twistQuizzes = whatIfTwists.map((twist, idx) => {
    const decoyPatterns = [
      'Keep the exact same code unchanged',
      'Brute force nested loops',
      idx === 0 ? 'Pure DFS without memoization' : 'Greedy single scan from index 0',
    ];
    return {
      question: twist.question,
      options: [
        {
          id: `twist-${idx}-ok`,
          label: twist.newPattern,
          hint: 'Think about which invariant just broke',
          isRecommended: true,
          feedback: `Exact pivot! ${twist.impact}`,
        },
        ...decoyPatterns.slice(0, 2).map((dp, dIdx) => ({
          id: `twist-${idx}-no-${dIdx}`,
          label: dp,
          hint: 'Re-check whether the constraint change breaks monotonicity/order',
          isRecommended: false,
          feedback: `${twist.impact} Better pivot: ${twist.newPattern}`,
        })),
      ].sort((a, b) => a.label.localeCompare(b.label)),
    };
  });

  const triggerSuggestions = Array.from(
    new Set([
      clues[0]?.label,
      clues[1]?.label,
      parsed.hasNegativeBounds ? 'Negative values allowed (breaks window/Dijkstra)' : null,
      parsed.hasSortedHint ? 'Sorted / monotonic order' : null,
      parsed.hasDuplicatesHint ? 'Duplicates / frequency counts' : null,
    ].filter((x): x is string => Boolean(x)))
  ).slice(0, 3);

  const unlockSuggestions = [
    buildCodeBlueprintOutline(patternId, hasNeg).invariantNote,
    bud.options.find((o) => o.isRecommended)?.label.replace(/^[^:]+:\s*/, '')
      ? `Eliminate waste: ${bud.options.find((o) => o.isRecommended)?.feedback}`
      : '',
  ].filter(Boolean);

  return {
    step1ReturnTypeQuestion: buildReturnTypeQuestion(parsed),
    step1ClueQuestion: buildClueQuestion(patternId, clues, parsed),
    step2EliminationQuestion: buildEliminationQuestion(tierId),
    step3MemoryQuestion: buildStep3MemoryQuestion(patternId, hasNeg),
    step4BruteForceQuestion: brute,
    step4BudQuestion: bud,
    step6BreakerQuestion: buildStep6BreakerQuestion(patternId, hasNeg),
    step7TwistQuizzes: twistQuizzes,
    triggerSuggestions: triggerSuggestions.length > 0 ? triggerSuggestions : ['Core constraint phrase'],
    unlockSuggestions,
    codeBlueprint: buildCodeBlueprintOutline(patternId, hasNeg),
  };
}
