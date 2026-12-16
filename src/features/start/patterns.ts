// Small, original exercises. Each program is run against its expected output in CI.
// The examples deliberately isolate a single operation before a larger interview problem.
export type PatternExercise = {
  prompt: string;
  trace: string[];
  code: string;
  output: string;
  mistake: string;
  transfer: string;
};

function exercise(
  prompt: string,
  trace: string[],
  code: string,
  output: string,
  mistake: string,
  transfer: string,
): PatternExercise {
  return { prompt, trace, code, output, mistake, transfer };
}

export const exercises: Record<string, PatternExercise> = {
  'hashmap-hashset-lookup': exercise(
    'Find the first repeated badge number.',
    ['4 is new. Remember it.', '7 is new. Remember it.', '4 is already in the set. Stop.'],
    `seen = set()
for badge in [4, 7, 4]:
    if badge in seen:
        print(badge)
        break
    seen.add(badge)`,
    '4',
    'Inserting first makes every check succeed.',
    'Report the pair of positions using a dictionary instead.',
  ),
  'prefix-sum-difference-array': exercise(
    'Find the sum from index 1 through 2 inclusive without revisiting those items.',
    [
      'Start with the sum of zero items, 0.',
      'Running totals for 3, 5, 2 are 3, 8, 10.',
      'Subtract the first item from the sum of all three.',
    ],
    `prefix = [0]
for x in [3, 5, 2]:
    prefix.append(prefix[-1] + x)
print(prefix[3] - prefix[1])`,
    '7',
    'For an inclusive end r, the prefix after it is r + 1.',
    'Answer three queries without rebuilding the totals.',
  ),
  'two-pointers-opposite-ends': exercise(
    'Find a pair adding to 9 in a sorted list.',
    ['1 + 7 is too small. No partner can rescue 1.', '2 + 7 equals 9. The positions are distinct.'],
    `a = [1, 2, 6, 7]
l, r = 0, len(a) - 1
while l < r:
    s = a[l] + a[r]
    if s == 9:
        print(a[l], a[r])
        break
    if s < 9:
        l += 1
    else:
        r -= 1`,
    '2 7',
    'This elimination needs sorted input.',
    'How would you return the original indices if sorting was necessary?',
  ),
  'two-pointers-same-direction': exercise(
    'Keep the nonzero entries in their original order.',
    [
      'Skip 0. The next free slot is 0.',
      'Copy 3 into slot 0. Skip the next zero.',
      'Copy 5 into slot 1. Only the first two entries are valid.',
    ],
    `a = [0, 3, 0, 5]
write = 0
for x in a:
    if x != 0:
        a[write] = x
        write += 1
print(a[:write])`,
    '[3, 5]',
    'The unused tail still holds old values.',
    'Fill the unused tail with zeroes.',
  ),
  'fixed-sliding-window': exercise(
    'Find the largest total of two consecutive days.',
    ['The first two days total 5.', 'Drop 2 and add 6 to get 9.', 'Drop 3 and add 1 to get 7. Keep 9.'],
    `a = [2, 3, 6, 1]
current = best = sum(a[:2])
for i in range(2, len(a)):
    current += a[i] - a[i-2]
    best = max(best, current)
print(best)`,
    '9',
    'Starting best at zero fails for all-negative data. Require at least two days.',
    'Find the highest seven-day average.',
  ),
  'dynamic-sliding-window': exercise(
    'Find the longest continuous run of nonnegative prices costing at most 5.',
    [
      '2 and 1 fit together.',
      'Adding 4 gives 7. Remove 2 to return to 5.',
      'Adding 1 gives 6. Remove the left 1. The longest length remains 2.',
    ],
    `a = [2, 1, 4, 1]
left = total = best = 0
for right, x in enumerate(a):
    total += x
    while total > 5:
        total -= a[left]
        left += 1
    best = max(best, right - left + 1)
print(best)`,
    '2',
    'With negative prices a later discount could rescue an oversized window.',
    'Return both endpoints of the first longest run.',
  ),
  'kadanes-algorithm': exercise(
    'Find the best nonempty consecutive gain.',
    [
      'Start with −3.',
      'Restart at 4 instead of extending −3.',
      'Extend to 3 and then 5. Record the best ending seen anywhere.',
    ],
    `a = [-3, 4, -1, 2]
end = best = a[0]
for x in a[1:]:
    end = max(x, end + x)
    best = max(best, end)
print(best)`,
    '5',
    'Returning only the last ending loses an earlier peak. The Python slice also allocates a copy.',
    'Return the start and end days as well.',
  ),
  'cyclic-sort': exercise(
    'Put each label 1 through 3 into its home slot.',
    [
      '3 belongs at index 2. Swap to get [2, 1, 3].',
      '2 belongs at index 1. Swap to get [1, 2, 3].',
      'Each label now matches its slot plus one.',
    ],
    `a = [3, 1, 2]
for i in range(len(a)):
    while a[i] != i + 1:
        j = a[i] - 1
        a[i], a[j] = a[j], a[i]
print(a)`,
    '[1, 2, 3]',
    'Require a permutation of 1 through n. Duplicates can cause endless identical swaps.',
    'Detect a duplicate before swapping two equal labels.',
  ),
  'merge-intervals': exercise(
    'Combine overlapping closed booking intervals.',
    [
      'Begin with [1, 4].',
      '3 is within the last interval. Extend through 6.',
      '8 is beyond 6. Start a separate interval.',
    ],
    `out = []
for start, end in sorted([(3, 6), (8, 9), (1, 4)]):
    if out and start <= out[-1][1]:
        out[-1][1] = max(out[-1][1], end)
    else:
        out.append([start, end])
print(out)`,
    '[[1, 6], [8, 9]]',
    'A nested interval must never shorten an earlier one.',
    'Change the rule to keep touching half-open intervals separate.',
  ),
  'matrix-traversal-simulation': exercise(
    'Read a small rectangular grid in alternating directions.',
    ['Read row 0 from left to right, 1 2 3.', 'Read row 1 from right to left, 6 5 4.'],
    `grid = [[1, 2, 3], [4, 5, 6]]
path = []
for i, row in enumerate(grid):
    path.extend(row if i % 2 == 0 else reversed(row))
print(path)`,
    '[1, 2, 3, 6, 5, 4]',
    'Use the row number for the direction and the row length for the column count.',
    'Trace a single column and a three-row rectangle.',
  ),
  'fast-slow-pointers': exercise(
    'Check a chain for a cycle. Each entry stores the next index.',
    [
      'Start both pointers at 0.',
      'One hop reaches 1. Two hops reach 2.',
      'The next moves both end at 2 because index 2 links back to 1.',
    ],
    `nxt = [1, 2, 1]
slow = fast = 0
while fast is not None and nxt[fast] is not None:
    slow = nxt[slow]
    fast = nxt[nxt[fast]]
    if slow == fast:
        print("cycle")
        break
else:
    print("end")`,
    'cycle',
    'Compare after moving. Both start at the same index even for a chain with an end.',
    'Replace the final link by None. Which check stops the loop?',
  ),
  'in-place-linked-list-reversal': exercise(
    'Reverse a chain represented by next indices.',
    [
      'Save 1 before making 0 the tail.',
      'Save 2 before linking 1 back to 0.',
      'Link 2 back to 1. The new head is 2.',
    ],
    `nxt = [1, 2, None]
prev, node = None, 0
while node is not None:
    following = nxt[node]
    nxt[node] = prev
    prev, node = node, following
print(prev, nxt)`,
    '2 [None, 0, 1]',
    'Changing a link before saving its successor loses the remaining chain.',
    'Reverse again starting at the new head.',
  ),
  'monotonic-stack': exercise(
    'How many days until each temperature is exceeded?',
    [
      'Store day 0 and then colder day 1.',
      'Day 2 beats day 1 after one day.',
      'It also beats day 0 after two days. Day 2 remains unresolved.',
    ],
    `temps = [20, 18, 21]
pending = []
wait = [0] * len(temps)
for i, t in enumerate(temps):
    while pending and temps[pending[-1]] < t:
        j = pending.pop()
        wait[j] = i - j
    pending.append(i)
print(wait)`,
    '[2, 1, 0]',
    'An equal temperature does not resolve a strictly warmer request.',
    'Find the next colder day.',
  ),
  'monotonic-deque': exercise(
    'Report the maximum of each pair using a queue open at both ends.',
    [
      'Keep indices 0 and 1. Value 5 leads.',
      'Expire index 0. The new 4 also beats 1, so discard index 1.',
      'Index 2 gives the next maximum, 4.',
    ],
    `from collections import deque
a = [5, 1, 4]
q = deque()
out = []
for i, x in enumerate(a):
    while q and q[0] <= i - 2:
        q.popleft()
    while q and a[q[-1]] <= x:
        q.pop()
    q.append(i)
    if i >= 1:
        out.append(a[q[0]])
print(out)`,
    '[5, 4]',
    'Store indices so expired elements can be identified even with duplicate values.',
    'Adapt it to sliding minima of width three.',
  ),
  'modified-binary-search': exercise(
    'Find the smallest value in a rotated increasing list with distinct values.',
    [
      'Middle 5 exceeds the last value 2, so the minimum lies to the right.',
      'In [1, 2] the middle is 1. Keep it as the right boundary.',
    ],
    `a = [4, 5, 1, 2]
lo, hi = 0, len(a) - 1
while lo < hi:
    mid = (lo + hi) // 2
    if a[mid] > a[hi]:
        lo = mid + 1
    else:
        hi = mid
print(a[lo])`,
    '1',
    'Dropping the middle when it could be the minimum loses the answer. Require a nonempty list.',
    'What happens when the input is already sorted?',
  ),
  'binary-search-on-answer': exercise(
    'Eat piles of 3 and 6 in at most three hours, handling one pile each hour. Find the lowest whole-number hourly speed.',
    ['Speed 3 takes 1 + 2 hours. Keep 3.', 'Speed 2 takes 2 + 3 hours. Discard 2 and smaller speeds.'],
    `piles = [3, 6]
lo, hi = 1, max(piles)
while lo < hi:
    speed = (lo + hi) // 2
    hours = sum((p + speed - 1) // speed for p in piles)
    if hours <= 3:
        hi = speed
    else:
        lo = speed + 1
print(lo)`,
    '3',
    'Partial hours count as full hours. Check that the hour limit permits at least one hour per nonempty pile.',
    'Test four hours and explain why faster speeds remain feasible.',
  ),
  'top-k-elements-heap': exercise(
    'Keep the two largest scores seen so far.',
    [
      'Push 5 and 2. The smallest retained score is 2.',
      'Push 8 and remove 2.',
      'The remaining scores are 5 and 8. The smaller is second largest.',
    ],
    `import heapq
heap = []
for x in [5, 2, 8]:
    heapq.heappush(heap, x)
    if len(heap) > 2:
        heapq.heappop(heap)
print(heap[0])`,
    '5',
    'This requires at least two scores and counts duplicates.',
    'Keep the three smallest scores using negation.',
  ),
  'two-heaps': exercise(
    'Keep the middle of a stream using a lower and upper half.',
    [
      '5 enters the lower half.',
      '2 pushes 5 into the upper half.',
      '8 enters the upper half and 5 moves back down. The central value is 5.',
    ],
    `import heapq as h
low, high = [], []
for x in [5, 2, 8]:
    h.heappush(low, -x)
    h.heappush(high, -h.heappop(low))
    if len(high) > len(low):
        h.heappush(low, -h.heappop(high))
print(-low[0] if len(low) > len(high) else (high[0]-low[0])/2)`,
    '5',
    'Negate the lower root before using it. For even counts average both central values.',
    'Insert 9 and recalculate the median.',
  ),
  'k-way-merge': exercise(
    'Read three sorted queues as a single sorted sequence.',
    ['The front values are 1, 2 and 3. Take 1 and expose 4.', 'Take 2, then 3, then the remaining 4.'],
    `from heapq import merge
queues = [[1, 4], [2], [3]]
print(list(merge(*queues)))`,
    '[1, 2, 3, 4]',
    'Each input must already be sorted. The star passes the lists as separate arguments.',
    'Take only the first two results without building the full output.',
  ),
  'tree-dfs': exercise(
    'Visit a parent, then explore each child fully before its sibling.',
    ['Start at A and visit B.', 'Visit D under B and return to A.', 'Visit C last.'],
    `children = {"A": ["B", "C"], "B": ["D"]}
def visit(x):
    print(x)
    for child in children.get(x, []):
        visit(child)
visit("A")`,
    'A\nB\nD\nC',
    'A cycle would recurse forever. This input is a tree.',
    'Print after visiting the children and explain the new order.',
  ),
  'tree-bfs': exercise(
    'Visit a tree in increasing distance from its root.',
    ['Remove A and queue B then C.', 'Remove B and append D behind C.', 'Remove C and finally D.'],
    `from collections import deque
children = {"A": ["B", "C"], "B": ["D"]}
q = deque(["A"])
while q:
    node = q.popleft()
    print(node)
    q.extend(children.get(node, []))`,
    'A\nB\nC\nD',
    'Removing from the same end as insertion changes the order.',
    'Report the number of nodes on each level.',
  ),
  'trie-prefix-tree': exercise(
    'Store tea and ten by sharing their common prefix.',
    [
      'Create t → e → a and mark a word end.',
      'Reuse t → e, add n and mark another end.',
      'The prefix te exists but has no word-end mark.',
    ],
    `root = {}
for word in ["tea", "ten"]:
    node = root
    for ch in word:
        node = node.setdefault(ch, {})
    node[None] = True
print(None in root["t"]["e"])`,
    'False',
    'An existing path can be only a prefix. The separate end marker matters.',
    'Add te itself. How many character nodes are new?',
  ),
  'graph-bfs-multi-source': exercise(
    'Find distances to the nearer end of a five-stop line.',
    [
      'Both endpoints start at time zero.',
      'Their neighbours arrive at time one.',
      'The middle arrives at time two from either direction.',
    ],
    `from collections import deque
d = [0, None, None, None, 0]
q = deque([0, 4])
while q:
    i = q.popleft()
    for j in (i-1, i+1):
        if 0 <= j < len(d) and d[j] is None:
            d[j] = d[i] + 1
            q.append(j)
print(d)`,
    '[0, 1, 2, 1, 0]',
    'Queue every source before moving. Each edge must cost one step.',
    'Add a third source at stop 2.',
  ),
  'topological-sort': exercise(
    'Order lessons so both basics precede the project.',
    ['A and B have no prerequisites.', 'Taking A leaves B as a requirement for C.', 'Taking B unlocks C.'],
    `from graphlib import TopologicalSorter
plan = {"A": [], "B": [], "C": ["A", "B"]}
print(list(TopologicalSorter(plan).static_order()))`,
    "['A', 'B', 'C']",
    'This API lists prerequisites for each node. A cycle prevents a complete order. B then A would also be valid.',
    'Add D requiring only A. Give two possible orders.',
  ),
  'union-find-disjoint-set': exercise(
    'Detect the first link joining two sites already connected.',
    [
      'Attach the root of 0 to 1.',
      'Attach 1 to 2. Now 0 reaches 2 through 1.',
      'A link from 0 to 2 adds a cycle.',
    ],
    `parent = [0, 1, 2]
def root(i):
    while parent[i] != i:
        i = parent[i]
    return i
for a, b in [(0, 1), (1, 2), (0, 2)]:
    x, y = root(a), root(b)
    if x == y:
        print(a, b)
        break
    parent[x] = y`,
    '0 2',
    'Compare roots, not immediate parents. This simple version can form a long chain.',
    'Shorten paths during lookup and compare the number of hops.',
  ),
  'shortest-path-weighted': exercise(
    'Find the cheapest trip from A to C with nonnegative costs.',
    [
      'A offers direct C for 7 or B for 2.',
      'Process B first. Its edge to C gives 2 + 3 = 5.',
      'The old offer of 7 is stale.',
    ],
    `import heapq
edges = {"A": [("C", 7), ("B", 2)], "B": [("C", 3)]}
dist = {"A": 0}
queue = [(0, "A")]
while queue:
    cost, x = heapq.heappop(queue)
    if cost != dist[x]:
        continue
    for y, weight in edges.get(x, []):
        new = cost + weight
        if new < dist.get(y, float("inf")):
            dist[y] = new
            heapq.heappush(queue, (new, y))
print(dist["C"])`,
    '5',
    'Choosing the fewest edges ignores price. Dijkstra’s usual guarantee requires nonnegative weights.',
    'Save the preceding stop each time you find a cheaper route.',
  ),
  backtracking: exercise(
    'List every two-letter code using A or B.',
    ['Choose A. Extend it to AA and AB.', 'Return to the empty prefix. Choose B for BA and BB.'],
    `def extend(prefix):
    if len(prefix) == 2:
        print(prefix)
        return
    for ch in "AB":
        extend(prefix + ch)
extend("")`,
    'AA\nAB\nBA\nBB',
    'Each call gets a new string. If using one mutable list, undo each append.',
    'Forbid two identical neighbours. Which branches can you skip?',
  ),
  'dynamic-programming': exercise(
    'Find the fewest coins needed for 6 with unlimited coins of 1, 3 and 4.',
    [
      'Zero requires no coins. Totals 1 and 2 require 1 and 2 coins.',
      'Amounts 3 and 4 use one coin each. Amount 5 uses two.',
      'For 6, adding 3 to a solution for 3 beats taking 4 and two ones.',
    ],
    `best = [0]
for amount in range(1, 7):
    best.append(1 + min(best[amount-c] for c in [1, 3, 4] if c <= amount))
print(best[6])`,
    '2',
    'This recurrence relies on every amount being reachable with coin 1. Handle unreachable states for other coin sets.',
    'Change the task to counting combinations. Why does picking the minimum no longer work?',
  ),
};
