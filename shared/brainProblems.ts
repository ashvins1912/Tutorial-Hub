// A pipe separates selectable phrases. * marks a signal and # a constraint.
// Each frame is a snapshot of the example, including the first divergence.
export const nodes = [
  'Arrays & hashing',
  'Two pointers',
  'Sliding window',
  'Trees & graphs',
  'Dynamic programming',
];
export const patterns = [
  'Hash map',
  'Two pointers',
  'Sliding window',
  'Breadth-first search',
  'Dynamic programming',
];
type Options = [pattern: number, reason: string][];
type Frame = [state: string, active: number[], caption: string];
type Spec = {
  id: string;
  title: string;
  topic: string;
  node: number;
  prompt: string;
  cost: string;
  signal: string;
  wrong: Options;
  steps: string[];
  bug: number;
  fault: string;
  repair: string;
  cells: (string | number)[];
  frames: Frame[];
};
function build(s: Spec) {
  const clue_tokens = s.prompt.split('|').map((raw) => ({
    kind: raw.startsWith('*') ? 'pattern_trigger' : raw.startsWith('#') ? 'constraint' : 'neutral',
    text: raw.replace(/^[*#]/, ''),
  }));
  return {
    id: s.id,
    node: s.node,
    topic: s.topic,
    problem_meta: {
      title: s.title,
      tier: ['Foundation', 'Foundation', 'Applied', 'Applied', 'Advanced'][s.node],
      complexity: s.cost,
    },
    clue_tokens,
    pattern_options: [[s.node, s.signal] as [number, string], ...s.wrong].map(([id, why]) => ({
      id,
      label: patterns[id],
      why,
    })),
    logic_blocks: s.steps,
    bug: s.bug,
    fault: s.fault,
    repair: s.repair,
    cells: s.cells,
    visualizer_frames: s.frames.map(([state, active, caption]) => ({ state, active, caption })),
  };
}
export type Problem = ReturnType<typeof build> & {repairs?:string[]};
const hash = 'pattern:hashmap-hashset-lookup',
  pair = 'pattern:two-pointers-opposite-ends',
  windowTopic = 'pattern:dynamic-sliding-window',
  dp = 'pattern:dynamic-programming';
const unordered: Options = [
  [1, 'Eliminating an endpoint by value needs order that is absent here.'],
  [2, 'A contiguous window cannot represent arbitrary earlier matches.'],
  [3, 'There are no distance layers to traverse.'],
];
const sorted: Options = [
  [0, 'A growing lookup table breaks the constant-space requirement.'],
  [2, 'The two ends need not form a valid contiguous solution.'],
  [4, 'Tabulating intervals would exceed the time or space bound.'],
];
const windows: Options = [
  [0, 'A lookup table alone does not maintain which positions are in the current slice.'],
  [3, 'There are no graph edges to explore.'],
  [4, 'Enumerating every interval as a state would exceed the time limit.'],
];
const bfs: Options = [
  [0, 'A visited map does not determine the order in which distances are discovered.'],
  [1, 'No ordering of endpoints lets you discard candidate routes.'],
  [2, 'Neighboring positions in storage need not be consecutive steps along a path.'],
];
const choices: Options = [
  [0, 'A lookup table can cache subproblems but cannot define the recurrence.'],
  [1, 'Moving endpoints would discard choices without a monotonicity guarantee.'],
  [2, 'A contiguous slice does not represent the possible sequences of decisions.'],
];
export const problems: Problem[] = [
  build({
    id: 'receipts',
    title: 'Receipt pairs',
    node: 0,
    topic: hash,
    prompt:
      'At closing time,|*count all index pairs with a given sum|in an|#unsorted stream with duplicates|using|#one pass.|Print the count.',
    cost: 'Expected O(n) time · O(n) space',
    signal: 'Store frequencies. The complement count gives the number of earlier partners.',
    wrong: unordered,
    steps: [
      'Start an empty frequency map and zero pairs',
      'For each x, look up target − x among earlier values',
      'Add that frequency to the pair total',
      'Increment the frequency of x for later queries',
    ],
    bug: 2,
    fault: 'Add one if the complement exists',
    repair: 'Add every earlier copy. A set loses multiplicity.',
    cells: [3, 3, 3, 4],
    frames: [
      ['Target 6 · pairs 0', [0], 'The first 3 has no earlier partner.'],
      ['pairs 1 · frequency of 3 is 2', [1], 'The second 3 finds one partner.'],
      [
        'Actual 2 · expected 3',
        [2],
        'The third 3 finds two earlier copies, but the total rises by only one.',
      ],
    ],
  }),
  build({
    id: 'recent',
    title: 'Duplicate alerts',
    node: 0,
    topic: hash,
    prompt:
      'An event feed needs an alert.|*Find a repeated ID|whose indices are|#at most k apart.|IDs arrive|#unsorted in one pass.|Return yes or no.',
    cost: 'Expected O(n) time · O(u) distinct IDs',
    signal: 'Remember the latest position per ID. That minimizes the gap to the current item.',
    wrong: [
      [1, 'Comparing ends gives no useful elimination rule on unordered IDs.'],
      [3, 'Distances here are index differences, not paths.'],
      [4, 'A table for every pair of positions wastes quadratic work.'],
    ],
    steps: [
      'Start with an empty last-position map',
      'Read the previous index for this ID before changing it',
      'Return true if that index exists and the gap is at most k',
      'Replace the stored index with the current one and continue',
    ],
    bug: 3,
    fault: 'Store this index only if the ID has never appeared',
    repair: 'Replace on every occurrence. The most recent match gives the smallest gap.',
    cells: [7, 1, 7, 7],
    frames: [
      ['k = 1 · last[7] = 0', [0], 'Remember index 0.'],
      ['Gap 2 · last[7] still 0', [0, 2], 'No alert yet. The stored index should now be 2.'],
      ['Actual false · expected true', [2, 3], 'The final two IDs are adjacent.'],
    ],
  }),
  build({
    id: 'balance',
    title: 'Balanced ledger',
    node: 0,
    topic: 'algo:prefix-sum-hash',
    prompt:
      'A ledger has|#positive and negative entries.|*Count contiguous slices summing to zero|in|#expected linear time.|Send the total.',
    cost: 'Expected O(n) time · O(n) space',
    signal: 'Count equal running balances using a frequency map. Signed entries break monotone shrinking.',
    wrong: [
      [1, 'Moving an endpoint can raise or lower a signed sum.'],
      [2, 'A shrink-on-excess window can discard a sum that a later withdrawal fixes.'],
      [4, 'Storing every interval costs quadratic space.'],
    ],
    steps: [
      'Seed frequency of balance zero with one empty prefix',
      'Add the next entry to the running balance',
      'Add the previous frequency of this balance to the count',
      'Increment the balance frequency before continuing',
    ],
    bug: 0,
    fault: 'Start with no recorded balances',
    repair: 'The empty prefix is a previous balance. Without it slices starting at index zero disappear.',
    cells: [2, -2, 2],
    frames: [
      ['Balance 0 · map empty', [], 'The ledger starts before the first entry.'],
      ['Balance 2 · count 0', [0], 'Record the first balance of 2.'],
      [
        'Balance 0 · actual 0, expected 1',
        [0, 1],
        'The first two entries cancel. There was no initial zero in the map.',
      ],
    ],
  }),
  build({
    id: 'fare',
    title: 'Exact fare',
    node: 1,
    topic: pair,
    prompt:
      'A ticket desk has|#sorted prices.|*Find two different positions totaling a target|in|#linear time and constant extra space.|Report the positions.',
    cost: 'O(n) time · O(1) space',
    signal: 'Compare opposite endpoints. Sorted order proves which endpoint cannot participate.',
    wrong: sorted,
    steps: [
      'Put L at the first and R at the last index',
      'While L < R compute the sum of the two prices',
      'Return the indices on equality',
      'Otherwise advance L if too small or decrease R if too large',
    ],
    bug: 3,
    fault: 'When the sum is too small decrease R',
    repair: 'Advance L. Even the largest remaining price cannot make the current L large enough.',
    cells: [1, 3, 5, 8],
    frames: [
      ['Target 11 · L=0 R=3', [0, 3], 'The sum is 9.'],
      ['L=0 R=2 · sum 6', [0, 2], 'The 8 disappeared although 3 and 8 form the answer.'],
    ],
  }),
  build({
    id: 'mirror',
    title: 'Mirror check',
    node: 1,
    topic: pair,
    prompt:
      'Read a badge code.|*Test whether opposite characters match throughout|while|#ignoring punctuation and case|with|#constant extra space.|Return a boolean.',
    cost: 'O(n) time · O(1) space for ASCII',
    signal: 'Skip non-alphanumeric characters at either end before comparing the next pair.',
    wrong: [
      [0, 'Frequencies cannot verify mirror order.'],
      [2, 'A moving slice does not compare mirrored characters.'],
      [4, 'No table of smaller strings is needed for one whole-string check.'],
    ],
    steps: [
      'Place cursors at both ends of the ASCII text',
      'While apart, skip non-alphanumeric characters on both sides with bounds checks',
      'Compare normalized characters if still apart and stop on mismatch',
      'After equality move both cursors inward and repeat',
    ],
    bug: 1,
    fault: 'Skip punctuation only on the left',
    repair: 'Skip punctuation independently on both sides. Check bounds after every skip.',
    cells: ['A', 'b', 'a', '!'],
    frames: [
      ['L=0 R=3', [0, 3], 'The final character is punctuation.'],
      ['Compared a with !', [0, 3], 'The right cursor never moved to index 2. The normalized word is aba.'],
    ],
  }),
  build({
    id: 'boats',
    title: 'Lifeboats',
    node: 1,
    topic: pair,
    prompt:
      'At the jetty,|#weights are sorted and each fits alone.|*Minimize boats under a weight limit|with|#at most two people per boat and constant extra space.|Return the count.',
    cost: 'O(n) time on sorted input · O(1) space',
    signal: 'Try the lightest partner for the heaviest. If they cannot fit, the heaviest must go alone.',
    wrong: sorted,
    steps: [
      'Start with both endpoints and zero boats',
      'While L ≤ R reserve one boat for the heaviest remaining rider',
      'If L < R and both fit, consume the lightest too',
      'Consume the heaviest and repeat',
    ],
    bug: 1,
    fault: 'Reserve a boat only while L < R',
    repair: 'A single waiting passenger still needs a boat. Continue while L ≤ R.',
    cells: [1, 2, 4],
    frames: [
      ['Limit 5 · boats 0', [0, 2], 'The two endpoints fit.'],
      ['L=R=1 · boats 1', [1], 'One rider remains.'],
      ['Actual 1 · expected 2', [1], 'The loop has stopped without taking the middle rider.'],
    ],
  }),
  build({
    id: 'sales',
    title: 'Rolling sales',
    node: 2,
    topic: 'pattern:fixed-sliding-window',
    prompt:
      'A shop reports daily profits.|*Find the maximum sum of consecutive days|over|#exactly k days, including possible losses,|in|#linear time and constant space.|Print the best total.',
    cost: 'O(n) time · O(1) space',
    signal: 'Roll a fixed-size window by subtracting the outgoing amount and adding the incoming one.',
    wrong: windows,
    steps: [
      'Sum the first k entries where 1 ≤ k ≤ n',
      'Initialize the best total to that first full sum',
      'For each next day subtract the outgoing day and add the new day',
      'Compare the updated sum with the best and keep the larger',
    ],
    bug: 1,
    fault: 'Initialize the best total to zero',
    repair: 'Exactly k days are required. Zero assumes an empty window is legal.',
    cells: [-5, -2, -4, -1],
    frames: [
      ['k=2 · sum −7 · best 0', [0, 1], 'No valid window has achieved zero.'],
      ['Sum −6 · best 0', [1, 2], 'The second window improves on the first.'],
      ['Actual 0 · expected −5', [2, 3], 'Every valid pair loses money.'],
    ],
  }),
  build({
    id: 'unique',
    title: 'Unique run',
    node: 2,
    topic: windowTopic,
    prompt:
      'A scanner reads text.|*Find the longest contiguous substring|with|#no repeated symbol|in|#one expected linear scan.|Return its length.',
    cost: 'Expected O(n) time · O(u) space',
    signal: 'Maintain a unique window. A last-seen map lets its start jump forward after a duplicate.',
    wrong: windows,
    steps: [
      'Start L at zero with an empty last-seen map and best zero',
      'Read the previous index of the incoming symbol at R',
      'If seen set L to max(L, previous + 1)',
      'Save R and update the best length using R − L + 1',
    ],
    bug: 2,
    fault: 'If seen always set L to previous + 1',
    repair: 'Never move L backwards. A previous occurrence outside the current window is harmless.',
    cells: ['a', 'b', 'b', 'a'],
    frames: [
      ['L=0 R=1 · best 2', [0, 1], 'The first two symbols differ.'],
      ['L=2 R=2', [2], 'The second b forces the start forward.'],
      [
        'L=1 R=3 · actual 3, expected 2',
        [1, 2, 3],
        'The final a pulls the left boundary back across a duplicate.',
      ],
    ],
  }),
  build({
    id: 'threshold',
    title: 'Minimum delivery run',
    node: 2,
    topic: windowTopic,
    prompt:
      'A courier receives|#strictly positive parcel counts.|*Find the shortest consecutive run reaching a quota|in|#linear time with constant extra space.|Give zero if impossible.',
    cost: 'O(n) time · O(1) space',
    signal: 'Positive values let the window shrink repeatedly while the quota still holds.',
    wrong: windows,
    steps: [
      'Set L and sum to zero and best to infinity',
      'Add the next count at R',
      'While the sum meets the quota record the current length',
      'Subtract the left count, advance L and recheck before expanding',
    ],
    bug: 2,
    fault: 'Record the length and shrink at most once per incoming value',
    repair: 'Shrink until the run fails. The shortest valid suffix may require several removals.',
    cells: [1, 1, 6],
    frames: [
      ['Quota 6 · sum 8', [0, 1, 2], 'The full run reaches the quota.'],
      ['L=1 · sum 7 · best 3', [1, 2], 'It is still valid after one removal.'],
      ['Actual 3 · expected 1', [2], 'The scan stopped without testing the final parcel alone.'],
    ],
  }),
  build({
    id: 'levels',
    title: 'Tree batches',
    node: 3,
    topic: 'pattern:tree-bfs',
    prompt:
      'A hierarchy has|#a single root and child links.|*Report each depth as one batch|using|#a FIFO queue in one traversal.|Start at depth zero.',
    cost: 'O(n) time · O(width) auxiliary space',
    signal: 'A snapshot of the queue length separates one level from the next.',
    wrong: bfs,
    steps: [
      'Enqueue the root if present',
      'At the beginning of each level snapshot the queue length',
      'Dequeue exactly that many parents and enqueue their children',
      'Publish this batch before starting another level',
    ],
    bug: 2,
    fault: 'Keep taking parents until the queue is empty',
    repair: 'Freeze the batch size before enqueueing children. The loop must stop at that count.',
    cells: ['A', 'B', 'C', 'D'],
    frames: [
      ['A→B,C · B→D · queue [A]', [0], 'Only A belongs to depth zero.'],
      ['Batch [A] · queue [B,C]', [1, 2], 'The first batch is already complete.'],
      ['Batch [A,B] · queue [C,D]', [1, 2, 3], 'The first child leaked into the parent batch.'],
    ],
  }),
  build({
    id: 'stations',
    title: 'Nearest station',
    node: 3,
    topic: 'pattern:graph-bfs-multi-source',
    prompt:
      'On a road map,|#all edges take one minute.|*Find minimum distance to any station|when|#several stations start simultaneously.|Report one distance per junction.',
    cost: 'O(V + E) time · O(V) extra space',
    signal: 'Enqueue every source at distance zero. FIFO layers represent increasing arrival times.',
    wrong: bfs,
    steps: [
      'Mark all distances unknown',
      'Assign every source distance zero and enqueue them all',
      'Take the front junction and inspect its neighbors',
      'Assign each unseen neighbor distance plus one and enqueue once',
    ],
    bug: 1,
    fault: 'Enqueue only the first station at time zero',
    repair: 'All sources must participate in the first layer. Otherwise a nearer source can arrive too late.',
    cells: [0, 1, 2, 3, 4],
    frames: [
      ['Unit path 0–1–2–3–4 · stations 0 and 4', [0, 4], 'Both endpoints are ready.'],
      ['Queue [0] · distance[4] unknown', [0], 'Only one station entered the frontier.'],
      ['Distance[3] = 3 · expected 1', [3, 4], 'Station 4 should have reached 3 immediately.'],
    ],
  }),
  build({
    id: 'hops',
    title: 'Minimum transfers',
    node: 3,
    topic: 'pattern:graph-bfs-multi-source',
    prompt:
      'A route network has|#unweighted edges and cycles.|*Find the fewest hops to a destination|in|#one linear graph traversal.|Return its distance.',
    cost: 'O(V + E) time · O(V) extra space',
    signal: 'FIFO expansion processes every shorter path layer before any longer one.',
    wrong: bfs,
    steps: [
      'Mark the start at distance zero and enqueue it',
      'Remove the oldest waiting vertex',
      'If it is the destination return its distance',
      'Mark and append each unseen neighbor at distance plus one, then repeat',
    ],
    bug: 1,
    fault: 'Remove the most recently appended vertex',
    repair: 'Use the front. A stack may discover a destination via a longer branch first.',
    cells: ['S', 'A', 'B', 'C', 'T'],
    frames: [
      ['Edges S→A,B · A→T · B→C · C→T,S', [0], 'Neighbors are appended in the shown order.'],
      ['Queue [A,B] · took B first', [2], 'A was waiting longer.'],
      ['T via B,C · actual 3, expected 2', [0, 2, 3, 4], 'The shorter route S→A→T is still waiting.'],
    ],
  }),
  build({
    id: 'stairs',
    title: 'Stair routes',
    node: 4,
    topic: dp,
    prompt:
      'At a staircase,|*count distinct ordered ways to reach n|using|#jumps of one or two steps|in|#linear time and constant space.|Start at zero.',
    cost: 'O(n) time · O(1) space with fixed-width counts',
    signal: 'The last jump comes from one of two previous totals. Reuse their counts.',
    wrong: choices,
    steps: [
      'Set ways(0) and ways(1) to one',
      'For each height from 2 through n add the previous two counts into next',
      'Shift the newer old count into the older slot',
      'Store next as the newer count and continue',
    ],
    bug: 0,
    fault: 'Set ways(0) to zero and ways(1) to one',
    repair: 'One empty sequence reaches zero. It seeds the direct two-step route.',
    cells: [0, 1, 2, 3, 4],
    frames: [
      ['ways = [0,1]', [0, 1], 'The empty sequence was excluded.'],
      ['ways(2) = 1 · expected 2', [2], 'The direct jump is missing.'],
      ['ways(4) = 3 · expected 5', [4], 'The error propagates through both previous states.'],
    ],
  }),
  build({
    id: 'coins',
    title: 'Coin combinations',
    node: 4,
    topic: dp,
    prompt:
      'At a counter,|*count combinations that make a target|with|#unlimited coins of distinct positive denominations.|#Order must not matter.|Report the count.',
    cost: 'O(types × target) time · O(target) space',
    signal: 'Process each coin type once outside an increasing subtotal loop to avoid permutations.',
    wrong: choices,
    steps: [
      'Initialize ways[0] = 1 and other counts to zero',
      'For each denomination c start a new pass',
      'Visit totals s from c up to the target',
      'Add ways[s − c] to ways[s] for this coin',
    ],
    bug: 2,
    fault: 'Visit totals from the target down to c',
    repair: 'Descending totals prevent reuse. Ascending totals can reuse the current denomination.',
    cells: [0, 1, 2, 3],
    frames: [
      ['Coins 1,2 · target 3 · ways [1,0,0,0]', [0], 'One empty combination exists.'],
      ['After coin 1 · ways [1,1,0,0]', [1, 2, 3], 'One coin type should already make all totals.'],
      ['After coin 2 · actual 1, expected 2', [3], 'The combination 1+1+1 was never built.'],
    ],
  }),
  build({
    id: 'loot',
    title: 'Nonadjacent rewards',
    node: 4,
    topic: dp,
    prompt:
      'A row contains|#nonnegative rewards.|*Maximize the selected total|when|#adjacent positions cannot both be taken.|Report the optimum.',
    cost: 'O(n) time · O(1) space',
    signal: 'At each position compare skipping it with taking it plus the optimum two positions back.',
    wrong: choices,
    steps: [
      'Initialize both previous optima to zero',
      'For each amount compute take = amount + optimum two positions back',
      'Choose the larger of take and the previous optimum',
      'Shift the two saved optima forward together',
    ],
    bug: 1,
    fault: 'Compute take = amount + the immediately previous optimum',
    repair: 'Taking a position excludes its neighbor. Use the older saved optimum.',
    cells: [4, 5, 4],
    frames: [
      ['Best after 4 = 4', [0], 'The first reward is legal.'],
      ['Best after 5 = 9 · expected 5', [0, 1], 'Both adjacent rewards were taken.'],
      ['Actual 13 · expected 8', [0, 2], 'Only the two outer positions can be combined.'],
    ],
  }),
];
