// Bounded interview instances. Every displayed answer must agree with a second, simpler solver.
interface Sample {
  prompt: string;
  answer: number;
  reference: number;
  trace: string[];
}
type Random = (upper: number) => number;
type Lab = {
  topic: string;
  title: string;
  signal: string;
  cost: string;
  trap: string;
  solve: (random: Random) => Sample;
};

function intervals(random: Random): Sample {
  const jobs = Array.from({ length: 6 }, () => {
    const start = random(9);
    return [start, start + 1 + random(5), 1 + random(15)];
  }).sort((a, b) => a[1] - b[1]);
  const dp = [0],
    trace: string[] = [];
  jobs.forEach(([start, end, pay], i) => {
    let lo = 0,
      hi = i;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (jobs[mid][1] <= start) lo = mid + 1;
      else hi = mid;
    }
    dp.push(Math.max(dp[i], pay + dp[lo]));
    trace.push(
      'Job ' +
        (i + 1) +
        ' ends at ' +
        end +
        '. Skip for ' +
        dp[i] +
        ' or take ' +
        pay +
        ' + best of first ' +
        lo +
        ' jobs = ' +
        (pay + dp[lo]) +
        '. Best ' +
        dp[i + 1] +
        '.',
    );
  });
  let reference = 0;
  for (let mask = 0; mask < 1 << jobs.length; mask++) {
    const chosen = jobs.filter((_, i) => mask & (1 << i));
    if (chosen.every(([s], i) => i === 0 || chosen[i - 1][1] <= s))
      reference = Math.max(
        reference,
        chosen.reduce((sum, j) => sum + j[2], 0),
      );
  }
  return {
    answer: dp[jobs.length],
    reference,
    trace,
    prompt:
      'A courier can take non-overlapping jobs [start, end, pay]. A new job may start exactly when another ends. Find the maximum total pay for ' +
      JSON.stringify(jobs) +
      '.',
  };
}

function signedWindow(random: Random): Sample {
  const a = [random(5), -1 - random(4), ...Array.from({ length: 5 }, () => random(10) - 4)];
  const k = 3 + random(7),
    prefix = [0],
    q: number[] = [],
    trace: string[] = [];
  let head = 0,
    best = Infinity,
    brute = Infinity;
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x);
  prefix.forEach((sum, i) => {
    while (head < q.length && sum - prefix[q[head]] >= k) best = Math.min(best, i - q[head++]);
    while (q.length > head && prefix[q[q.length - 1]] >= sum) q.pop();
    q.push(i);
    trace.push(
      'Prefix ' +
        i +
        ' = ' +
        sum +
        '. Candidate indices [' +
        q.slice(head).join(', ') +
        ']. Shortest so far ' +
        (best === Infinity ? 'none' : best) +
        '.',
    );
  });
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j <= a.length; j++)
      if (a.slice(i, j).reduce((x, y) => x + y, 0) >= k) brute = Math.min(brute, j - i);
  return {
    answer: best === Infinity ? -1 : best,
    reference: brute === Infinity ? -1 : brute,
    trace,
    prompt:
      'Find the shortest nonempty contiguous slice of ' +
      JSON.stringify(a) +
      ' with sum at least ' +
      k +
      '. Give its length or −1 if impossible.',
  };
}

function substrings(random: Random): Sample {
  const s = Array.from({ length: 7 }, () => 'abc'[random(3)]).join('');
  const states = [{ len: 0, link: -1, next: new Map<string, number>() }],
    trace: string[] = [];
  let last = 0,
    answer = 0;
  for (const ch of s) {
    const cur = states.length;
    states.push({ len: states[last].len + 1, link: 0, next: new Map() });
    let p = last,
      cloned = false;
    while (p >= 0 && !states[p].next.has(ch)) {
      states[p].next.set(ch, cur);
      p = states[p].link;
    }
    if (p >= 0) {
      const target = states[p].next.get(ch)!;
      if (states[p].len + 1 === states[target].len) states[cur].link = target;
      else {
        const clone = states.length;
        states.push({
          len: states[p].len + 1,
          link: states[target].link,
          next: new Map(states[target].next),
        });
        while (p >= 0 && states[p].next.get(ch) === target) {
          states[p].next.set(ch, clone);
          p = states[p].link;
        }
        states[cur].link = states[target].link = clone;
        cloned = true;
      }
    }
    last = cur;
    const parent = states[states[cur].link].len;
    answer += states[cur].len - parent;
    trace.push(
      'Append ' +
        ch +
        (cloned ? ' and split a state' : '') +
        '. Add ' +
        states[cur].len +
        ' − ' +
        parent +
        ' new suffixes. Total ' +
        answer +
        '.',
    );
  }
  const set = new Set<string>();
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) set.add(s.slice(i, j));
  return {
    prompt:
      'How many distinct nonempty contiguous substrings occur in “' + s + '”? Count repeated text only once.',
    answer,
    reference: set.size,
    trace,
  };
}

function mergeCost(random: Random): Sample {
  const a = Array.from({ length: 5 }, () => random(9)),
    n = a.length;
  const dp = a.map(() => a.map(() => 0)),
    opt = a.map(() => a.map((_, i) => i)),
    prefix = [0],
    trace: string[] = [];
  for (const x of a) prefix.push(prefix[prefix.length - 1] + x);
  for (let len = 2; len <= n; len++)
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1,
        lo = opt[i][j - 1],
        hi = Math.min(j - 1, opt[i + 1][j]);
      dp[i][j] = Infinity;
      for (let k = lo; k <= hi; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + prefix[j + 1] - prefix[i];
        if (cost <= dp[i][j]) {
          dp[i][j] = cost;
          opt[i][j] = k;
        }
      }
      trace.push(
        'Piles ' +
          i +
          '…' +
          j +
          '. Search splits ' +
          lo +
          '…' +
          hi +
          '. Last split after ' +
          opt[i][j] +
          ', cost ' +
          dp[i][j] +
          '.',
      );
    }
  function enumerate(piles: number[]): number {
    if (piles.length === 1) return 0;
    return Math.min(
      ...piles.slice(1).map((x, i) => {
        const sum = x + piles[i];
        return sum + enumerate([...piles.slice(0, i), sum, ...piles.slice(i + 2)]);
      }),
    );
  }
  return {
    prompt:
      'Merging two adjacent piles costs their sum and replaces them by that sum. Find the minimum total cost for ' +
      JSON.stringify(a) +
      '.',
    answer: dp[0][n - 1],
    reference: enumerate(a),
    trace,
  };
}

function rollback(random: Random): Sample {
  const edges = Array.from({ length: 6 }, () => [random(5), random(5)]);
  const keep = 1 + random(4),
    parent = [0, 1, 2, 3, 4],
    size = parent.map(() => 1),
    history: number[] = [],
    trace: string[] = [];
  function root(i: number) {
    while (i !== parent[i]) i = parent[i];
    return i;
  }
  let mark = 0;
  edges.forEach(([x, y], i) => {
    let u = root(x),
      v = root(y);
    if (size[u] > size[v]) [u, v] = [v, u];
    if (u !== v) {
      history.push(u);
      parent[u] = v;
      size[v] += size[u];
    }
    if (i + 1 === keep) mark = history.length;
    trace.push(
      'Connect ' +
        x +
        ' and ' +
        y +
        '. ' +
        (u === v ? 'Already connected. ' : '') +
        'History size ' +
        history.length +
        (i + 1 === keep ? ' · checkpoint' : '') +
        '.',
    );
  });
  while (history.length > mark) {
    const u = history.pop()!;
    size[parent[u]] -= size[u];
    parent[u] = u;
    trace.push('Restore root ' + u + '. Components ' + (5 - history.length) + '.');
  }
  const seen = new Set<number>();
  function visit(u: number) {
    if (seen.has(u)) return;
    seen.add(u);
    for (const [x, y] of edges.slice(0, keep)) {
      if (x === u) visit(y);
      if (y === u) visit(x);
    }
  }
  let reference = 0;
  for (let v = 0; v < 5; v++)
    if (!seen.has(v)) {
      visit(v);
      reference++;
    }
  return {
    prompt:
      'Vertices 0…4 start isolated. Add undirected edges ' +
      JSON.stringify(edges) +
      '. Roll back to immediately after the first ' +
      keep +
      ' edge operations. How many components remain?',
    answer: 5 - history.length,
    reference,
    trace,
  };
}

function xorPair(random: Random): Sample {
  const a = Array.from({ length: 6 }, () => random(32)),
    trace: string[] = [];
  const nodes: number[][] = [[]];
  let answer = 0,
    reference = 0;
  a.forEach((x, i) => {
    let node = 0,
      score = 0;
    if (i) {
      for (let bit = 4; bit >= 0; bit--) {
        const b = (x >> bit) & 1;
        if (nodes[node][1 - b] !== undefined) {
          score |= 1 << bit;
          node = nodes[node][1 - b];
        } else node = nodes[node][b];
      }
      answer = Math.max(answer, score);
      trace.push(x + ' pairs with ' + (x ^ score) + ' for ' + score + '. Best ' + answer + '.');
    }
    node = 0;
    for (let bit = 4; bit >= 0; bit--) {
      const b = (x >> bit) & 1;
      node = nodes[node][b] ??= nodes.push([]) - 1;
    }
  });
  for (let i = 0; i < a.length; i++) for (let j = 0; j < i; j++) reference = Math.max(reference, a[i] ^ a[j]);
  return {
    prompt:
      'Choose two different indices in ' +
      JSON.stringify(a) +
      ' to maximize bitwise XOR. Enter the maximum value.',
    answer,
    reference,
    trace,
  };
}

export const labs: Lab[] = [
  {
    topic: 'algo:dynamic-programming',
    title: 'Weighted interval scheduling',
    signal:
      'Sort by finish time. Binary search for the compatible prefix and compare taking a job against skipping it.',
    cost: 'O(n log n) time and O(n) space',
    trap: 'Earliest finish maximizes count for unweighted jobs. A single high-paying job can beat several short jobs.',
    solve: intervals,
  },
  {
    topic: 'algo:monotonic-deque',
    title: 'Shortest signed subarray',
    signal:
      'Keep increasing prefix sums. A later lower prefix dominates an earlier higher one. Remove valid starts from the front after measuring them.',
    cost: 'O(n) time and O(n) space',
    trap: 'A negative entry breaks the usual monotonic sliding sum. For [1,−1,5] and target 5 the answer is 1.',
    solve: signedWindow,
  },
  {
    topic: 'algo:suffix-array-lcp',
    title: 'Suffix automaton',
    signal:
      'Group substrings by ending positions. The newest state adds lengths above its suffix link length up to its longest suffix.',
    cost: 'O(n) time and space for a fixed alphabet',
    trap: 'Count distinct substrings, not occurrences. For aaa the three answers are a, aa and aaa.',
    solve: substrings,
  },
  {
    topic: 'algo:divide-conquer-dp',
    title: 'Knuth optimization',
    signal:
      'For nonnegative pile sums, optimal split points satisfy opt[i,j−1] ≤ opt[i,j] ≤ opt[i+1,j]. Search only that range.',
    cost: 'O(n²) time and O(n²) space',
    trap: 'The split bounds require a monotonic cost and the quadrangle inequality. Do not reuse them for arbitrary interval costs.',
    solve: mergeCost,
  },
  {
    topic: 'algo:union-find-dsu',
    title: 'Rollback union-find',
    signal:
      'Save the history size at each checkpoint. Log successful unions by size and undo them in reverse order.',
    cost: 'O(log n) root lookup and O(1) per restored merge',
    trap: 'Path compression would change extra parent links. A redundant edge does not create a merge to undo.',
    solve: rollback,
  },
  {
    topic: 'algo:bit-manipulation',
    title: 'Maximum XOR with a binary trie',
    signal:
      'Query earlier numbers before inserting. Prefer the opposite bit from most to least significant because one higher bit outweighs all lower bits.',
    cost: 'O(nw) time and space for w-bit keys',
    trap: 'The example uses unsigned five-bit keys. Signed ordering needs a separate treatment of the sign bit.',
    solve: xorPair,
  },
];
export function sample(lab: Lab, seed: number) {
  let state = seed + 17;
  const result = lab.solve((upper) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * upper);
  });
  return result.answer === result.reference && Number.isSafeInteger(result.answer) ? result : null;
}
