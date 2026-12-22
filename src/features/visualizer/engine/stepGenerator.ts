import type { CurriculumTopic, VisualizerFrame } from '../../topics/types';

/**
 * Pure headless step-generator decoupled from React/DOM.
 * Reusable in Web, React Native, or micro-frontend clients.
 */
export function generateVisualizerFrames(topic: CurriculumTopic): VisualizerFrame[] {
  const { kind } = topic.visualizer;

  switch (kind) {
    case 'sliding-window':
      return buildSlidingWindowFrames(topic.visualizer.sampleString || 'pwwkew');
    case 'array-pointers':
      return buildArrayPointerFrames(
        topic.visualizer.sampleArray || [1, 3, 5, 7, 11, 14, 18],
        topic.visualizer.sampleTarget ?? 14,
        topic.id
      );
    case 'hash-map':
      return buildHashMapFrames(
        topic.visualizer.sampleArray || [3, 4, -7, 1, 3, 3, 1, -4],
        topic.visualizer.sampleTarget ?? 7,
        topic.id
      );
    case 'stack-queue':
      return buildStackQueueFrames(
        topic.visualizer.sampleArray || [73, 74, 75, 71, 69, 72, 76, 73],
        topic.id
      );
    case 'dp-table':
      return buildDpTableFrames(topic.id);
    case 'recursion-stack':
      return buildRecursionFrames(topic.id);
    case 'ngram-pipeline':
      return buildNGramPipelineFrames(
        topic.visualizer.sampleQuery || 'aple iphon',
        topic.visualizer.sampleCandidates || [
          'apple iphone 15 pro',
          'apple airpods pro',
          'samsung galaxy s24',
          'usb c cable',
        ],
        topic.id
      );
    case 'tree-graph':
    default:
      return buildTreeGraphFrames(topic.id);
  }
}

function buildSlidingWindowFrames(str: string): VisualizerFrame[] {
  const chars = str.split('');
  const frames: VisualizerFrame[] = [];
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;

  frames.push({
    step: 0,
    title: 'Initialize Window & Last-Seen Map',
    explanation: `Start with left = 0, best = 0, and empty map lastSeen for "${str}".`,
    activeLine: 1,
    invariantNote: 'Invariant: s[left..right] contains strictly unique characters.',
    arrayValues: chars,
    pointers: { L: 0, R: 0 },
    windowRange: [0, 0],
    mapEntries: [],
  });

  for (let right = 0; right < chars.length; right++) {
    const ch = chars[right];
    const prev = lastSeen.get(ch);
    if (prev !== undefined && prev >= left) {
      left = prev + 1;
      frames.push({
        step: frames.length,
        title: `Duplicate '${ch}' Detected — Shrink Left`,
        explanation: `'${ch}' was already inside window at index ${prev}. Jump left to ${left} in O(1).`,
        activeLine: 4,
        invariantNote: `Window restored to unique characters [${left}..${right}].`,
        arrayValues: chars,
        pointers: { L: left, R: right },
        highlightIndices: [prev, right],
        windowRange: [left, right],
        mapEntries: Array.from(lastSeen.entries()).map(([k, v]) => ({
          key: `'${k}'`,
          value: `idx ${v}`,
          highlight: k === ch,
        })),
      });
    }

    lastSeen.set(ch, right);
    const len = right - left + 1;
    best = Math.max(best, len);

    frames.push({
      step: frames.length,
      title: `Expand Right to '${ch}' (Window = ${len}, Best = ${best})`,
      explanation: `Record lastSeen['${ch}'] = ${right}. Current valid window is "${str.slice(left, right + 1)}".`,
      activeLine: 6,
      invariantNote: `Each index visited at most twice -> O(N) total time; best = ${best}.`,
      arrayValues: chars,
      pointers: { L: left, R: right },
      highlightIndices: [right],
      windowRange: [left, right],
      mapEntries: Array.from(lastSeen.entries()).map(([k, v]) => ({
        key: `'${k}'`,
        value: `idx ${v}`,
        highlight: k === ch,
      })),
    });
  }

  return frames;
}

function buildArrayPointerFrames(
  arr: number[],
  target: number,
  topicId: string
): VisualizerFrame[] {
  const frames: VisualizerFrame[] = [];

  if (topicId === 'sorting-algorithms') {
    const a = [...arr];
    const pivot = target;
    let lt = 0;
    let i = 0;
    let gt = a.length - 1;

    frames.push({
      step: 0,
      title: `Initialize 3-Way Partition (pivot = ${pivot})`,
      explanation: `Partition [${a.join(', ')}] into (< ${pivot}), (== ${pivot}), and (> ${pivot}) bands in a single O(N) pass.`,
      activeLine: 2,
      invariantNote: '[0..lt-1] < pivot · [lt..i-1] == pivot · [gt+1..n-1] > pivot.',
      arrayValues: [...a],
      pointers: { lt, i, gt },
      windowRange: [lt, gt],
    });

    while (i <= gt) {
      const val = a[i];
      if (val < pivot) {
        [a[lt], a[i]] = [a[i], a[lt]];
        frames.push({
          step: frames.length,
          title: `${val} < ${pivot} — Swap a[lt=${lt}] ↔ a[i=${i}]`,
          explanation: `Move ${val} into the (< ${pivot}) band, then advance both lt -> ${lt + 1} and i -> ${i + 1}.`,
          activeLine: 4,
          invariantNote: `Left band [0..${lt}] strictly < ${pivot}.`,
          arrayValues: [...a],
          pointers: { lt, i, gt },
          highlightIndices: [lt, i],
          windowRange: [lt, gt],
        });
        lt++;
        i++;
      } else if (val > pivot) {
        [a[i], a[gt]] = [a[gt], a[i]];
        frames.push({
          step: frames.length,
          title: `${val} > ${pivot} — Swap a[i=${i}] ↔ a[gt=${gt}]`,
          explanation: `Move ${val} into the (> ${pivot}) band and decrement gt -> ${gt - 1}. Keep i = ${i} to inspect the swapped-in element!`,
          activeLine: 5,
          invariantNote: `Right band [${gt}..${a.length - 1}] strictly > ${pivot}.`,
          arrayValues: [...a],
          pointers: { lt, i, gt },
          highlightIndices: [i, gt],
          windowRange: [lt, gt],
        });
        gt--;
      } else {
        frames.push({
          step: frames.length,
          title: `${val} == ${pivot} — Keep in Middle Band`,
          explanation: `Element equals pivot ${pivot}; advance i -> ${i + 1} without swapping.`,
          activeLine: 6,
          invariantNote: `Equal band [${lt}..${i}] holds all values == ${pivot}.`,
          arrayValues: [...a],
          pointers: { lt, i, gt },
          highlightIndices: [i],
          windowRange: [lt, gt],
        });
        i++;
      }
    }

    frames.push({
      step: frames.length,
      title: `Partition Complete — Recurse Outside [${lt}..${gt}]`,
      explanation: `Left band [${a.slice(0, lt).join(', ')}] < ${pivot} == [${a.slice(lt, gt + 1).join(', ')}] < Right band [${a.slice(gt + 1).join(', ')}].`,
      activeLine: 8,
      invariantNote: 'Every equal element is already in final sorted position; O(N) on all duplicates.',
      arrayValues: [...a],
      pointers: { lt, gt },
      highlightIndices: Array.from({ length: Math.max(0, gt - lt + 1) }, (_, idx) => lt + idx),
      windowRange: [lt, gt],
    });
    return frames;
  }

  if (topicId === 'linked-lists') {
    const vals = arr.slice(0, 5);
    const listFrames: VisualizerFrame[] = [
      {
        step: 0,
        title: 'Initialize prev = null, curr = head (10)',
        explanation: `Reverse ${vals.join(' → ')} → null in-place using O(1) extra space. Hold prev=null as the growing reversed tail.`,
        activeLine: 1,
        invariantNote: 'Invariant: nodes before curr already point backward toward prev.',
        arrayValues: vals.map((v) => `${v}`),
        pointers: { curr: 0 },
        highlightIndices: [0],
        stackItems: ['prev: null', `rem: ${vals.join('→')}→null`],
      },
    ];
    for (let i = 0; i < vals.length; i++) {
      const prevLabel = i === 0 ? 'null' : `${vals[i - 1]}`;
      const nxtLabel = i + 1 < vals.length ? `${vals[i + 1]}` : 'null';
      const reversedPart = vals
        .slice(0, i + 1)
        .reverse()
        .map((v) => `${v}`)
        .join('→');
      const remPart =
        i + 1 < vals.length
          ? `${vals.slice(i + 1).join('→')}→null`
          : 'null';
      listFrames.push({
        step: listFrames.length,
        title: `Rewire node ${vals[i]}: nxt=${nxtLabel}, ${vals[i]}.next = ${prevLabel}`,
        explanation: `Save nxt=${nxtLabel} before flipping ${vals[i]}.next to ${prevLabel}, then advance prev=${vals[i]} and curr=${nxtLabel}.`,
        activeLine: i % 2 === 0 ? 4 : 5,
        invariantNote: `Reversed head is ${vals[i]} (${reversedPart}→null). Remaining: ${remPart}.`,
        arrayValues: vals.map((v, idx) => (idx <= i ? `←${v}` : `${v}→`)),
        pointers:
          i === 0
            ? { curr: i, ...(i + 1 < vals.length ? { nxt: i + 1 } : {}) }
            : {
                prev: i - 1,
                curr: i,
                ...(i + 1 < vals.length ? { nxt: i + 1 } : {}),
              },
        highlightIndices: [i],
        windowRange: [0, i],
        stackItems: [`rev: ${reversedPart}→null`, `rem: ${remPart}`],
      });
    }
    listFrames.push({
      step: listFrames.length,
      title: `Loop Ends (curr = null) — Return prev (${vals[vals.length - 1]})`,
      explanation: `Every next pointer flipped exactly once in O(N) time and O(1) auxiliary space.`,
      activeLine: 6,
      invariantNote: `Final list: ${[...vals].reverse().join(' → ')} → null.`,
      arrayValues: [...vals].reverse().map((v) => `${v}`),
      pointers: { head: 0 },
      highlightIndices: [0],
      windowRange: [0, vals.length - 1],
      stackItems: [`return ${vals[vals.length - 1]}`, 'aux space: O(1)'],
    });
    return listFrames;
  }

  if (topicId === 'binary-search') {
    let lo = 0;
    let hi = arr.length - 1;
    frames.push({
      step: 0,
      title: `Initialize Search Space [0..${hi}] for target=${target}`,
      explanation: `Search sorted array [${arr.join(', ')}] by halving [lo, hi] each iteration. Safe mid prevents 32-bit overflow.`,
      activeLine: 1,
      invariantNote: `Invariant: if ${target} exists, its index lies inside [lo=${lo}, hi=${hi}].`,
      arrayValues: arr,
      pointers: { lo, hi },
      windowRange: [lo, hi],
    });

    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      const val = arr[mid];
      frames.push({
        step: frames.length,
        title: `Compute Safe mid = ${lo} + floor((${hi} - ${lo}) / 2) = ${mid}`,
        explanation: `Peek midpoint arr[${mid}] = ${val} and compare against target ${target}. Active window has ${hi - lo + 1} element(s).`,
        activeLine: 3,
        invariantNote: `Safe midpoint formula avoids (lo + hi) integer overflow.`,
        arrayValues: arr,
        pointers: { lo, mid, hi },
        highlightIndices: [mid],
        windowRange: [lo, hi],
      });
      if (val === target) {
        frames.push({
          step: frames.length,
          title: `Target Found at mid = ${mid} (${val})`,
          explanation: `arr[${mid}] === ${target}. Terminate early in O(log N) comparisons.`,
          activeLine: 4,
          invariantNote: `Exact match returned at index ${mid}.`,
          arrayValues: arr,
          pointers: { lo, mid, hi },
          highlightIndices: [mid],
          windowRange: [lo, hi],
        });
        break;
      } else if (val < target) {
        frames.push({
          step: frames.length,
          title: `arr[${mid}] = ${val} < ${target} — Discard Left Half`,
          explanation: `Since array is sorted, everything in [${lo}..${mid}] is strictly < ${target}. Move lo = ${mid + 1}.`,
          activeLine: 5,
          invariantNote: `Search space halved from ${hi - lo + 1} to ${Math.max(0, hi - mid)} elements.`,
          arrayValues: arr,
          pointers: { lo, mid, hi },
          highlightIndices: [mid],
          windowRange: [mid + 1, hi],
        });
        lo = mid + 1;
      } else {
        frames.push({
          step: frames.length,
          title: `arr[${mid}] = ${val} > ${target} — Discard Right Half`,
          explanation: `Since array is sorted, everything in [${mid}..${hi}] is strictly > ${target}. Shrink hi = ${mid - 1}.`,
          activeLine: 6,
          invariantNote: `Search space halved to [${lo}..${mid - 1}].`,
          arrayValues: arr,
          pointers: { lo, mid, hi },
          highlightIndices: [mid],
          windowRange: [lo, mid - 1],
        });
        hi = mid - 1;
      }
    }
    frames.push({
      step: frames.length,
      title: `Search Complete — ${lo <= hi ? 'O(log N) Hit' : 'Target Absent (-1)'}`,
      explanation: `Binary search inspected only ${Math.ceil(Math.log2(arr.length + 1))} midpoints instead of scanning all ${arr.length} items.`,
      activeLine: lo <= hi ? 4 : 7,
      invariantNote: 'Each comparison eliminates half of all remaining candidates.',
      arrayValues: arr,
      pointers: lo <= hi ? { found: lo + Math.floor((hi - lo) / 2) } : {},
      highlightIndices: lo <= hi ? [lo + Math.floor((hi - lo) / 2)] : [],
    });
    return frames;
  }

  // Two-pointer converging search (sorted pair sum / container water)
  let left = 0;
  let right = arr.length - 1;
  frames.push({
    step: 0,
    title: 'Initialize Converging Pointers',
    explanation: `Place L = 0 (${arr[0]}) and R = ${right} (${arr[right]}) to search for sum = ${target}.`,
    activeLine: 1,
    invariantNote: 'Monotonicity lets us eliminate an entire row/column per step in O(1).',
    arrayValues: arr,
    pointers: { L: left, R: right },
    highlightIndices: [left, right],
  });

  while (left < right) {
    const sum = arr[left] + arr[right];
    if (sum === target) {
      frames.push({
        step: frames.length,
        title: `Pair Found: arr[${left}] + arr[${right}] = ${sum}`,
        explanation: `${arr[left]} + ${arr[right]} equals target ${target}. Return [${left}, ${right}].`,
        activeLine: 4,
        invariantNote: 'Solved in O(N) time and O(1) extra space.',
        arrayValues: arr,
        pointers: { L: left, R: right },
        highlightIndices: [left, right],
      });
      break;
    } else if (sum < target) {
      frames.push({
        step: frames.length,
        title: `Sum ${sum} < ${target} — Advance Left Pointer`,
        explanation: `Even paired with largest remaining value ${arr[right]}, ${arr[left]} is too small.`,
        activeLine: 5,
        invariantNote: `Eliminated index ${left}; advance L -> ${left + 1}.`,
        arrayValues: arr,
        pointers: { L: left, R: right },
        highlightIndices: [left, right],
      });
      left++;
    } else {
      frames.push({
        step: frames.length,
        title: `Sum ${sum} > ${target} — Decrement Right Pointer`,
        explanation: `Even paired with smallest remaining value ${arr[left]}, ${arr[right]} is too large.`,
        activeLine: 6,
        invariantNote: `Eliminated index ${right}; move R -> ${right - 1}.`,
        arrayValues: arr,
        pointers: { L: left, R: right },
        highlightIndices: [left, right],
      });
      right--;
    }
  }
  return frames;
}

function buildHashMapFrames(arr: number[], target: number, topicId: string): VisualizerFrame[] {
  const frames: VisualizerFrame[] = [];

  if (topicId === 'prefix-sum-diff-array') {
    const freq = new Map<number, number>([[0, 1]]);
    let prefix = 0;
    let count = 0;
    frames.push({
      step: 0,
      title: 'Seed Prefix Map { 0: 1 }',
      explanation: `Count subarrays summing to k = ${target}. Seed prefix 0 once so prefix===k matches.`,
      activeLine: 1,
      invariantNote: 'Subarray(j+1..i) = k  <=>  prefix[i] - k === prefix[j].',
      arrayValues: arr,
      pointers: { i: 0 },
      mapEntries: [{ key: 'sum=0', value: '1×', highlight: true }],
    });

    for (let i = 0; i < arr.length; i++) {
      prefix += arr[i];
      const need = prefix - target;
      const hits = freq.get(need) ?? 0;
      count += hits;
      freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
      frames.push({
        step: frames.length,
        title: `i=${i}, val=${arr[i]} → prefix=${prefix} (Need ${need}: ${hits} hit${hits === 1 ? '' : 's'})`,
        explanation:
          hits > 0
            ? `Found ${hits} earlier prefix(es) equal to ${need}. Total valid subarrays = ${count}.`
            : `No prior prefix equals ${need}. Record prefix ${prefix} in hash map.`,
        activeLine: hits > 0 ? 4 : 5,
        invariantNote: `O(1) lookup replaces O(N) backward scan; running total = ${count}.`,
        arrayValues: arr,
        pointers: { i },
        highlightIndices: [i],
        mapEntries: Array.from(freq.entries()).map(([k, v]) => ({
          key: `sum=${k}`,
          value: `${v}×`,
          highlight: k === need || k === prefix,
        })),
      });
    }
    return frames;
  }

  // Standard Arrays & Hashing (Two Sum / Complement Lookup)
  const seen = new Map<number, number>();
  frames.push({
    step: 0,
    title: 'Initialize Empty Complement Map',
    explanation: `Scan once to find pair summing to ${target} in O(N) time.`,
    activeLine: 1,
    invariantNote: 'Map stores every previously visited value -> index.',
    arrayValues: arr,
    pointers: { i: 0 },
    mapEntries: [],
  });

  for (let i = 0; i < arr.length; i++) {
    const val = arr[i];
    const comp = target - val;
    frames.push({
      step: frames.length,
      title: `Inspect i=${i} (val=${val}) → Compute need = ${target} - ${val} = ${comp}`,
      explanation: `Check seen.has(${comp}) in O(1) before storing ${val}. Never store first or you risk pairing an element with itself.`,
      activeLine: 3,
      invariantNote: `Checking complement ${comp} against ${seen.size} previously seen value(s).`,
      arrayValues: arr,
      pointers: { i },
      highlightIndices: [i],
      mapEntries: Array.from(seen.entries()).map(([k, v]) => ({
        key: `${k}`,
        value: `idx ${v}`,
        highlight: k === comp,
      })),
    });
    if (seen.has(comp)) {
      const j = seen.get(comp)!;
      frames.push({
        step: frames.length,
        title: `Complement Hit! ${comp} at idx ${j} + ${val} at idx ${i}`,
        explanation: `Map contains ${comp} -> ${j}. Return [${j}, ${i}] immediately without scanning the rest of the array.`,
        activeLine: 4,
        invariantNote: 'O(1) hash lookup avoids O(N^2) nested pair loop.',
        arrayValues: arr,
        pointers: { prev: j, i },
        highlightIndices: [j, i],
        mapEntries: Array.from(seen.entries()).map(([k, v]) => ({
          key: `${k}`,
          value: `idx ${v}`,
          highlight: k === comp,
        })),
      });
      break;
    }
    seen.set(val, i);
    frames.push({
      step: frames.length,
      title: `Miss → Store ${val} → idx ${i}`,
      explanation: `${comp} not in map yet. Insert ${val}: ${i} so a future partner (${comp}) can match it in O(1).`,
      activeLine: 5,
      invariantNote: `Map size = ${seen.size}; all earlier indices indexed cleanly.`,
      arrayValues: arr,
      pointers: { i },
      highlightIndices: [i],
      mapEntries: Array.from(seen.entries()).map(([k, v]) => ({
        key: `${k}`,
        value: `idx ${v}`,
        highlight: k === val,
      })),
    });
  }
  return frames;
}

function buildStackQueueFrames(arr: number[], topicId: string): VisualizerFrame[] {
  const frames: VisualizerFrame[] = [];
  const isDeque = topicId === 'queues-monotonic-deque';
  const stack: number[] = [];
  const k = 3;

  frames.push({
    step: 0,
    title: isDeque ? 'Initialize Monotonic Decreasing Deque (k = 3)' : 'Initialize Monotonic Decreasing Stack',
    explanation: isDeque
      ? 'Keep candidate max indices in decreasing value order; evict indices outside window.'
      : 'Store unresolved indices waiting for their Next Greater Element.',
    activeLine: 1,
    invariantNote: 'Each index is pushed once and popped at most once -> O(N) amortized.',
    arrayValues: arr,
    pointers: { i: 0 },
    stackItems: [],
  });

  for (let i = 0; i < arr.length; i++) {
    if (isDeque && stack.length > 0 && stack[0] <= i - k) {
      stack.shift();
    }
    const popped: number[] = [];
    while (stack.length > 0 && arr[stack[stack.length - 1]] < arr[i]) {
      popped.push(stack.pop()!);
    }
    stack.push(i);

    frames.push({
      step: frames.length,
      title:
        popped.length > 0
          ? `i=${i} (${arr[i]}) Resolved [${popped.map((idx) => arr[idx]).join(', ')}]`
          : `Push i=${i} (${arr[i]}) Preserving Monotonic Order`,
      explanation: isDeque
        ? `Window max is front of deque: arr[${stack[0]}] = ${arr[stack[0]]}.`
        : popped.length > 0
          ? `Popped smaller elements because ${arr[i]} is their first greater day.`
          : `${arr[i]} <= stack top, so push index ${i} onto monotonic stack.`,
      activeLine: popped.length > 0 ? 4 : 6,
      invariantNote: `Structure strictly decreasing: [${stack.map((idx) => arr[idx]).join(' >= ')}].`,
      arrayValues: arr,
      pointers: { i },
      highlightIndices: [i, ...popped],
      windowRange: isDeque ? [Math.max(0, i - k + 1), i] : undefined,
      stackItems: stack.map((idx) => `idx ${idx} (${arr[idx]})`),
    });
  }
  return frames;
}

function buildDpTableFrames(topicId: string): VisualizerFrame[] {
  const a = topicId === 'confident-fuzzy-reranking' ? 'teh' : 'cat';
  const b = topicId === 'confident-fuzzy-reranking' ? 'the' : 'cut';
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  const rowLabels = ['∅', ...a.split('')];
  const colLabels = ['∅', ...b.split('')];
  const frames: VisualizerFrame[] = [
    {
      step: 0,
      title: `Base Cases Initialized ("${a}" → "${b}")`,
      explanation: 'Row 0 and Col 0 encode pure insertions/deletions from empty prefix.',
      activeLine: 2,
      invariantNote: 'dp[i][j] = minimum edits to transform a[0..i-1] into b[0..j-1].',
      dpGrid: {
        rowLabels,
        colLabels,
        cells: dp.map((r) => [...r]),
        activeCell: [0, 0],
      },
    },
  ];

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const match = a[i - 1] === b[j - 1];
      let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (match ? 0 : 1));
      let transposition = false;
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        if (dp[i - 2][j - 2] + 1 < best) {
          best = dp[i - 2][j - 2] + 1;
          transposition = true;
        }
      }
      dp[i][j] = best;
      frames.push({
        step: frames.length,
        title: `dp[${i}][${j}] = ${best} ('${a[i - 1]}' vs '${b[j - 1]}')`,
        explanation: transposition
          ? `Adjacent transposition detected! Cost = dp[${i - 2}][${j - 2}] + 1 = ${best}.`
          : match
            ? `Characters match ('${a[i - 1]}'). Carry diagonal dp[${i - 1}][${j - 1}] = ${best}.`
            : `Mismatch: min(del=${dp[i - 1][j] + 1}, ins=${dp[i][j - 1] + 1}, sub=${dp[i - 1][j - 1] + 1}) = ${best}.`,
        activeLine: transposition ? 6 : match ? 4 : 5,
        invariantNote: `Optimal substructure holds for prefix ("${a.slice(0, i)}" → "${b.slice(0, j)}").`,
        dpGrid: {
          rowLabels,
          colLabels,
          cells: dp.map((r) => [...r]),
          activeCell: [i, j],
        },
      });
    }
  }
  return frames;
}

function buildRecursionFrames(topicId: string): VisualizerFrame[] {
  if (topicId === 'recursion-divide-conquer') {
    const exps = [10, 5, 2, 1, 0];
    return [
      {
        step: 0,
        title: 'Push Frame: fastPow(2, 10)',
        explanation: 'n = 10 is non-zero; halve exponent to 5 and pause this frame awaiting half = fastPow(2, 5).',
        activeLine: 3,
        invariantNote: 'Call stack grows logarithmically: O(log N) frames instead of O(N).',
        arrayValues: exps,
        pointers: { n: 0 },
        highlightIndices: [0],
        stackItems: ['fastPow(2, 10) [even]'],
      },
      {
        step: 1,
        title: 'Push Frame: fastPow(2, 5)',
        explanation: 'n = 5 is odd; halve exponent to 2 and remember to multiply by extra factor 2 on unwind.',
        activeLine: 3,
        invariantNote: 'Single recursive call per frame prevents exponential blowup.',
        arrayValues: exps,
        pointers: { n: 1 },
        highlightIndices: [0, 1],
        stackItems: ['fastPow(2, 10) [even]', 'fastPow(2, 5) [odd ×2]'],
      },
      {
        step: 2,
        title: 'Push Frames: fastPow(2, 2) → fastPow(2, 1) → Base (0)',
        explanation: 'Continue halving 2 → 1 → 0 until base case n === 0 returns 1 immediately.',
        activeLine: 2,
        invariantNote: 'Base case hit at depth 5 (log₂(10) + 1); stack unwind begins.',
        arrayValues: exps,
        pointers: { n: 4 },
        highlightIndices: [4],
        stackItems: [
          'fastPow(2, 10)',
          'fastPow(2, 5)',
          'fastPow(2, 2)',
          'fastPow(2, 1)',
          'fastPow(2, 0) → returns 1',
        ],
      },
      {
        step: 3,
        title: 'Unwind: n=1 → 2, n=2 → 4, n=5 → 4×4×2 = 32',
        explanation: 'Each returning frame squares its child half (and multiplies by 2 when n is odd).',
        activeLine: 4,
        invariantNote: 'Leap of faith combines child result in O(1) per frame.',
        arrayValues: [1024, 32, 4, 2, 1],
        pointers: { n: 1 },
        highlightIndices: [1, 2, 3],
        stackItems: ['fastPow(2, 10) [awaiting 32]', 'fastPow(2, 5) → 4·4·2 = 32'],
      },
      {
        step: 4,
        title: 'Final Unwind: fastPow(2, 10) = 32 × 32 = 1024',
        explanation: 'Root frame squares 32 to return 1024 in just 4 halving calls (O(log N) total).',
        activeLine: 4,
        invariantNote: 'Call stack completely empty; exact answer 1024 returned.',
        arrayValues: [1024, 32, 4, 2, 1],
        pointers: { n: 0 },
        highlightIndices: [0],
        stackItems: ['fastPow(2, 10) → 32·32 = 1024 ✓'],
      },
    ];
  }

  const nums = [1, 2, 3];
  const frames: VisualizerFrame[] = [
    {
      step: 0,
      title: 'Root Call: backtrack(index=0, path=[])',
      explanation:
        topicId === 'bit-manipulation'
          ? 'Explore 2^N subset masks from 000 to 111 using bit shifts.'
          : 'Enter decision tree at depth 0 with empty candidate path.',
      activeLine: 1,
      invariantNote: 'Each branch makes a choice, recurses, then undoes the choice (backtrack).',
      arrayValues: nums,
      pointers: { idx: 0 },
      stackItems: ['backtrack(0, [])'],
    },
    {
      step: 1,
      title: 'Choose 1 → Recurse backtrack(1, [1])',
      explanation: 'Push 1 onto path and descend to index 1.',
      activeLine: 3,
      invariantNote: 'Call stack depth = 2; active path = [1].',
      arrayValues: nums,
      pointers: { idx: 1 },
      highlightIndices: [0],
      stackItems: ['backtrack(0, [])', 'backtrack(1, [1])'],
    },
    {
      step: 2,
      title: 'Choose 2 → Recurse backtrack(2, [1, 2])',
      explanation: 'Push 2 onto path and descend to index 2.',
      activeLine: 3,
      invariantNote: 'Call stack depth = 3; active path = [1, 2].',
      arrayValues: nums,
      pointers: { idx: 2 },
      highlightIndices: [0, 1],
      stackItems: ['backtrack(0, [])', 'backtrack(1, [1])', 'backtrack(2, [1, 2])'],
    },
    {
      step: 3,
      title: 'Leaf Reached → Emit [1, 2, 3] & Pop',
      explanation: 'Record complete leaf solution [1, 2, 3], then pop 3 to restore [1, 2].',
      activeLine: 5,
      invariantNote: 'State restoration guarantees sibling branches remain uncorrupted.',
      arrayValues: nums,
      pointers: { idx: 2 },
      highlightIndices: [0, 1, 2],
      stackItems: ['backtrack(0, [])', 'backtrack(1, [1])', 'backtrack(2, [1, 2]) → pop()'],
    },
    {
      step: 4,
      title: 'Backtrack to Root & Explore Branch [2]',
      explanation: 'Unwind stack back to depth 1 and start next sibling branch with 2.',
      activeLine: 6,
      invariantNote: 'All 2^N subsets enumerated without duplicating intermediate arrays.',
      arrayValues: nums,
      pointers: { idx: 1 },
      highlightIndices: [1],
      stackItems: ['backtrack(0, [])', 'backtrack(2, [2])'],
    },
  ];
  return frames;
}

function buildNGramPipelineFrames(
  query: string,
  candidates: string[],
  topicId: string
): VisualizerFrame[] {
  const padded = `__${query.toLowerCase()}__`;
  const qGrams: string[] = [];
  for (let i = 0; i <= padded.length - 3; i++) {
    qGrams.push(padded.slice(i, i + 3));
  }
  const qSet = new Set(qGrams);
  const threshold = 0.3;
  const minD = Math.ceil(threshold * qSet.size);
  const maxD = Math.floor(qSet.size / threshold);

  const analyzed = candidates.map((title) => {
    const p = `__${title.toLowerCase()}__`;
    const gSet = new Set<string>();
    for (let i = 0; i <= p.length - 3; i++) gSet.add(p.slice(i, i + 3));
    let overlap = 0;
    for (const g of qSet) if (gSet.has(g)) overlap++;
    const jaccard = overlap / (qSet.size + gSet.size - overlap);
    const outOfBounds = gSet.size < minD || gSet.size > maxD;
    return { title, gramCount: gSet.size, overlap, jaccard, outOfBounds };
  });

  return [
    {
      step: 0,
      title: `1. Normalize & Slice Padded Trigrams ("${query}")`,
      explanation: `Pad query to "${padded}" and slide window n=3 to produce ${qGrams.length} boundary-protected trigrams.`,
      activeLine: 1,
      invariantNote: `|Q| = ${qSet.size} unique trigrams; edge typos protected by boundary markers.`,
      ngramState: {
        query,
        queryGrams: qGrams,
        activeGramIndex: 0,
        candidates: analyzed.map((c) => ({
          title: c.title,
          gramCount: c.gramCount,
          overlap: 0,
          score: 0,
          status: 'scanning',
          reason: 'Queued in inverted index',
        })),
      },
    },
    {
      step: 1,
      title: `2. O(1) Length Pruning Bounds [${minD} .. ${maxD}]`,
      explanation: `At Jaccard >= ${threshold}, any candidate with |D| < ${minD} or |D| > ${maxD} is mathematically impossible and rejected in O(1).`,
      activeLine: 2,
      invariantNote: `Formula: ceil(t*|Q|) <= |D| <= floor(|Q|/t) eliminates short/long noise immediately.`,
      ngramState: {
        query,
        queryGrams: qGrams,
        activeGramIndex: Math.min(2, qGrams.length - 1),
        candidates: analyzed.map((c) => ({
          title: c.title,
          gramCount: c.gramCount,
          overlap: 0,
          score: 0,
          status: c.outOfBounds ? 'pruned' : 'scanning',
          reason: c.outOfBounds
            ? `Pruned in O(1): |D|=${c.gramCount} outside [${minD}, ${maxD}]`
            : `Passes length bound (|D|=${c.gramCount})`,
        })),
      },
    },
    {
      step: 2,
      title: '3. Order Rare Trigrams First (Short Posting Lists)',
      explanation: `Sort query trigrams by ascending document frequency so the rarest grams intersect first, shrinking candidate IDs immediately.`,
      activeLine: 3,
      invariantNote: 'Intersecting smallest posting list first minimizes random memory jumps.',
      ngramState: {
        query,
        queryGrams: qGrams,
        activeGramIndex: Math.min(3, qGrams.length - 1),
        candidates: analyzed.map((c) => ({
          title: c.title,
          gramCount: c.gramCount,
          overlap: c.outOfBounds ? 0 : Math.max(0, Math.floor(c.overlap / 2)),
          score: 0,
          status: c.outOfBounds ? 'pruned' : 'scanning',
          reason: c.outOfBounds
            ? 'Skipped (length pruned)'
            : `Scanning rare posting list (partial overlap=${Math.floor(c.overlap / 2)})`,
        })),
      },
    },
    {
      step: 3,
      title: '4. Accumulate Exact |Q ∩ D| Posting-List Overlaps',
      explanation: `Traverse posting lists only for query trigrams to count exact |Q ∩ D| intersections without scanning the full catalog.`,
      activeLine: 5,
      invariantNote: 'Only documents sharing >= 1 trigram are ever touched.',
      ngramState: {
        query,
        queryGrams: qGrams,
        activeGramIndex: Math.min(5, qGrams.length - 1),
        candidates: analyzed.map((c) => ({
          title: c.title,
          gramCount: c.gramCount,
          overlap: c.outOfBounds ? 0 : c.overlap,
          score: c.outOfBounds ? 0 : Number(c.jaccard.toFixed(3)),
          status: c.outOfBounds || c.jaccard < threshold ? 'pruned' : 'kept',
          reason: c.outOfBounds
            ? 'Skipped (length pruned)'
            : c.jaccard >= threshold
              ? `Kept for Stage 2: Jaccard ${c.jaccard.toFixed(2)} >= ${threshold}`
              : `Pruned: Jaccard ${c.jaccard.toFixed(2)} < ${threshold}`,
        })),
      },
    },
    {
      step: 4,
      title: '5. Compute Exact Jaccard Score & Drop Below Threshold',
      explanation: `Compute |Q ∩ D| / (|Q| + |D| - |Q ∩ D|). Discard weak overlaps before spending CPU on edit-distance DP.`,
      activeLine: 6,
      invariantNote: `Survivor count: ${analyzed.filter((c) => !c.outOfBounds && c.jaccard >= threshold).length}/${analyzed.length} documents.`,
      ngramState: {
        query,
        queryGrams: qGrams,
        activeGramIndex: Math.max(0, qGrams.length - 2),
        candidates: analyzed.map((c) => ({
          title: c.title,
          gramCount: c.gramCount,
          overlap: c.outOfBounds ? 0 : c.overlap,
          score: c.outOfBounds ? 0 : Number(c.jaccard.toFixed(3)),
          status: !c.outOfBounds && c.jaccard >= threshold ? 'kept' : 'pruned',
          reason:
            !c.outOfBounds && c.jaccard >= threshold
              ? `Passed Stage 1 gate (${c.jaccard.toFixed(2)} >= ${threshold})`
              : 'Filtered out below Jaccard threshold',
        })),
      },
    },
    {
      step: 5,
      title:
        topicId === 'confident-fuzzy-reranking'
          ? '6. Stage-2 Damerau-Levenshtein + Jaro-Winkler Rerank'
          : '6. Emit High-Recall Candidate Set → Stage 2',
      explanation:
        'Top surviving candidates advance to banded edit-distance & prefix confidence reranking and Waterfall routing.',
      activeLine: 7,
      invariantNote: 'Two-stage Filter-and-Refine guarantees <20ms P99 latency at 10M scale.',
      ngramState: {
        query,
        queryGrams: qGrams,
        activeGramIndex: qGrams.length - 1,
        candidates: [...analyzed]
          .sort((a, b) => b.jaccard - a.jaccard)
          .map((c) => ({
            title: c.title,
            gramCount: c.gramCount,
            overlap: c.outOfBounds ? 0 : c.overlap,
            score: c.outOfBounds ? 0 : Number(c.jaccard.toFixed(3)),
            status: !c.outOfBounds && c.jaccard >= threshold ? 'reranked' : 'pruned',
            reason:
              !c.outOfBounds && c.jaccard >= threshold
                ? `Top Ranked Match (Score ${c.jaccard.toFixed(2)})`
                : 'Rejected before expensive DP',
          })),
      },
    },
  ];
}

function buildTreeGraphFrames(topicId: string): VisualizerFrame[] {
  if (topicId === 'trees-bst-nary') {
    const labels = ['1 (root)', '2 (L)', '3 (R)', '4 (LL)', '5 (LR)'];
    return [
      {
        step: 0,
        title: 'Enter dfs(1) — Postorder Diameter & Height',
        explanation: 'Push root node 1 onto the call stack. We cannot compute diameter at 1 until both subtrees report their heights.',
        activeLine: 1,
        invariantNote: 'Postorder computes children before parent: Left → Right → Combine.',
        arrayValues: labels,
        pointers: { node: 0 },
        highlightIndices: [0],
        stackItems: ['dfs(1)'],
      },
      {
        step: 1,
        title: 'Recurse Left: dfs(1) → dfs(2) → dfs(4)',
        explanation: 'Descend left edge to leaf node 4. Its left/right null calls return 0.',
        activeLine: 3,
        invariantNote: 'Call stack depth = 3 (bounded by tree height H).',
        arrayValues: labels,
        pointers: { node: 3 },
        highlightIndices: [0, 1, 3],
        stackItems: ['dfs(1)', 'dfs(2)', 'dfs(4)'],
      },
      {
        step: 2,
        title: 'Base Case at Leaf 4 → best=0, return height 1',
        explanation: 'At leaf 4: l=0, r=0 so best=max(0, 0)=0. Return 1 + max(0,0) = 1 to parent node 2.',
        activeLine: 5,
        invariantNote: 'Leaf height is 1; null child height is 0.',
        arrayValues: ['1', '2 (l=1)', '3', '4 → 1', '5'],
        pointers: { node: 3 },
        highlightIndices: [3],
        stackItems: ['dfs(1)', 'dfs(2) [l=1]'],
        mapEntries: [{ key: 'best', value: '0' }, { key: 'h(4)', value: '1', highlight: true }],
      },
      {
        step: 3,
        title: 'Visit Right Child of 2: dfs(5) returns height 1',
        explanation: 'Parent 2 explores leaf 5, which also returns height 1. Now node 2 has both l=1 and r=1.',
        activeLine: 3,
        invariantNote: 'Sibling subtree computed without mutating global height return.',
        arrayValues: ['1', '2 (l=1,r=1)', '3', '4 → 1', '5 → 1'],
        pointers: { node: 4 },
        highlightIndices: [1, 4],
        stackItems: ['dfs(1)', 'dfs(2) [l=1, r=1]'],
        mapEntries: [{ key: 'h(4)', value: '1' }, { key: 'h(5)', value: '1', highlight: true }],
      },
      {
        step: 4,
        title: 'Combine at Node 2: best = max(0, 1+1) = 2, return 2',
        explanation: 'Path 4→2→5 spans 2 edges (l+r=2). Update global best=2 and return height 1+max(1,1)=2 up to root.',
        activeLine: 4,
        invariantNote: 'Diameter splits into L+R; return value takes single branch 1+max(L,R).',
        arrayValues: ['1 (l=2)', '2 → h=2', '3', '4 → 1', '5 → 1'],
        pointers: { node: 1 },
        highlightIndices: [1, 3, 4],
        stackItems: ['dfs(1) [l=2]'],
        mapEntries: [{ key: 'best', value: '2', highlight: true }, { key: 'h(2)', value: '2', highlight: true }],
      },
      {
        step: 5,
        title: 'Visit Right Child of Root: dfs(3) returns height 1',
        explanation: 'Root descends to leaf 3 (l=0, r=0), returning height 1 to root node 1.',
        activeLine: 3,
        invariantNote: 'Every node visited exactly once -> O(N) total time.',
        arrayValues: ['1 (l=2,r=1)', '2 → h=2', '3 → h=1', '4 → 1', '5 → 1'],
        pointers: { node: 2 },
        highlightIndices: [2],
        stackItems: ['dfs(1) [l=2, r=1]'],
        mapEntries: [{ key: 'best', value: '2' }, { key: 'h(3)', value: '1', highlight: true }],
      },
      {
        step: 6,
        title: 'Root Combine: best = max(2, 2+1) = 3 (Done!)',
        explanation: 'Longest path is 4→2→1→3 with 3 edges (l+r = 2+1). Return height 3 and report diameter = 3.',
        activeLine: 4,
        invariantNote: 'Solved in O(N) time and O(H) recursion stack space.',
        arrayValues: ['1 → best=3', '2 → h=2', '3 → h=1', '4 → 1', '5 → 1'],
        pointers: { root: 0 },
        highlightIndices: [0, 1, 2, 3],
        stackItems: ['DONE · diameter = 3'],
        mapEntries: [{ key: 'best', value: '3', highlight: true }, { key: 'h(1)', value: '3' }],
      },
    ];
  }

  if (topicId === 'tries-radix') {
    const word = 'apple';
    const path = ['root', 'a', 'ap', 'app', 'appl', 'apple*'];
    const trieFrames: VisualizerFrame[] = [
      {
        step: 0,
        title: `Start Insert("${word}") at root`,
        explanation: 'Point cur = this.root. Shared prefixes reuse existing nodes in O(L) time independent of dictionary size N.',
        activeLine: 1,
        invariantNote: 'Node depth equals matched prefix length.',
        arrayValues: path,
        pointers: { cur: 0 },
        highlightIndices: [0],
        mapEntries: [],
      },
    ];
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      trieFrames.push({
        step: trieFrames.length,
        title: `Char '${ch}' — ${i < 2 ? 'Create Edge' : 'Allocate Next Prefix'} & Advance cur`,
        explanation: `Check cur.next.has('${ch}'). Missing edge created and linked to node "${path[i + 1]}". Move cur downward.`,
        activeLine: i % 2 === 0 ? 3 : 4,
        invariantNote: `Path so far spells "${word.slice(0, i + 1)}" (${i + 1}/${word.length} chars).`,
        arrayValues: path,
        pointers: { cur: i + 1 },
        highlightIndices: [i, i + 1],
        windowRange: [0, i + 1],
        mapEntries: Array.from({ length: i + 1 }, (_, k) => ({
          key: `${path[k]}.next['${word[k]}']`,
          value: `→ ${path[k + 1]}`,
          highlight: k === i,
        })),
      });
    }
    trieFrames.push({
      step: trieFrames.length,
      title: 'Mark Terminal Flag: cur.end = true ("apple*")',
      explanation: `Loop finishes at node "${word}". Set cur.end = true so searches distinguish full word "apple" from prefix "app".`,
      activeLine: 6,
      invariantNote: 'Insert/Search/StartsWith all run in O(L) time regardless of total words stored.',
      arrayValues: path,
      pointers: { end: 5 },
      highlightIndices: [5],
      windowRange: [0, 5],
      mapEntries: [
        { key: 'apple.end', value: 'true ✓', highlight: true },
        { key: 'app.end', value: 'false (prefix only)' },
      ],
    });
    return trieFrames;
  }

  if (topicId === 'graphs-traversal-dsu') {
    // Kahn's topological sort on 5-node DAG: 0->2, 1->2, 1->3, 2->4, 3->4
    return [
      {
        step: 0,
        title: 'Seed Indegree=0 Queue: [0, 1]',
        explanation: 'DAG edges: 0→2, 1→2, 1→3, 2→4, 3→4. Compute indegree[] = [0, 0, 2, 1, 2]. Push nodes 0 and 1.',
        activeLine: 1,
        invariantNote: 'Queue holds only nodes with all prerequisites already satisfied.',
        arrayValues: ['0(in:0)', '1(in:0)', '2(in:2)', '3(in:1)', '4(in:2)'],
        pointers: { qHead: 0 },
        highlightIndices: [0, 1],
        stackItems: ['q: [0, 1]', 'order: []'],
      },
      {
        step: 1,
        title: 'Pop u=0 → Relax 0→2 (indegree[2]: 2 → 1)',
        explanation: 'Emit 0 to order. Decrement indegree[2] from 2 to 1; node 2 still waits for prerequisite 1.',
        activeLine: 4,
        invariantNote: 'Each edge is relaxed exactly once across the entire BFS.',
        arrayValues: ['0 ✓', '1(in:0)', '2(in:1)', '3(in:1)', '4(in:2)'],
        pointers: { u: 0, v: 2 },
        highlightIndices: [0, 2],
        stackItems: ['q: [1]', 'order: [0]'],
      },
      {
        step: 2,
        title: 'Pop u=1 → Relax 1→2 & 1→3 (Both hit 0!)',
        explanation: 'Emit 1. Decrement indegree[2]→0 and indegree[3]→0; push both 2 and 3 onto the ready queue.',
        activeLine: 4,
        invariantNote: 'Unlocked frontier expands monotonically layer by layer.',
        arrayValues: ['0 ✓', '1 ✓', '2(in:0)', '3(in:0)', '4(in:2)'],
        pointers: { u: 1 },
        highlightIndices: [1, 2, 3],
        stackItems: ['q: [2, 3]', 'order: [0, 1]'],
      },
      {
        step: 3,
        title: 'Pop u=2 → Relax 2→4 (indegree[4]: 2 → 1)',
        explanation: 'Emit 2. Decrement indegree[4] from 2 to 1; node 4 still awaits prerequisite 3.',
        activeLine: 4,
        invariantNote: 'Every prerequisite of 2 appeared strictly before 2 in order.',
        arrayValues: ['0 ✓', '1 ✓', '2 ✓', '3(in:0)', '4(in:1)'],
        pointers: { u: 2, v: 4 },
        highlightIndices: [2, 4],
        stackItems: ['q: [3]', 'order: [0, 1, 2]'],
      },
      {
        step: 4,
        title: 'Pop u=3 → Relax 3→4 (indegree[4]: 1 → 0)',
        explanation: 'Emit 3. Decrement indegree[4]→0 and push final sink node 4 into the queue.',
        activeLine: 4,
        invariantNote: 'If a cycle existed, its members would never hit indegree 0.',
        arrayValues: ['0 ✓', '1 ✓', '2 ✓', '3 ✓', '4(in:0)'],
        pointers: { u: 3, v: 4 },
        highlightIndices: [3, 4],
        stackItems: ['q: [4]', 'order: [0, 1, 2, 3]'],
      },
      {
        step: 5,
        title: 'Pop u=4 & Verify order.length === n (5 === 5)',
        explanation: 'Emit 4. Queue is empty and all 5 nodes were scheduled -> graph is a valid DAG with order [0, 1, 2, 3, 4].',
        activeLine: 6,
        invariantNote: 'O(V + E) time, O(V) queue & indegree space; cycle detected if length < n.',
        arrayValues: ['0 ✓', '1 ✓', '2 ✓', '3 ✓', '4 ✓'],
        pointers: { done: 4 },
        highlightIndices: [0, 1, 2, 3, 4],
        stackItems: ['q: []', 'order: [0, 1, 2, 3, 4] ✓'],
      },
    ];
  }

  if (topicId === 'segment-fenwick-trees') {
    // Query sum over [ql=1, qr=3] on array [3, 4, 5, 6]
    const tree = ['[0..3]=18', '[0..1]=7', '[2..3]=11', '[0]=3', '[1]=4', '[2]=5', '[3]=6'];
    return [
      {
        step: 0,
        title: 'Call query(node=1, [0..3], target=[1..3])',
        explanation: 'Base array is [3, 4, 5, 6]. Root node covers [0..3]=18, which partially overlaps query [1..3] — split in half.',
        activeLine: 4,
        invariantNote: 'Every node stores the exact sum of its dyadic interval [l..r].',
        arrayValues: tree,
        pointers: { cur: 0 },
        highlightIndices: [0],
        stackItems: ['query([0..3])'],
      },
      {
        step: 1,
        title: 'Recurse Left Child: query(2, [0..1], [1..3])',
        explanation: 'Left interval [0..1]=7 partially overlaps [1..3]. Split mid=0 into leaves [0..0] and [1..1].',
        activeLine: 5,
        invariantNote: 'Only boundary intervals ever split; interior intervals return immediately.',
        arrayValues: tree,
        pointers: { cur: 1 },
        highlightIndices: [1],
        stackItems: ['query([0..3])', 'query([0..1])'],
      },
      {
        step: 2,
        title: 'Leaf [0..0] Disjoint from [1..3] → Return 0',
        explanation: 'Because qr < l or r < ql (0 < 1), skip branch completely in O(1) and return identity element 0.',
        activeLine: 2,
        invariantNote: 'Identity element (0 for sum, +∞ for min) leaves aggregate unchanged.',
        arrayValues: tree,
        pointers: { cur: 3 },
        highlightIndices: [3],
        stackItems: ['query([0..3])', 'query([0..1])', '[0] → 0'],
        mapEntries: [{ key: '[0]', value: '0 (skip)', highlight: true }],
      },
      {
        step: 3,
        title: 'Leaf [1..1] Fully Covered → Return tree[5] = 4',
        explanation: 'Because ql <= l && r <= qr (1 <= 1 <= 3), return cached leaf value 4 immediately.',
        activeLine: 3,
        invariantNote: 'Total visited nodes per level is at most 4 -> O(log N) query.',
        arrayValues: tree,
        pointers: { cur: 4 },
        highlightIndices: [4],
        stackItems: ['query([0..3])', 'query([0..1]) → 0+4=4'],
        mapEntries: [{ key: '[0]', value: '0' }, { key: '[1]', value: '4 ✓', highlight: true }],
      },
      {
        step: 4,
        title: 'Right Child [2..3] Fully Covered → Return 11!',
        explanation: 'No need to descend to [2] and [3]! Since 1 <= 2 and 3 <= 3, return cached sum tree[3] = 11 directly.',
        activeLine: 3,
        invariantNote: 'Precomputed node covers entire sub-range in O(1).',
        arrayValues: tree,
        pointers: { cur: 2 },
        highlightIndices: [2],
        stackItems: ['query([0..3]) [L=4, R=11]'],
        mapEntries: [
          { key: '[1]', value: '4' },
          { key: '[2..3]', value: '11 ✓', highlight: true },
        ],
      },
      {
        step: 5,
        title: 'Combine at Root: 4 + 11 = 15 (O(log N) Done!)',
        explanation: 'Sum of arr[1..3] = 4 + 5 + 6 = 15 returned by combining just 2 covered nodes instead of scanning linearly.',
        activeLine: 5,
        invariantNote: 'Both point update and range query execute in O(log N) worst-case time.',
        arrayValues: tree,
        pointers: { cur: 0 },
        highlightIndices: [0, 2, 4],
        stackItems: ['RETURN 4 + 11 = 15 ✓'],
        mapEntries: [{ key: 'sum[1..3]', value: '15 ✓', highlight: true }],
      },
    ];
  }

  const nodes = ['Node 0', 'Node 1', 'Node 2', 'Node 3', 'Node 4', 'Node 5'];
  return [
    {
      step: 0,
      title: 'Initialize Frontier / Root State',
      explanation: 'Seed traversal queue or root node with initial state and visited guard.',
      activeLine: 1,
      invariantNote: 'Visited tracking guarantees O(V + E) or O(log N) work without infinite cycles.',
      arrayValues: nodes,
      pointers: { cur: 0 },
      highlightIndices: [0],
      stackItems: [nodes[0]],
    },
    {
      step: 1,
      title: 'Expand Immediate Neighbors of Node 0',
      explanation: 'Inspect outgoing edges of Node 0 and push unvisited children onto the frontier.',
      activeLine: 3,
      invariantNote: 'Frontier advances monotonically by level.',
      arrayValues: nodes,
      pointers: { cur: 1 },
      highlightIndices: [0, 1, 2],
      stackItems: [nodes[1], nodes[2]],
    },
    {
      step: 2,
      title: 'Process Node 1 & Discover Node 3',
      explanation: 'Pop Node 1 from frontier, mark complete, and enqueue unvisited neighbor Node 3.',
      activeLine: 4,
      invariantNote: 'Every node enters the frontier at most once.',
      arrayValues: nodes,
      pointers: { cur: 3 },
      highlightIndices: [1, 3],
      stackItems: [nodes[2], nodes[3]],
    },
    {
      step: 3,
      title: 'Process Node 2 & Discover Node 4',
      explanation: 'Pop Node 2 and push its neighbor Node 4 onto the queue.',
      activeLine: 4,
      invariantNote: 'FIFO queue guarantees shortest hop distance in unweighted graphs.',
      arrayValues: nodes,
      pointers: { cur: 4 },
      highlightIndices: [2, 4],
      stackItems: [nodes[3], nodes[4]],
    },
    {
      step: 4,
      title: 'Process Node 3 & Discover Sink Node 5',
      explanation: 'Advance to depth 2 and discover final reachable node.',
      activeLine: 4,
      invariantNote: 'No cycle can revisit already marked vertices.',
      arrayValues: nodes,
      pointers: { cur: 5 },
      highlightIndices: [3, 5],
      stackItems: [nodes[4], nodes[5]],
    },
    {
      step: 5,
      title: 'Frontier Empty — Traversal Complete',
      explanation: 'All reachable vertices processed cleanly inside O(V + E) time budget.',
      activeLine: 5,
      invariantNote: 'Visited count equals reachable component size.',
      arrayValues: nodes,
      pointers: { done: 5 },
      highlightIndices: [0, 1, 2, 3, 4, 5],
      stackItems: ['DONE (6/6 visited)'],
    },
  ];
}
