import type {
  ComplexityClass,
  ComplexityVerdict,
  EmpiricalPoint,
} from '../types';

export const COMPLEXITY_RANK: Record<ComplexityClass, number> = {
  'O(1)': 1,
  'O(log N)': 2,
  'O(N)': 3,
  'O(N log N)': 4,
  'O(N²)': 5,
  'O(N² log N)': 5.5,
  'O(2^N)': 6,
  'O(N · 2^N)': 7,
  'O(N² · 2^N)': 8,
};

/** Strips JS comments and string/template literal contents so regex inspection ignores prose. */
export function stripCommentsAndStrings(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/`(?:\\[\s\S]|[^`\\])*`/g, '""')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''");
}

function maxLoopNestingDepth(cleaned: string): number {
  let maxDepth = 0;
  const loopTokens = /\b(for|while)\s*\(/g;
  let match: RegExpExecArray | null;

  while ((match = loopTokens.exec(cleaned)) !== null) {
    // Track brace depth from the loop header to find how many loops wrap this loop.
    const prefix = cleaned.slice(0, match.index);
    const openLoopsBefore = countActiveEnclosingLoops(prefix);
    const current = openLoopsBefore + 1;
    if (current > maxDepth) maxDepth = current;
  }
  return maxDepth;
}

function countActiveEnclosingLoops(prefix: string): number {
  // Walk brace stack, recording whether each '{' belonged to a loop statement.
  const stack: Array<'loop' | 'other'> = [];
  let i = 0;
  while (i < prefix.length) {
    const ch = prefix[i];
    if (ch === '{') {
      const lookback = prefix.slice(Math.max(0, i - 180), i);
      const isLoopBlock = /\b(for|while)\s*\([^()]*(\([^()]*\)[^()]*)*\)\s*$/.test(lookback);
      stack.push(isLoopBlock ? 'loop' : 'other');
    } else if (ch === '}') {
      stack.pop();
    }
    i++;
  }
  return stack.filter((k) => k === 'loop').length;
}

function isFixedConstantLoopOnly(cleaned: string): boolean {
  const loopHeaders = [...cleaned.matchAll(/\bfor\s*\(([^;]*);([^;]*);([^)]*)\)/g)];
  if (loopHeaders.length === 0) return false;
  return loopHeaders.every((m) => {
    const cond = m[2].trim();
    return /<\s*=?\s*\d{1,3}\b/.test(cond) && !/[a-zA-Z_$]/.test(cond.replace(/^[a-zA-Z_$][a-zA-Z0-9_$]*/, ''));
  });
}

function hasHalvingLoop(cleaned: string): boolean {
  const hasMidCalc =
    /\/\s*2\b/.test(cleaned) || />>\s*1\b/.test(cleaned) || />>>\s*1\b/.test(cleaned);
  const hasTwoBoundUpdate =
    /\b(left|lo|low|l|start)\s*=\s*(mid|m)\s*\+\s*1/.test(cleaned) ||
    /\b(right|hi|high|r|end)\s*=\s*(mid|m)\s*-\s*1/.test(cleaned) ||
    /\b[a-zA-Z_$]\w*\s*(?:\/=|>>=)\s*[21]\b/.test(cleaned) ||
    /\b[a-zA-Z_$]\w*\s*\*=\s*2\b/.test(cleaned);
  return (/\bwhile\s*\(/.test(cleaned) || /\bfor\s*\(/.test(cleaned)) && (hasMidCalc || hasTwoBoundUpdate) && hasTwoBoundUpdate;
}

function hasSelfRecursion(cleaned: string, functionName?: string): { recursive: boolean; branching: boolean; memoized: boolean } {
  const fnMatch = cleaned.match(/\bfunction\s+([a-zA-Z_$][\w$]*)\s*\(/);
  const name = functionName || fnMatch?.[1];
  if (!name) return { recursive: false, branching: false, memoized: false };

  const bodyStart = cleaned.indexOf('{', cleaned.indexOf(name));
  if (bodyStart === -1) return { recursive: false, branching: false, memoized: false };

  const body = cleaned.slice(bodyStart + 1);
  const callRegex = new RegExp(`\\b${name}\\s*\\(`, 'g');
  const calls = body.match(callRegex) ?? [];
  const memoized = /\b(memo|cache|dp)\b/.test(body) && (/\bnew\s+Map\b/.test(body) || /\[\s*[^\]]+\s*\]\s*=/.test(body) || /\bmemo\s*\[/.test(body));
  return {
    recursive: calls.length >= 1,
    branching: calls.length >= 2,
    memoized,
  };
}

function hasGridFloodFillPattern(cleaned: string): boolean {
  // Recognizes outer (r, c) scan paired with visited-gated inner DFS/BFS stack/queue loop.
  const hasVisited = /\b(visited|vis|seen)\b/.test(cleaned);
  const hasStackQueue = /\b(stack|queue|q)\b/.test(cleaned) && /\.(push|pop|shift)\s*\(/.test(cleaned);
  const hasDirs = /\bdirs\b|\[\s*-?1\s*,\s*0\s*\]/.test(cleaned);
  return hasVisited && hasStackQueue && (hasDirs || /grid\s*\[/.test(cleaned));
}

function hasSlidingWindowPattern(cleaned: string): boolean {
  return /\bwhile\s*\(/.test(cleaned) && /\b(left|l)\s*\+\+/.test(cleaned) && /\b(right|r)\b/.test(cleaned);
}

export function classifyStaticTimeComplexity(
  code: string,
  functionName?: string,
): { complexity: ComplexityClass; reason: string } {
  const cleaned = stripCommentsAndStrings(code);
  const recursion = hasSelfRecursion(cleaned, functionName);
  const hasSort = /\.sort\s*\(/.test(cleaned);
  const nesting = maxLoopNestingDepth(cleaned);
  const hasAnyLoop = /\b(for|while)\s*\(/.test(cleaned) || /\.(forEach|map|filter|reduce|some|every|indexOf|includes)\s*\(/.test(cleaned);

  if (recursion.branching && !recursion.memoized) {
    return {
      complexity: 'O(2^N)',
      reason: 'Detected branching unmemoized recursion calling itself multiple times per step.',
    };
  }

  if (hasGridFloodFillPattern(cleaned)) {
    return {
      complexity: 'O(N)',
      reason: 'Grid scan with visited-gated BFS/DFS visits each cell (N = R·C) at most once.',
    };
  }

  if (hasSort) {
    return {
      complexity: 'O(N log N)',
      reason: 'Uses sorting (.sort()), which dominates linear sweeps at O(N log N).',
    };
  }

  if (hasHalvingLoop(cleaned) && nesting === 1 && !/\.slice\s*\(/.test(cleaned)) {
    return {
      complexity: 'O(log N)',
      reason: 'Iterative loop halves the search interval every step without copying arrays.',
    };
  }

  // Detect nested loops inside linear search (e.g., indexOf/includes inside a loop)
  const methodScanInsideLoop =
    nesting >= 1 && /\b(for|while)\s*\([\s\S]*\.(indexOf|lastIndexOf|includes|replace)\s*\(/.test(cleaned);

  if (nesting >= 2 && !hasSlidingWindowPattern(cleaned) && !isOnlySmallInnerConstantLoop(cleaned)) {
    return {
      complexity: 'O(N²)',
      reason: `Detected loop nesting depth of ${nesting}, indicating quadratic scaling across N.`,
    };
  }

  if (methodScanInsideLoop && /\.(replace|indexOf|includes)\s*\(/.test(cleaned) && /while\s*\(/.test(cleaned)) {
    return {
      complexity: 'O(N²)',
      reason: 'Repeated full-string scanning or replacement inside a loop leads to O(N²) runtime.',
    };
  }

  if (hasAnyLoop && !isFixedConstantLoopOnly(cleaned)) {
    return {
      complexity: 'O(N)',
      reason: recursion.memoized
        ? 'Memoized recursion evaluates each unique subproblem once: O(N).'
        : 'Single pass (or amortized monotonic pointer loop) scales linearly at O(N).',
    };
  }

  if (recursion.recursive) {
    return {
      complexity: recursion.memoized ? 'O(N)' : /\.slice\s*\(/.test(cleaned) ? 'O(N)' : 'O(log N)',
      reason: recursion.memoized
        ? 'Memoized recursion caches overlapping states for O(N) time.'
        : 'Single-branch recursion narrows input each call.',
    };
  }

  return {
    complexity: 'O(1)',
    reason: 'Executes a fixed number of operations independent of input size N.',
  };
}

function isOnlySmallInnerConstantLoop(cleaned: string): boolean {
  // E.g. iterating over a 4-direction array inside a loop (dirs.length === 4).
  return /for\s*\(\s*const\s+\[\s*\w+\s*,\s*\w+\s*\]\s+of\s+dirs\s*\)/.test(cleaned);
}

export function classifyStaticSpaceComplexity(
  code: string,
  functionName?: string,
): { complexity: ComplexityClass; reason: string } {
  const cleaned = stripCommentsAndStrings(code);
  const recursion = hasSelfRecursion(cleaned, functionName);

  // Check for constant-size allocations like new Int32Array(26), new Array(26), fixed literal objects
  const hasDynamicMapSet = /\bnew\s+(Map|Set)\s*\(/.test(cleaned);
  const hasFixedAlphaArray = /\bnew\s+(?:Int32Array|Uint32Array|Uint8Array|Array)\s*\(\s*(?:26|128|256)\s*\)/.test(cleaned);
  const hasDynamicArrayBuild =
    /\bArray\.from\s*\(/.test(cleaned) ||
    /\bnew\s+Array\s*\(\s*[a-zA-Z_$]/.test(cleaned) ||
    /\.split\s*\(/.test(cleaned) ||
    /\.slice\s*\(/.test(cleaned) ||
    /\.map\s*\(/.test(cleaned) ||
    /\[\s*\.\.\./.test(cleaned);
  const hasDynamicPush = /\.push\s*\(/.test(cleaned);
  const hasSmallConstantObj =
    /\bconst\s+(?:pairs|match|map)\s*=\s*\{\s*[^}]*['"][)\]}]['"]/.test(cleaned) && !hasDynamicMapSet;

  // Detect 2D DP allocation
  const has2DAlloc =
    /\bArray\.from\s*\([\s\S]{0,80}Array\.from|\bArray\.from\s*\([\s\S]{0,80}new\s+(?:Array|Uint8Array|Int32Array)/.test(cleaned);

  if (has2DAlloc) {
    return {
      complexity: 'O(N)',
      reason: 'Visited / 2D structure scales proportionally to total grid cells (N = R·C).',
    };
  }

  if (hasDynamicMapSet || hasDynamicArrayBuild || (hasDynamicPush && !hasFixedAlphaArray)) {
    if (hasFixedAlphaArray && !hasDynamicMapSet && !hasDynamicPush && !hasDynamicArrayBuild) {
      return {
        complexity: 'O(1)',
        reason: 'Fixed-size 26-slot frequency array does not grow with N.',
      };
    }
    return {
      complexity: 'O(N)',
      reason: 'Allocates a dynamic collection (Map/Set/Array/copy) that can grow with input size N.',
    };
  }

  if (recursion.recursive) {
    if (recursion.memoized) {
      return {
        complexity: 'O(N)',
        reason: 'Memoization cache and recursion stack each grow with N.',
      };
    }
    return {
      complexity: 'O(N)',
      reason: 'Recursive call stack frames accumulate proportionally to recursion depth.',
    };
  }

  if (hasFixedAlphaArray || hasSmallConstantObj) {
    return {
      complexity: 'O(1)',
      reason: 'Uses only fixed-size constant memory (independent of N).',
    };
  }

  return {
    complexity: 'O(1)',
    reason: 'Uses only a fixed set of scalar pointer/counter variables: O(1) space.',
  };
}

/**
 * Computes empirical scaling exponent across the largest and smallest benchmark points.
 * E.g. if size grows 16x:
 *  - ~1x => O(1)
 *  - ~1.5-2.5x => O(log N)
 *  - ~8-24x => O(N)
 *  - ~25-70x => O(N log N)
 *  - >70x => O(N²)
 */
export function classifyEmpiricalCurve(points: EmpiricalPoint[]): {
  empiricalClass: ComplexityClass | null;
  ratio: number | null;
} {
  const valid = points.filter((p) => Number.isFinite(p.avgMs) && p.avgMs > 0);
  if (valid.length < 2) return { empiricalClass: null, ratio: null };

  const first = valid[0];
  const last = valid[valid.length - 1];
  const sizeRatio = last.size / first.size;
  if (sizeRatio <= 1.5) return { empiricalClass: null, ratio: null };

  // Avoid noisy timer floors below 0.002ms
  if (last.avgMs < 0.002 && first.avgMs < 0.002) {
    return { empiricalClass: 'O(1)', ratio: 1 };
  }

  const timeRatio = last.avgMs / Math.max(first.avgMs, 0.0005);
  const roundedRatio = Math.round(timeRatio * 10) / 10;
  const exponent = Math.log(Math.max(timeRatio, 1)) / Math.log(sizeRatio);

  let empiricalClass: ComplexityClass;
  if (exponent < 0.25) empiricalClass = 'O(1)';
  else if (exponent < 0.55) empiricalClass = 'O(log N)';
  else if (exponent < 1.25) empiricalClass = 'O(N)';
  else if (exponent < 1.65) empiricalClass = 'O(N log N)';
  else empiricalClass = 'O(N²)';

  return { empiricalClass, ratio: roundedRatio };
}

export function buildComplexityVerdict(params: {
  code: string;
  functionName: string;
  targetTime: ComplexityClass;
  targetSpace: ComplexityClass;
  empiricalPoints: EmpiricalPoint[];
}): ComplexityVerdict {
  const staticTime = classifyStaticTimeComplexity(params.code, params.functionName);
  const staticSpace = classifyStaticSpaceComplexity(params.code, params.functionName);
  const empirical = classifyEmpiricalCurve(params.empiricalPoints);

  // Use static classification as primary truth; flag quadratic empirical blowup when code sneaks around static rules.
  let detectedTime = staticTime.complexity;
  let timeReason = staticTime.reason;
  if (
    empirical.empiricalClass &&
    COMPLEXITY_RANK[empirical.empiricalClass] >= COMPLEXITY_RANK['O(N²)'] &&
    COMPLEXITY_RANK[detectedTime] < COMPLEXITY_RANK['O(N²)'] &&
    (empirical.ratio ?? 0) > 60
  ) {
    detectedTime = 'O(N²)';
    timeReason = `Runtime scaled ~${empirical.ratio}x across larger inputs, indicating quadratic O(N²) behavior.`;
  }

  const timeOptimal = COMPLEXITY_RANK[detectedTime] <= COMPLEXITY_RANK[params.targetTime];
  const spaceOptimal = COMPLEXITY_RANK[staticSpace.complexity] <= COMPLEXITY_RANK[params.targetSpace];

  return {
    detectedTime,
    detectedSpace: staticSpace.complexity,
    targetTime: params.targetTime,
    targetSpace: params.targetSpace,
    timeOptimal,
    spaceOptimal,
    timeReason,
    spaceReason: staticSpace.reason,
    empiricalTimeClass: empirical.empiricalClass,
    empiricalRatio: empirical.ratio,
    empiricalPoints: params.empiricalPoints,
  };
}
