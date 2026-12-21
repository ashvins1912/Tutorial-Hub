import { deck } from '../data/interviewDeck';

export type Sample = { input: string; expected: number; faulty: number; reference: number; steps: Step[] };
type Step = [question: string, result: number, reason: string];
type Mission = {
  title: string;
  topic: string;
  task: string;
  bug: string;
  rule: string;
  cost: string;
  cases: (x: number) => Sample[];
};
function result(input: string, faulty: number, reference: number, steps: Step[]): Sample {
  return { input, expected: steps[steps.length - 1][1], faulty, reference, steps };
}
const list = (a: number[]) => '[' + a.join(', ') + ']';
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

export const missions: Mission[] = [
  {
    title: 'Frequency maps',
    topic: 'pattern:hashmap-hashset-lookup',
    task: 'Count pairs of equal values at distinct indices i < j.',
    bug: 'Add just one pair whenever the value has appeared before.',
    rule: 'Each new copy pairs with every earlier copy. Look up the count before incrementing it.',
    cost: 'Expected O(n) time, O(n) space',
    cases: (x) =>
      [
        [x, x + 1, x, x],
        [x, x + 1, x, x + 1],
        [x, x, x + 1, x + 2],
      ].map((a) => {
        const seen = new Map<number, number>();
        let pairs = 0,
          wrong = 0;
        const steps: Step[] = a.map((v, i) => {
          const count = seen.get(v) ?? 0;
          pairs += count;
          if (count) wrong++;
          seen.set(v, count + 1);
          return [
            `Pairs after the first ${i + 1} items?`,
            pairs,
            `${v} has ${count} earlier copies. Add ${count}.`,
          ];
        });
        return result(
          list(a),
          wrong,
          a.flatMap((v, i) => a.slice(i + 1).filter((w) => w === v)).length,
          steps,
        );
      }),
  },
  {
    title: 'Pairing passengers',
    topic: 'pattern:two-pointers-opposite-ends',
    task: 'Use as few boats as possible. Each seats at most two people within the weight limit.',
    bug: 'Try the two heaviest first. If they do not fit together, send the heaviest alone.',
    rule: 'Try the lightest partner for the heaviest. When even this pair fails the heavy passenger must travel alone.',
    cost: 'O(n log n) with sorting, O(1) scan space',
    cases: (x) => {
      const cap = x + 6;
      function optimum(a: number[]): number {
        if (!a.length) return 0;
        const rest = a.slice(1);
        return (
          1 +
          Math.min(
            optimum(rest),
            ...rest.flatMap((v, i) => (v + a[0] <= cap ? [optimum(rest.filter((_, j) => j !== i))] : [])),
          )
        );
      }
      return [
        [1, 2, cap - 2, cap - 1],
        [1, 2, 3, 4],
        [2, 3, cap, cap],
      ].map((a) => {
        let lo = 0,
          hi = a.length - 1,
          boats = 0,
          wrong = 0;
        const steps: Step[] = [];
        while (lo <= hi) {
          const heavy = a[hi--],
            light = a[lo],
            pair = lo <= hi && heavy + light <= cap;
          if (pair) lo++;
          steps.push([
            `People still waiting after boat ${++boats}?`,
            hi - lo + 1,
            pair ? `Pair ${light} with ${heavy}.` : `Send ${heavy} alone.`,
          ]);
        }
        for (let j = a.length - 1; j >= 0; j--) {
          wrong++;
          if (j > 0 && a[j] + a[j - 1] <= cap) j--;
        }
        steps.push(['Total boats?', boats, 'Count the departures.']);
        return result(list(a) + ' · limit ' + cap, wrong, optimum(a), steps);
      });
    },
  },
  {
    title: 'Signed prefix sums',
    topic: 'algo:prefix-sum-hash',
    task: 'Count nonempty contiguous slices with sum zero.',
    bug: 'Start with an empty frequency map instead of recording the balance before the first item.',
    rule: 'Equal prefix balances enclose a zero-sum slice. Count the initial balance once.',
    cost: 'Expected O(n) time, O(n) space',
    cases: (x) =>
      [
        [x, -x, x, -x],
        [x, 1, -1, x],
        [x, -x - 1, 1 + x, 1],
      ].map((a) => {
        let total = 0,
          answer = 0,
          wrong = 0;
        const seen = new Map([[0, 1]]);
        const steps: Step[] = a.map((v, i) => {
          total += v;
          const count = seen.get(total) ?? 0;
          answer += count;
          wrong += count - Number(total === 0);
          seen.set(total, count + 1);
          return [
            `Zero-sum slices in the first ${i + 1} entries?`,
            answer,
            `Balance ${total} has appeared ${count} times before.`,
          ];
        });
        const brute = a.flatMap((_, i) =>
          a.slice(i).filter((_, j) => sum(a.slice(i, i + j + 1)) === 0),
        ).length;
        return result(list(a), wrong, brute, steps);
      }),
  },
  {
    title: 'Interval boundaries',
    topic: 'algo:sweep-line-events',
    task: 'Find peak simultaneous occupancy. Each visit includes arrival and excludes departure.',
    bug: 'Count arrivals before departures at the same time.',
    rule: 'Remove departures first at each timestamp. A released seat can immediately be reused.',
    cost: 'O(n log n) time, O(n) space',
    cases: (x) =>
      [
        [
          [x, x + 2],
          [x + 1, x + 3],
          [x + 2, x + 4],
        ],
        [
          [x, x + 3],
          [x + 1, x + 4],
          [x + 2, x + 5],
        ],
        [
          [x, x + 1],
          [x + 2, x + 3],
          [x + 4, x + 5],
        ],
      ].map((a) => {
        const times = [...new Set(a.flat())].sort((a, b) => a - b);
        let active = 0,
          peak = 0,
          wrong = 0;
        const steps: Step[] = [];
        for (const t of times) {
          const enter = a.filter((v) => v[0] === t).length,
            leave = a.filter((v) => v[1] === t).length;
          wrong = Math.max(wrong, active + enter);
          active += enter - leave;
          peak = Math.max(peak, active);
          steps.push([
            `People present just after events at ${t}?`,
            active,
            `Remove ${leave}, then add ${enter}.`,
          ]);
        }
        steps.push(['Peak occupancy?', peak, 'Take the maximum across event times.']);
        return result(
          a.map(([l, r]) => '[' + l + ', ' + r + ')').join(' '),
          wrong,
          Math.max(...times.map((t) => a.filter(([l, r]) => l <= t && t < r).length)),
          steps,
        );
      }),
  },
  {
    title: 'Monotonic stacks',
    topic: 'pattern:monotonic-stack',
    task: 'Return the one-based position of the nearest strictly smaller value left of the last entry. Use 0 if absent.',
    bug: 'Pop only larger values and allow an equal value to remain on top.',
    rule: 'Pop while the top is greater than or equal to the current value. Store indices to recover positions.',
    cost: 'O(n) time and space',
    cases: (x) =>
      [
        [x, x + 2, x + 3, x + 2],
        [x + 2, x, x + 3, x + 1],
        [x + 3, x + 2, x + 1, x],
      ].map((a) => {
        const stack: number[] = [],
          buggy: number[] = [];
        let wrong = 0;
        const steps: Step[] = a.map((v, i) => {
          while (stack.length && a[stack[stack.length - 1]] >= v) stack.pop();
          while (buggy.length && a[buggy[buggy.length - 1]] > v) buggy.pop();
          wrong = (buggy[buggy.length - 1] ?? -1) + 1;
          const pos = (stack[stack.length - 1] ?? -1) + 1;
          stack.push(i);
          buggy.push(i);
          return [
            `Nearest smaller position before position ${i + 1}?`,
            pos,
            'Remaining stack positions after insertion ' + list(stack.map((j) => j + 1)) + '.',
          ];
        });
        let ref = a.length - 2;
        while (ref >= 0 && a[ref] >= a[a.length - 1]) ref--;
        return result(list(a), wrong, ref + 1, steps);
      }),
  },
  {
    title: 'Search on the answer',
    topic: 'pattern:binary-search-on-answer',
    task: 'Two machines start at time zero. Each produces one unit per full cycle. Find the first whole time reaching the target.',
    bug: 'Use the fastest machine alone to compute completion time.',
    rule: 'Add completed cycles from both machines. If a midpoint works, retain it as a possible first feasible time.',
    cost: 'O(m log(1 + upper bound)) time for m machines, O(1) extra space',
    cases: (x) =>
      [
        [x, x + 1, 4],
        [x, 5 * x, 3],
        [x, x + 1, 1],
      ].map(([a, b, target]) => {
        let l = 0,
          h = a * target,
          ref = 0;
        const steps: Step[] = [];
        while (l < h) {
          const mid = Math.floor((l + h) / 2),
            count = Math.floor(mid / a) + Math.floor(mid / b);
          steps.push([
            `Search [${l}, ${h}]. Units completed by time ${mid}?`,
            count,
            `Add ${Math.floor(mid / a)} and ${Math.floor(mid / b)}. ${count >= target ? 'Retain this upper bound.' : 'Discard this midpoint and lower times.'}`,
          ]);
          if (count >= target) h = mid;
          else l = mid + 1;
        }
        let made = 0;
        while (made < target) {
          ref++;
          made += Number(ref % a === 0) + Number(ref % b === 0);
        }
        steps.push(['Earliest time?', l, 'The lower and upper bounds meet.']);
        return result(`Cycles ${a}, ${b} · target ${target}`, a * target, ref, steps);
      }),
  },
  {
    title: 'Ordered counting',
    topic: 'pattern:dynamic-programming',
    task: 'Count ordered sequences of positive coins totaling the target. Coin types are reusable.',
    bug: 'Process coin types in the outer loop and totals upward in the inner loop.',
    rule: 'Choose the final coin for each total. Reversing the loop order groups permutations into a single multiset.',
    cost: 'O(types × target) time, O(target) space',
    cases: (x) => {
      const b = 2 + (x % 4);
      return [
        [1, b, b + 1],
        [1, b, b],
        [b, b + 1, b * 2],
      ].map(([a, b, t]) => {
        const dp = [1],
          other = [1, ...Array<number>(t).fill(0)],
          steps: Step[] = [];
        for (let i = 1; i <= t; i++) {
          dp[i] = (dp[i - a] ?? 0) + (dp[i - b] ?? 0);
          steps.push([
            `Sequences totaling ${i}?`,
            dp[i],
            `End with ${a} or ${b}. Add ${dp[i - a] ?? 0} and ${dp[i - b] ?? 0}.`,
          ]);
        }
        for (const c of [a, b]) for (let i = c; i <= t; i++) other[i] += other[i - c];
        function count(n: number): number {
          return n < 0 ? 0 : n === 0 ? 1 : count(n - a) + count(n - b);
        }
        return result(`Coins ${a}, ${b} · target ${t}`, other[t], count(t), steps);
      });
    },
  },
  {
    title: 'Weighted paths',
    topic: 'algo:dijkstra-shortest-path',
    task: 'Find the cheapest directed route from A to D. These are the only four edges.',
    bug: 'Freeze the cost to B when it is first discovered directly from A.',
    rule: 'A tentative distance can improve. Settle a vertex when its minimum current distance is removed from the heap for nonnegative costs.',
    cost: 'General sparse graph with indexed heap O((V + E) log V) time, O(V) extra space',
    cases: (x) =>
      [
        [x + 5, 1, x, 2],
        [x + 1, 1, x + 3, 2],
        [x + 2, 2, x, 3],
      ].map(([ab, ac, cb, bd]) => {
        const bestB = Math.min(ab, ac + cb);
        return result(
          `A→B ${ab}, A→C ${ac}, C→B ${cb}, B→D ${bd}`,
          ab + bd,
          Math.min(ab + bd, ac + cb + bd),
          [
            ['Tentative B cost just after relaxing A?', ab, 'Only the direct edge has been processed.'],
            ['Best B cost after considering C?', bestB, `Compare ${ab} with ${ac} + ${cb}.`],
            ['Minimum D cost?', bestB + bd, `Extend the best route to B by ${bd}.`],
          ],
        );
      }),
  },
  {
    title: 'Dynamic connectivity',
    topic: 'pattern:union-find-disjoint-set',
    task: 'Count connected components after inserting all undirected edges. Vertices are numbered from zero.',
    bug: 'Reduce the component count for every edge, including redundant ones.',
    rule: 'Only merge distinct roots. A cycle, duplicate or self-loop leaves the component count unchanged.',
    cost: 'Union by size O(n + m log n) time, O(n) space for n nodes and m edges',
    cases: (x) => {
      const n = 4 + (x % 4);
      return [
        [
          [0, 1],
          [1, 2],
          [2, 0],
        ],
        [
          [0, 1],
          [2, 3],
          [0, 2],
        ],
        [
          [1, 2],
          [2, 3],
          [0, 3],
        ],
      ].map((edges) => {
        const p = Array.from({ length: n }, (_, i) => i),
          size = p.map(() => 1);
        function root(v: number) {
          while (p[v] !== v) v = p[v];
          return v;
        }
        let count = n;
        const steps: Step[] = edges.map(([a, b]) => {
          let u = root(a),
            v = root(b);
          if (size[u] > size[v]) [u, v] = [v, u];
          if (u !== v) {
            p[u] = v;
            size[v] += size[u];
            count--;
          }
          return [
            `Components after adding ${a}–${b}?`,
            count,
            u === v ? 'The endpoints already share a root.' : 'Two roots become one.',
          ];
        });
        const seen = new Set<number>();
        function visit(i: number) {
          if (seen.has(i)) return;
          seen.add(i);
          for (const [a, b] of edges) {
            if (a === i) visit(b);
            if (b === i) visit(a);
          }
        }
        let ref = 0;
        for (let i = 0; i < n; i++)
          if (!seen.has(i)) {
            visit(i);
            ref++;
          }
        return result(
          `${n} vertices · ${edges.map((e) => e.join('–')).join(', ')}`,
          n - edges.length,
          ref,
          steps,
        );
      });
    },
  },
  {
    title: 'Ancestor jumps',
    topic: 'algo:binary-lifting-lca',
    task: 'On a chain rooted at 0 each positive node has parent one less than itself. Find the ancestor exactly k edges up.',
    bug: 'Take only the largest power-of-two jump at most k and stop.',
    rule: 'Decompose the distance into all its set bits. Follow each corresponding jump from the current node.',
    cost: 'With a precomputed table O(log n) query time. Building the table costs O(n log n) time and space',
    cases: (x) =>
      [3 + 2 * (x % 3), 2, 4].map((k) => {
        const start = x + 8,
          first = 2 ** Math.floor(Math.log2(k));
        let v = start,
          left = k;
        const steps: Step[] = [];
        while (left) {
          const jump = 2 ** Math.floor(Math.log2(left));
          steps.push([
            `With ${left} edges left, largest allowed power of two?`,
            jump,
            `From ${v} jump to ${v - jump}.`,
          ]);
          v -= jump;
          left -= jump;
        }
        steps.push(['Final node?', v, 'Subtract all selected jumps from the start.']);
        return result(`Start ${start} · k = ${k}`, start - first, start - k, steps);
      }),
  },
  {
    title: 'Overlapping matches',
    topic: 'algo:kmp-rabin-karp',
    task: 'Count every occurrence of the pattern in the text, including overlapping starts.',
    bug: 'Set the matched length to zero after a full match.',
    rule: 'After a full match reuse the longest proper prefix that is also a suffix. This preserves overlap.',
    cost: 'KMP O(text length + pattern length) time, O(pattern length) space',
    cases: (x) => {
      const c = String.fromCharCode(97 + (x % 20)),
        pat = c + 'z' + c;
      return [pat + 'z' + c, pat + 'q' + pat, 'z' + pat + 'q'].map((text) => {
        const steps: Step[] = [];
        let matched = 0,
          count = 0;
        // These patterns have prefix table [0,0,1].
        for (let i = 0; i < text.length; i++) {
          if (text[i] !== pat[matched]) matched = 0;
          if (text[i] === pat[matched]) matched++;
          if (matched === 3) {
            matched = 1;
            count++;
          }
          steps.push([
            `After "${text.slice(0, i + 1)}", how many complete matches?`,
            count,
            `Carry ${matched} character(s) of prefix into the next step.`,
          ]);
        }
        const ref = Array.from(text, (_, i) => text.startsWith(pat, i)).filter(Boolean).length;
        return result(text + ' · find ' + pat, text.split(pat).length - 1, ref, steps);
      });
    },
  },
  {
    title: 'Mutable sums',
    topic: 'algo:fenwick-tree-bit',
    task: 'Assign the new value at one-based position 2. Return the sum of positions 2 through 4 inclusive.',
    bug: 'Pass the new value directly to an additive tree update.',
    rule: 'A point assignment adds the difference between new and old. Subtract the prefix before the range.',
    cost: 'Fenwick tree O(log n) per operation and O(n) space',
    cases: (x) =>
      [
        [1, x, 3, 4],
        [2, 0, x, 1],
        [x, 0, 1, 3],
      ].map((a) => {
        const tree = Array<number>(5).fill(0);
        function add(i: number, d: number) {
          for (; i <= 4; i += i & -i) tree[i] += d;
        }
        function read(i: number) {
          let s = 0;
          for (; i > 0; i -= i & -i) s += tree[i];
          return s;
        }
        a.forEach((v, i) => add(i + 1, v));
        const value = x + 2,
          delta = value - a[1],
          wrong = read(4) - read(1) + value;
        add(2, delta);
        return result(list(a) + ' · assign ' + value, wrong, sum([value, a[2], a[3]]), [
          ['Delta applied at index 2?', delta, `Subtract the old ${a[1]} from ${value}.`],
          ['New prefix through 4?', read(4), 'The full prefix receives that delta once.'],
          ['Sum from 2 through 4?', read(4) - read(1), 'Subtract the unchanged prefix through position 1.'],
        ]);
      }),
  },
];

export function round(index: number, seed: number) {
  const mission = missions[index];
  if (!mission || !Number.isSafeInteger(seed) || seed < 0) throw new Error('Unknown game round');
  let state = (Math.imul(seed + 1, 2654435761) + index) >>> 0;
  const x = 2 + (state % 17);
  function mix<T>(items: T[]) {
    const shuffled = items.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((state / 4294967296) * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  const cards = mix(deck.filter((c) => c.topic === mission.topic)),
    moves = mix(cards.map((c) => c.move));
  const cases = mix(mission.cases(x));
  if (
    cards.length !== 5 ||
    new Set(moves).size !== cards.length ||
    cases.length !== 3 ||
    new Set(cases.map((c) => c.input)).size !== cases.length ||
    cases.some((c) => c.expected !== c.reference || !Number.isSafeInteger(c.expected)) ||
    cases.filter((c) => c.expected !== c.faulty).length !== 1
  )
    return null;
  return { mission, cards, moves, cases, trace: cases[seed % cases.length] };
}

// Aggregate before recording so one five-card set cannot overwrite earlier answers.
export function strategyScores(cards: typeof deck, answers: string[]) {
  const counts = new Map<string, { correct: number; total: number }>();
  if (cards.length !== answers.length) return {};
  cards.forEach((c, i) => {
    const topic = c.review ?? c.topic;
    const row = counts.get(topic) ?? { correct: 0, total: 0 };
    row.total++;
    row.correct += Number(answers[i] === c.move);
    counts.set(topic, row);
  });
  return Object.fromEntries(
    [...counts].map(([id, row]) => [id, Math.round((100 * row.correct) / row.total)]),
  );
}
