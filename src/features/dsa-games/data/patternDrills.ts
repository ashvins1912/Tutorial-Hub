// A small, hand-traceable counterexample for each core pattern.
export const patternDrills: Record<string, [string, string, number, string]> = {
  'hashmap-hashset-lookup': [
    'Like matching UPI receipts, check earlier records before filing the new one.',
    'How many index pairs i < j in [3,3,3,4] total 6?',
    3,
    'Each 3 finds 0, 1, then 2 earlier matches. A set loses multiplicity.',
  ],
  'prefix-sum-difference-array': [
    'Subtract two bank balances to isolate the change between them.',
    'How many nonempty contiguous slices of [1,-1,1] total 1?',
    3,
    'Both single ones and the full slice qualify. Seed the empty prefix and count repeated balances.',
  ],
  'two-pointers-opposite-ends': [
    'Pair passengers by weight. Only discard an end when every pairing with it fails.',
    'Sorted [1,2,4,6,9], target 8. How many pair sums are checked before the first hit starting at both ends?',
    3,
    '10 is too high, 7 too low, then 8. Unsorted input breaks these eliminations.',
  ],
  'two-pointers-same-direction': [
    'Like packing reserved seats, write each keeper into the next free seat.',
    'Compact sorted [1,1,2,2,2,4] to at most two copies each. What length remains?',
    5,
    'Only the third 2 is skipped. Compare against the value two written slots back.',
  ],
  'fixed-sliding-window': [
    'Roll a three-day sales report by dropping one day and adding one.',
    'Largest sum of exactly three consecutive values in [-5,-2,-4,-1]?',
    -7,
    'The sums are -11 and -7. Initializing the best to zero invents an empty window.',
  ],
  'dynamic-sliding-window': [
    'Like checking tickets, move the entry boundary only forward after a repeat.',
    'Longest substring without repeats in abba?',
    2,
    'After the second b the left edge is 2. The final a must never move it backwards.',
  ],
  'kadanes-algorithm': [
    'Carry yesterday’s earnings only when they improve today’s total.',
    'Maximum nonempty subarray sum in [-4,-2,-7]?',
    -2,
    'Restart at -2. Zero would select no days.',
  ],
  'cyclic-sort': [
    'Each roll number has a seat. Stop swapping when a duplicate already occupies it.',
    'Smallest missing positive in [3,4,-1,1,1]?',
    2,
    'Ignore out-of-range values. Seat 2 stays unmatched even with two copies of 1.',
  ],
  'merge-intervals': [
    'A railway reservation may extend an occupied block. Keep the furthest end.',
    'How many closed intervals remain after merging [1,8],[2,3],[8,9],[11,12]?',
    2,
    'The inner block cannot shorten 8. Touching at 8 merges the first three.',
  ],
  'matrix-traversal-simulation': [
    'Peel a rangoli one border at a time. Recheck bounds before returning.',
    'How many cells remain after removing the outer border of a 3 by 5 grid?',
    3,
    'One row of three remains. Traverse it only once.',
  ],
  'fast-slow-pointers': [
    'Two runners on a circular track gain one position per tick.',
    'Both start at 0 on 0→1→2→3→1. After how many ticks do speeds 1 and 2 first meet again?',
    3,
    'Positions are (1,2), (2,1), (3,3). Compare after moving.',
  ],
  'in-place-linked-list-reversal': [
    'Like reversing a train, save the next coupling before turning the link.',
    'Reverse nodes 2 through 4 of 1→2→3→4→5. Which value follows 2?',
    5,
    'The chain is 1→4→3→2→5. Reconnect the old segment head to the suffix.',
  ],
  'monotonic-stack': [
    'Pending customers wait for a strictly better offer. Equal prices do not qualify.',
    'In [4,4,2,6] how many positions ahead is the first strictly larger value for index 0?',
    3,
    'Both fours wait for 6. Store indices to measure distance.',
  ],
  'monotonic-deque': [
    'Keep backup bids in expiry order. Remove expired indices even if their price is high.',
    'Window width 3 on [9,2,5,4]. What is the second window maximum?',
    5,
    '9 expires. 5 already displaced 2 and stays ahead of 4.',
  ],
  'modified-binary-search': [
    'Find the first eligible seat. A match can still have an earlier neighbour.',
    'Zero-based lower bound of 4 in [1,4,4,4,7]?',
    1,
    'On equality preserve the candidate and search left. Returning the first midpoint gives 2.',
  ],
  'binary-search-on-answer': [
    'Try a truck capacity and ask whether the delivery deadline is feasible.',
    'Minimum capacity for [3,2,2,4,1] shipped in order within two days?',
    7,
    'At 6 the split needs three days. At 7 use [3,2,2] and [4,1]. Larger capacities remain feasible.',
  ],
  'top-k-elements-heap': [
    'Keep three finalists and evict the weakest only when the shortlist overflows.',
    'Third largest in [8,8,5,9,2] counting duplicates?',
    8,
    'The finalists are 9,8,8. Deduplication would give 5.',
  ],
  'two-heaps': [
    'Balance two queues around the middle, keeping the lower half below the upper.',
    'Median after receiving 9,1,7,3?',
    5,
    'Sorted halves [1,3] and [7,9] have boundaries 3 and 7. Average both.',
  ],
  'k-way-merge': [
    'Compare only the front tickets of sorted queues. Refill the winning queue.',
    'Fourth output merging [1,7],[],[2,2,9],[3,4]?',
    3,
    'The first four are 1,2,2,3. Skip empty queues and preserve duplicates.',
  ],
  'tree-dfs': [
    'Collect branch reports before reporting to the parent.',
    'A root has two downward chains of 2 and 3 edges. Diameter in edges?',
    5,
    'Join both heights through the root. The longest single height is only 3.',
  ],
  'tree-bfs': [
    'Photograph one school batch before admitting the next.',
    'Root has children A,B,C. A has two children and C has two. How many nodes at depth 2 if root depth is 0?',
    4,
    'Process exactly three parents. The four enqueued children form a new layer.',
  ],
  'trie-prefix-tree': [
    'A PIN code directory can have a complete entry and longer matches on the same path.',
    'Store car, cart, cat, dog. How many stored words begin with car?',
    2,
    'Count both the terminal car and its descendant cart. A prefix alone need not be a word.',
  ],
  'graph-bfs-multi-source': [
    'Start all ambulance stations at time zero. The first arrival wins on equal-cost roads.',
    'On a unit path 0–1–2–3–4–5–6 with sources 0 and 5, what is the largest nearest-source distance?',
    2,
    'Distances are 0,1,2,2,1,0,1. Starting the second source later changes the answer.',
  ],
  'topological-sort': [
    'Release a course only when its last prerequisite clears.',
    'For A→B, B→C, C→B, A→D, how many nodes can Kahn’s algorithm emit?',
    2,
    'A releases D. B and C keep each other blocked. A partial order here signals a cycle.',
  ],
  'union-find-disjoint-set': [
    'Merge two clubs only if their representatives differ.',
    'Start with 6 singletons. Union (1,2),(2,3),(3,1),(4,5). How many components remain?',
    3,
    'Three successful joins reduce 6 to 3. The redundant edge changes nothing.',
  ],
  'shortest-path-weighted': [
    'A cheaper route can arrive after a direct quote. Finalize the cheapest pending distance with nonnegative costs.',
    'Directed costs A→B 9, A→C 2, C→B 3, B→D 1, C→D 8. Cheapest A to D?',
    6,
    'A→C→B→D costs 2+3+1. Marking B final on discovery misses the cheaper route.',
  ],
  backtracking: [
    'Try one seat assignment, then undo it before exploring the next.',
    'How many distinct full permutations of AAB?',
    3,
    'AAB, ABA, BAA. Skip identical choices at the same depth, while allowing the second A deeper.',
  ],
  'dynamic-programming': [
    'Reuse the bill for a smaller order. Decide whether changing order creates a new solution.',
    'Unlimited coins 1,2,3. How many unordered combinations make 4?',
    4,
    '1111,112,22,13. Process coins outside and sums upwards to avoid counting permutations.',
  ],
};

// Original decision + trace prompts. External links are implementation practice.
export const switchBank = [
  {
    "id": "algo:prefix-sum-hash",
    "number": 1480,
    "title": "Running Sum of 1d Array",
    "url": "https://leetcode.com/problems/running-sum-of-1d-array/",
    "prompt": "A ledger now includes withdrawals. How should a running balance handle them?",
    "answer": "Add signed amounts",
    "trap": "Add absolute amounts",
    "why": "An opening zero plus deposits and withdrawals gives the net change.",
    "trace": "Final balance from [4,−7,5] starting at zero?",
    "value": 2,
    "work": "4 becomes −3, then 2."
  },
  {
    "id": "algo:binary-search",
    "number": 744,
    "title": "Find Smallest Letter Greater Than Target",
    "url": "https://leetcode.com/problems/find-smallest-letter-greater-than-target/",
    "prompt": "Letters are sorted and may repeat. You need a strictly larger letter. What do you do on equality?",
    "answer": "Discard through mid",
    "trap": "Keep mid as an answer",
    "why": "Use an upper bound. Wrap to the first letter if no larger letter exists.",
    "trace": "For [b,d,d,f] and target d, which zero-based index wins?",
    "value": 3,
    "work": "Both copies of d are ineligible."
  },
  {
    "id": "algo:shunting-yard-parser",
    "number": 150,
    "title": "Evaluate Reverse Polish Notation",
    "url": "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
    "prompt": "A postfix calculator supports subtraction. What does the first pop represent?",
    "answer": "Right operand",
    "trap": "Left operand",
    "why": "Push numbers. For an operator pop right, then left, and push the result.",
    "trace": "What does the postfix stream 9 2 3 + − produce?",
    "value": 4,
    "work": "2 + 3 gives 5 and 9 − 5 gives 4."
  },
  {
    "id": "desi:dsa-stacks-and-queues",
    "number": 232,
    "title": "Implement Queue using Stacks",
    "url": "https://leetcode.com/problems/implement-queue-using-stacks/",
    "prompt": "A queue uses input and output stacks. When should input be poured into output?",
    "answer": "Only when output is empty and a front item is needed",
    "trap": "Before every removal even if output has older items",
    "why": "Each item crosses once. Existing output must stay ahead of later arrivals.",
    "trace": "Enqueue 5,7. Dequeue once. Enqueue 9. What is removed next?",
    "value": 7,
    "work": "The older 7 waits on the output stack."
  },
  {
    "id": "algo:dynamic-programming",
    "number": 746,
    "title": "Min Cost Climbing Stairs",
    "url": "https://leetcode.com/problems/min-cost-climbing-stairs/",
    "prompt": "You pay for the stair you leave. Starting at 0 or 1 is free. What initializes the minimum cost to reach those two positions?",
    "answer": "Zero for both",
    "trap": "Charge both stair prices immediately",
    "why": "To reach i compare reaching i−1 or i−2 plus the cost of leaving that step.",
    "trace": "With prices [8,2,9], what minimum cost reaches position 3?",
    "value": 2,
    "work": "Start on step 1 and jump straight to 3."
  },
  {
    "id": "algo:bit-manipulation",
    "number": 191,
    "title": "Number of 1 Bits",
    "url": "https://leetcode.com/problems/number-of-1-bits/",
    "prompt": "A counter should iterate once per set bit of positive n. What clears its lowest one?",
    "answer": "n AND (n−1)",
    "trap": "n OR (n−1)",
    "why": "Borrowing through trailing zeros changes the last one to zero. AND removes the changed lower bits.",
    "trace": "How many iterations to reduce 44 to zero?",
    "value": 3,
    "work": "44 → 40 → 32 → 0."
  },
  {
    "id": "algo:boyer-moore-fisher-yates",
    "number": 169,
    "title": "Majority Element",
    "url": "https://leetcode.com/problems/majority-element/",
    "prompt": "A strict majority was guaranteed. Now it may be absent. What must follow pair cancellation?",
    "answer": "Count the candidate in a second pass",
    "trap": "Return the last candidate immediately",
    "why": "Opposite votes cancel. A survivor needs more than half the original votes.",
    "trace": "Minimum votes for a strict majority among eight?",
    "value": 5,
    "work": "Four is only a tie."
  },
  {
    "id": "algo:merge-sort-divide-conquer",
    "number": 88,
    "title": "Merge Sorted Array",
    "url": "https://leetcode.com/problems/merge-sorted-array/",
    "prompt": "Merge two sorted runs into the first array with unused space at its end. Avoid extra storage. Where do you write first?",
    "answer": "Last available slot",
    "trap": "First slot before saving unread data",
    "why": "Choose the larger tail so unread items in the first run remain safe.",
    "trace": "Merge [1,4,8] and [2,4,6]. Value at zero-based index 4?",
    "value": 6,
    "work": "The result is [1,2,4,4,6,8]."
  },
  {
    "id": "pattern:hashmap-hashset-lookup",
    "number": 219,
    "title": "Contains Duplicate II",
    "url": "https://leetcode.com/problems/contains-duplicate-ii/",
    "prompt": "A repeated ID matters only within k positions. Which index should a map retain?",
    "answer": "Most recent occurrence",
    "trap": "First occurrence forever",
    "why": "The latest occurrence minimizes distance. Check it before replacing it.",
    "trace": "In [7,1,7,7] what is the smallest positive gap between equal IDs?",
    "value": 1,
    "work": "Indices 2 and 3 beat the first gap of 2."
  },
  {
    "id": "pattern:prefix-sum-difference-array",
    "number": 523,
    "title": "Continuous Subarray Sum",
    "url": "https://leetcode.com/problems/continuous-subarray-sum/",
    "prompt": "A slice must have length at least two and sum divisible by positive k. Which prefix position should each remainder keep?",
    "answer": "Earliest occurrence",
    "trap": "Latest occurrence only",
    "why": "Equal remainders give a multiple. Seed remainder zero before the first entry and maximize the possible gap.",
    "trace": "Longest qualifying length in [2,3,1,4] for k=5?",
    "value": 4,
    "work": "The whole sum is 10."
  },
  {
    "id": "pattern:two-pointers-opposite-ends",
    "number": 16,
    "title": "3Sum Closest",
    "url": "https://leetcode.com/problems/3sum-closest/",
    "prompt": "After sorting and fixing one of three numbers, the current sum is below target. How should you seek a closer sum?",
    "answer": "Record the best gap then move the left pointer right",
    "trap": "Move the right pointer left without checking the gap",
    "why": "A smaller right value only moves this sum farther below target.",
    "trace": "Closest triplet sum to 6 in [−2,1,3,7]?",
    "value": 6,
    "work": "−2 + 1 + 7 is exact."
  },
  {
    "id": "pattern:two-pointers-same-direction",
    "number": 27,
    "title": "Remove Element",
    "url": "https://leetcode.com/problems/remove-element/",
    "prompt": "Remove a banned value in place. The caller only reads a prefix. When should the write cursor advance?",
    "answer": "Only after retaining an item",
    "trap": "After reading every item",
    "why": "The written prefix contains exactly the allowed items seen so far.",
    "trace": "How many slots remain valid after deleting 2 from [2,2,5,2,6]?",
    "value": 2,
    "work": "Retain 5 and 6."
  },
  {
    "id": "pattern:fixed-sliding-window",
    "number": 1343,
    "title": "Number of Sub-arrays of Size K and Average Greater than or Equal to Threshold",
    "url": "https://leetcode.com/problems/number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold/",
    "prompt": "Count fixed windows whose mean reaches a threshold. Avoid rounding. Which comparison works for length k?",
    "answer": "Sum ≥ k × threshold using wide arithmetic",
    "trap": "Rounded mean ≥ threshold",
    "why": "Slide by one addition and one subtraction. A rounded fraction can create a false hit.",
    "trace": "For [2,3,4,1], width 2 and threshold 3, how many windows qualify?",
    "value": 1,
    "work": "Sums 5,7,5 face a cutoff of 6."
  },
  {
    "id": "pattern:dynamic-sliding-window",
    "number": 713,
    "title": "Subarray Product Less Than K",
    "url": "https://leetcode.com/problems/subarray-product-less-than-k/",
    "prompt": "All factors are positive integers. A product must be strictly below k. When k is 1, what can qualify?",
    "answer": "No nonempty window",
    "trap": "Every window of ones",
    "why": "For k above 1 shrink while the product is at least k. Every suffix of a valid window qualifies.",
    "trace": "How many slices in [2,3,2] have product below 6?",
    "value": 3,
    "work": "Only the three singletons. Equality fails."
  },
  {
    "id": "pattern:kadanes-algorithm",
    "number": 1191,
    "title": "K-Concatenation Maximum Sum",
    "url": "https://leetcode.com/problems/k-concatenation-maximum-sum/",
    "prompt": "A nonempty array is repeated k times and the best slice may be empty. When can extra whole middle copies strictly improve a crossing sum?",
    "answer": "When their total is positive",
    "trap": "When their total is negative",
    "why": "Compare a single-copy maximum with a suffix, profitable middle copies and a prefix. Maximize before taking a modulus.",
    "trace": "Best sum for three copies of [2,−1]?",
    "value": 4,
    "work": "Take [2,−1,2,−1,2]."
  },
  {
    "id": "pattern:cyclic-sort",
    "number": 765,
    "title": "Couples Holding Hands",
    "url": "https://leetcode.com/problems/couples-holding-hands/",
    "prompt": "Partners are numbered 0–1, 2–3 and so on. Repair adjacent seats with swaps in linear time. What tracks a displaced person?",
    "answer": "Update both positions in an inverse map",
    "trap": "Keep using the initial positions",
    "why": "Like placing IDs in home slots, fix each pair and update the two moved IDs. The partner of x is x XOR 1.",
    "trace": "Minimum swaps for seats [0,2,1,3]?",
    "value": 1,
    "work": "Swap 2 with 1."
  },
  {
    "id": "pattern:merge-intervals",
    "number": 2406,
    "title": "Divide Intervals Into Minimum Number of Groups",
    "url": "https://leetcode.com/problems/divide-intervals-into-minimum-number-of-groups/",
    "prompt": "Intervals are closed. Two reservations may share a group only if they never overlap. When can an earlier group be reused?",
    "answer": "Its end is strictly before the new start",
    "trap": "Its end equals the new start",
    "why": "Sort by start and reuse the earliest free group. Shared endpoints count as conflicts.",
    "trace": "Minimum groups for [1,3], [3,5], [3,4]?",
    "value": 3,
    "work": "All three include 3."
  },
  {
    "id": "pattern:matrix-traversal-simulation",
    "number": 1572,
    "title": "Matrix Diagonal Sum",
    "url": "https://leetcode.com/problems/matrix-diagonal-sum/",
    "prompt": "A square grid has odd width. Add both diagonals exactly once. Which cell needs special handling?",
    "answer": "The shared center",
    "trap": "Every corner",
    "why": "Row i contributes columns i and n−1−i. Add just one when the indices coincide.",
    "trace": "Diagonal total of a 3×3 grid filled with 1 through 9 in row order?",
    "value": 25,
    "work": "1+5+9 plus 3+7."
  },
  {
    "id": "pattern:fast-slow-pointers",
    "number": 2095,
    "title": "Delete the Middle Node of a Linked List",
    "url": "https://leetcode.com/problems/delete-the-middle-node-of-a-linked-list/",
    "prompt": "An even list must lose the second middle. Start slow and fast at the head. What must you remember before moving slow?",
    "answer": "The predecessor of slow",
    "trap": "Only the previous fast node",
    "why": "Move slow once and fast twice while fast has a successor. Bypass slow using its predecessor. A singleton becomes empty.",
    "trace": "Which value is removed from 3→4→5→6?",
    "value": 5,
    "work": "The second middle is the third node."
  },
  {
    "id": "pattern:in-place-linked-list-reversal",
    "number": 2487,
    "title": "Remove Nodes From Linked List",
    "url": "https://leetcode.com/problems/remove-nodes-from-linked-list/",
    "prompt": "Delete each node with a strictly larger value to its right. After reversing, what state decides survival?",
    "answer": "Maximum already scanned",
    "trap": "Only the previous raw value",
    "why": "The scanned region is the original suffix. Keep ties and reverse the survivors back.",
    "trace": "How many nodes survive in 5→2→13→3→8?",
    "value": 2,
    "work": "Only 13 and 8 are suffix maxima."
  },
  {
    "id": "pattern:monotonic-stack",
    "number": 901,
    "title": "Online Stock Span",
    "url": "https://leetcode.com/problems/online-stock-span/",
    "prompt": "Stock span counts consecutive earlier prices no greater than today plus today itself. What happens on equal prices?",
    "answer": "Pop and combine their spans",
    "trap": "Leave an equal price as a blocker",
    "why": "Stack entries summarize consecutive runs. Only a greater price blocks extension.",
    "trace": "Span of the last price in [8,3,3,5]?",
    "value": 3,
    "work": "Both threes join the 5. The 8 blocks it."
  },
  {
    "id": "pattern:monotonic-deque",
    "number": 2762,
    "title": "Continuous Subarrays",
    "url": "https://leetcode.com/problems/continuous-subarrays/",
    "prompt": "Every pair in a window must differ by at most two. Which condition is sufficient?",
    "answer": "Maximum minus minimum ≤ 2",
    "trap": "Each adjacent gap ≤ 2",
    "why": "Keep a decreasing maximum deque and increasing minimum deque. Shrink until the extremes fit.",
    "trace": "How many valid nonempty slices in [1,3,5]?",
    "value": 5,
    "work": "Three singletons and two pairs qualify. The whole range spans 4."
  },
  {
    "id": "pattern:modified-binary-search",
    "number": 35,
    "title": "Search Insert Position",
    "url": "https://leetcode.com/problems/search-insert-position/",
    "prompt": "A key may be absent. Which search boundary gives its insertion position in increasing order?",
    "answer": "First element at least the key, or n",
    "trap": "Last element below the key, without adding one",
    "why": "Keep a half-open candidate interval and retain mid on equality.",
    "trace": "Insert 6 into [1,4,5,8]. Which zero-based index?",
    "value": 3,
    "work": "Three values come before 6."
  },
  {
    "id": "pattern:binary-search-on-answer",
    "number": 2187,
    "title": "Minimum Time to Complete Trips",
    "url": "https://leetcode.com/problems/minimum-time-to-complete-trips/",
    "prompt": "Buses run concurrently and repeat trips. Which feasibility test supports minimum-time search?",
    "answer": "Sum completed trips using floor(time / duration)",
    "trap": "Divide time by the sum of all durations",
    "why": "Every bus contributes independently. The total never decreases as time grows.",
    "trace": "First time buses of durations 2 and 3 finish five trips together?",
    "value": 6,
    "work": "Time 5 gives 2+1. Time 6 gives 3+2."
  },
  {
    "id": "pattern:top-k-elements-heap",
    "number": 1985,
    "title": "Find the Kth Largest Integer in the Array",
    "url": "https://leetcode.com/problems/find-the-kth-largest-integer-in-the-array/",
    "prompt": "Numbers arrive as huge decimal strings without leading zeros. Which comparator preserves numeric order?",
    "answer": "Length then lexicographic order",
    "trap": "Lexicographic order alone",
    "why": "Keep k largest using a min-heap. For equal lengths the first differing digit decides.",
    "trace": "Second largest of 9, 10, 101, 8?",
    "value": 10,
    "work": "101 is first and 10 exceeds 9."
  },
  {
    "id": "pattern:two-heaps",
    "number": 2462,
    "title": "Total Cost to Hire K Workers",
    "url": "https://leetcode.com/problems/total-cost-to-hire-k-workers/",
    "prompt": "Hire from both ends of a queue by cost, breaking ties by original index. Two candidate windows can overlap. How do you refill them?",
    "answer": "Use shared boundaries so no index enters twice",
    "trap": "Always push from both ends after each hire",
    "why": "Compare cost and index across the two heaps. Refill only the chosen side while unseen workers remain.",
    "trace": "Costs [4,1,3,4], one candidate per end. Cost of two hires?",
    "value": 5,
    "work": "The left 4 wins the tie and exposes 1."
  },
  {
    "id": "pattern:k-way-merge",
    "number": 355,
    "title": "Design Twitter",
    "url": "https://leetcode.com/problems/design-twitter/",
    "prompt": "Each author has a time-ordered feed. To show the ten newest posts, what should enter the initial max-heap?",
    "answer": "Newest visible post per nonempty feed",
    "trap": "Oldest post per feed",
    "why": "Pop the newest candidate and expose the next older post from that same feed.",
    "trace": "Third newest timestamp from [9,4], [8,7], [6]?",
    "value": 7,
    "work": "Emit 9,8,7."
  },
  {
    "id": "pattern:tree-dfs",
    "number": 110,
    "title": "Balanced Binary Tree",
    "url": "https://leetcode.com/problems/balanced-binary-tree/",
    "prompt": "Height balance must hold at every node. What can a postorder call return for an unbalanced subtree?",
    "answer": "A failure sentinel propagated to the root",
    "trap": "Its height while ignoring the failure",
    "why": "Compute heights once. Fail if either child failed or heights differ by more than one.",
    "trace": "A node has child heights 4 and 2. By how much does their gap exceed the allowed gap?",
    "value": 1,
    "work": "The gap is 2 and the limit is 1."
  },
  {
    "id": "pattern:tree-bfs",
    "number": 515,
    "title": "Find Largest Value in Each Tree Row",
    "url": "https://leetcode.com/problems/find-largest-value-in-each-tree-row/",
    "prompt": "Compute one maximum per tree level. All labels may be negative. How should each level begin?",
    "answer": "Snapshot queue size and initialize from that level",
    "trap": "Start the maximum at zero",
    "why": "Visit exactly that batch before the next. Zero may be absent.",
    "trace": "Maximum on a level containing −8,−3,−5?",
    "value": -3,
    "work": "The largest label is −3."
  },
  {
    "id": "pattern:trie-prefix-tree",
    "number": 677,
    "title": "Map Sum Pairs",
    "url": "https://leetcode.com/problems/map-sum-pairs/",
    "prompt": "A word value can be overwritten. How should its trie prefix sums change?",
    "answer": "Add new minus old on the path",
    "trap": "Add the entire new value again",
    "why": "Track the previous value for each complete key so replacements do not double count.",
    "trace": "Set car=3, cart=4 then car=1. Total under car?",
    "value": 5,
    "work": "The old total 7 loses 2."
  },
  {
    "id": "pattern:graph-bfs-multi-source",
    "number": 1162,
    "title": "As Far from Land as Possible",
    "url": "https://leetcode.com/problems/as-far-from-land-as-possible/description/",
    "prompt": "Every land cell is a source. Distances are measured by four-direction steps. How should BFS begin?",
    "answer": "Enqueue all land at depth zero",
    "trap": "Visit from just one island and freeze distances",
    "why": "The first wave reaching water gives its nearest land distance. Return −1 if either type is absent.",
    "trace": "Largest distance in a 3×3 grid with land only at the center?",
    "value": 2,
    "work": "The corners need two moves."
  },
  {
    "id": "pattern:topological-sort",
    "number": 2115,
    "title": "Find All Possible Recipes from Given Supplies",
    "url": "https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies/",
    "prompt": "Recipes depend on ingredients. Some raw ingredients are unavailable. Which initial queue is valid?",
    "answer": "Only available supplies",
    "trap": "Every name with no listed recipe",
    "why": "For each available ingredient reduce pending requirements. A missing raw ingredient must stay unavailable.",
    "trace": "Only flour is supplied. A needs flour, B needs A and salt, C needs B. How many recipes unlock?",
    "value": 1,
    "work": "A unlocks. Missing salt blocks B and C."
  },
  {
    "id": "pattern:union-find-disjoint-set",
    "number": 1319,
    "title": "Number of Operations to Make Network Connected",
    "url": "https://leetcode.com/problems/number-of-operations-to-make-network-connected/",
    "prompt": "Network cables can be moved. Which edges can be taken without splitting the spanning forest?",
    "answer": "Those whose endpoints already share a root when processed",
    "trap": "Every edge touching a high-degree vertex",
    "why": "Each redundant cable can connect two components. At least n−1 total cables are necessary.",
    "trace": "Five nodes with edges 01,12,20,34. Minimum cable moves to connect all?",
    "value": 1,
    "work": "The triangle supplies one spare for the gap between two components."
  },
  {
    "id": "pattern:shortest-path-weighted",
    "number": 1334,
    "title": "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
    "url": "https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/",
    "prompt": "A city needs the fewest neighbors within a cost budget. Roads are undirected and positive. What counts?",
    "answer": "Other cities reachable by any path within budget",
    "trap": "Only directly adjacent cities",
    "why": "Compute shortest distances from each source. Exclude itself and apply the specified tie rule.",
    "trace": "Roads A–B cost 2, B–C cost 2, A–C cost 9. How many other cities can A reach for at most 4?",
    "value": 2,
    "work": "The route via B reaches C within budget."
  },
  {
    "id": "pattern:backtracking",
    "number": 47,
    "title": "Permutations II",
    "url": "https://leetcode.com/problems/permutations-ii/",
    "prompt": "Repeated input values must produce unique permutations. After sorting, when should an unused duplicate be skipped?",
    "answer": "Its equal predecessor is unused in this branch",
    "trap": "Its equal predecessor is already in the path",
    "why": "Choose identical unused siblings in index order while allowing both copies deeper in a path.",
    "trace": "Distinct arrangements of [1,1,2,2]?",
    "value": 6,
    "work": "Choose two of four positions for the ones."
  },
  {
    "id": "pattern:dynamic-programming",
    "number": 518,
    "title": "Coin Change II",
    "url": "https://leetcode.com/problems/coin-change-ii/",
    "prompt": "Unlimited coins are counted as combinations. Which loop is outermost in one-dimensional tabulation?",
    "answer": "Coin type",
    "trap": "Target subtotal",
    "why": "Process each denomination once and scan totals upward. Swapping loops counts different orders.",
    "trace": "How many combinations of 1,2,5 make 5?",
    "value": 4,
    "work": "Use one 5 or zero, one or two 2s with ones filling the rest."
  },
  {
    "id": "algo:greedy-algorithms",
    "number": 55,
    "title": "Jump Game",
    "url": "https://leetcode.com/problems/jump-game/",
    "prompt": "You may jump any distance up to the current value. Which summary detects an unreachable gap?",
    "answer": "Farthest index reachable so far",
    "trap": "Largest value anywhere in the array",
    "why": "Extend the frontier only from reachable positions. An impressive jump beyond a gap is useless.",
    "trace": "Last reachable index in [2,1,0,9]?",
    "value": 2,
    "work": "Both initial choices stop at or before index 2."
  },
  {
    "id": "algo:zero-one-bfs",
    "number": 1368,
    "title": "Minimum Cost to Make at Least One Valid Path in a Grid",
    "url": "https://leetcode.com/problems/minimum-cost-to-make-at-least-one-valid-path-in-a-grid/",
    "prompt": "Following a grid arrow costs zero. Changing direction costs one. Where should an improved zero-cost neighbor go?",
    "answer": "Front of the deque",
    "trap": "Back behind cost-one moves with no later relaxation",
    "why": "Relax distances. Free steps stay in the current layer while paid steps enter the next.",
    "trace": "A→B costs 1, A→C and C→B cost 0. Cheapest A to B?",
    "value": 0,
    "work": "The free detour beats first discovery."
  },
  {
    "id": "pattern:top-k-elements-heap",
    "number": 1642,
    "title": "Furthest Building You Can Reach",
    "url": "https://leetcode.com/problems/furthest-building-you-can-reach/",
    "prompt": "You can pay positive climbs with bricks or cover any climb with a ladder. Which climbs should receive limited ladders?",
    "answer": "Largest climbs seen so far",
    "trap": "First climbs permanently",
    "why": "Use a min-heap of ladder reservations. Pay the smallest climb when the heap exceeds the ladder count.",
    "trace": "Climbs 2,7,3 with one ladder. Minimum bricks required?",
    "value": 5,
    "work": "Reserve the ladder for 7 and pay 2+3."
  },
  {
    "id": "algo:fenwick-tree-bit",
    "number": 307,
    "title": "Range Sum Query - Mutable",
    "url": "https://leetcode.com/problems/range-sum-query-mutable/",
    "prompt": "An update sets a new value rather than adding a delta. What should propagate through a Fenwick tree?",
    "answer": "New value minus old value",
    "trap": "The full new value",
    "why": "Maintain old entries and update ancestors by the difference. An inclusive query subtracts the prefix before the left endpoint.",
    "trace": "Set index 1 of [2,5,4] to 3. New sum of indices 1 through 2?",
    "value": 7,
    "work": "The range loses 2 from its old total of 9."
  },
  {
    "id": "algo:segment-tree-lazy",
    "number": 699,
    "title": "Falling Squares",
    "url": "https://leetcode.com/problems/falling-squares/",
    "prompt": "Falling squares stack only over positive horizontal overlap. Which range operation models a landing?",
    "answer": "Assign the interval to its old maximum plus side length",
    "trap": "Add the side length to each old height independently",
    "why": "Use half-open footprints and a range maximum query. A rigid square creates a flat new top.",
    "trace": "Drop side 3 at x=1 then side 2 at x=3. Tallest height?",
    "value": 5,
    "work": "[1,4) overlaps [3,5). The second rests on height 3."
  },
  {
    "id": "algo:lis-patience-sorting",
    "number": 354,
    "title": "Russian Doll Envelopes",
    "url": "https://leetcode.com/problems/russian-doll-envelopes/",
    "prompt": "Envelopes must grow strictly in both dimensions. Sort widths ascending. How should equal widths be ordered before a strict height LIS?",
    "answer": "Descending height",
    "trap": "Ascending height",
    "why": "Descending ties prevent two equal-width envelopes extending the same subsequence.",
    "trace": "Longest chain from (2,2), (2,3), (3,4)?",
    "value": 2,
    "work": "Only one width-2 envelope can precede width 3."
  },
  {
    "id": "algo:tarjan-bridges-articulation",
    "number": 1192,
    "title": "Critical Connections in a Network",
    "url": "https://leetcode.com/problems/critical-connections-in-a-network/",
    "prompt": "An undirected DFS returns from child v to parent u. Which bridge test is correct?",
    "answer": "low[v] > discovery[u]",
    "trap": "low[v] ≥ discovery[u]",
    "why": "Equality means a return path reaches u. Skip only the entering edge when parallel edges are allowed.",
    "trace": "How many bridges in triangle ABC with one extra edge C–D?",
    "value": 1,
    "work": "Removing C–D isolates D. Every triangle edge has a detour."
  },
  {
    "id": "algo:bitmask-dp",
    "number": 847,
    "title": "Shortest Path Visiting All Nodes",
    "url": "https://leetcode.com/problems/shortest-path-visiting-all-nodes/",
    "prompt": "An unweighted walk must visit every vertex and can revisit vertices. What makes two search states equivalent?",
    "answer": "Same last vertex and visited mask",
    "trap": "Same last vertex alone",
    "why": "Start BFS at every vertex with its singleton mask. Reaching a hub again with new coverage can be essential.",
    "trace": "Minimum edges to visit a center and its three leaves, starting anywhere?",
    "value": 4,
    "work": "Start at a leaf and return through the center between leaves."
  }
];

export const switchLevels = [
  { name: 'Foundations', start: 0, sets: 2 },
  { name: 'Patterns', start: 8, sets: 7 },
  { name: 'Advanced', start: 36, sets: 2 },
];

// Each pattern has six practice slots. Preserve the hand-worked first case.
export function patternTrace(id: string, variant: number): [string, number, string] {
  const k = variant % 6;
  const [, prompt, answer, why] = patternDrills[id];
  if (!k) return [prompt, answer, why];
  const n = k + 2;
  const range = (size: number) => Array.from({length: size}, (_, i) => i);
  const show = (a: unknown) => JSON.stringify(a);
  switch (id) {
    case 'hashmap-hashset-lookup': {
      const a = [...Array(n).fill(2), 1, 3];
      return [`How many pairs of indices i < j total 4 in ${show(a)}?`, n*(n-1)/2+1,
        `The ${n} twos give ${n} × ${n-1} / 2 pairs. The 1 and 3 give another. Look up before inserting.`];
    }
    case 'prefix-sum-difference-array': {
      const a = range(n+2).map(i => i%2 ? -1 : 1);
      const prefix = [0];
      for (const x of a) prefix.push(prefix[prefix.length-1]+x);
      const total = [0,1].reduce((s,v) => {
        const count = prefix.filter(x => x===v).length;
        return s + count*(count-1)/2;
      },0);
      return [`How many nonempty slices of ${show(a)} total zero?`, total,
        `Balances including the empty prefix are ${show(prefix)}. Count pairs of equal balances, using c × (c−1) / 2 for each frequency c.`];
    }
    case 'two-pointers-opposite-ends':
      return [`Start at opposite ends of ${show(range(n+1).map(i=>i+1))}. Move one pointer one step per miss. How many sums are checked through the first hit for 3?`, n,
        `Keep 1 on the left. Each sum above 3 discards a right value until the right value falls from ${n+1} to 2.`];
    case 'two-pointers-same-direction':
      return [`Compact ${show([...Array(n).fill(1),2,2,3])} to at most ${k} copies per value. Length?`, k+Math.min(k,2)+1,
        `Compare with the value ${k} written positions back. Keep ${k} ones, ${Math.min(k,2)} twos and a three.`];
    case 'fixed-sliding-window': {
      const a = [-n,2,-3,k,1,-4,2];
      const sums = range(a.length-k+1).map(i => a.slice(i,i+k).reduce((x,y)=>x+y,0));
      return [`Largest sum of exactly ${k} consecutive entries in ${show(a)}?`, Math.max(...sums),
        `Window sums are ${show(sums)}. Drop the outgoing value and add the incoming one.`];
    }
    case 'dynamic-sliding-window':
      return [`Longest substring length without repeats in ${'abcdefg'.slice(0,n)}ba?`, n,
        `The first ${n} letters exhaust the distinct characters here. Never move the start backwards after a repeat.`];
    case 'kadanes-algorithm': {
      const a = [-n,k,-2,n,-9,k], best: number[] = [];
      for (const x of a) best.push(x+Math.max(0,best[best.length-1]??0));
      return [`Maximum nonempty slice sum of ${show(a)}?`, Math.max(...best),
        `Best sums ending at successive positions are ${show(best)}. Drop negative carries.`];
    }
    case 'cyclic-sort':
      return [`Smallest missing positive in ${show(range(7).map(x=>x+1).reverse().map(x=>x===k?7:x))}?`, k,
        `Seat x at x−1. A duplicate 7 leaves index ${k-1} missing its correct value.`];
    case 'merge-intervals':
      return [`Merge only overlapping ${k%2?'closed [start,end]':'half-open [start,end)'} intervals ${show(range(n).map(i=>[2*i,2*i+2]))}. How many blocks remain?`,
        k%2 ? 1 : n, k%2 ? 'Shared endpoints join the chain.' : 'Touching endpoints have no shared included point.'];
    case 'matrix-traversal-simulation':
      return [`A ${n} by ${n+1} matrix loses its outer ring. How many cells remain?`, k*(k+1),
        `Remove two rows and two columns. The interior is ${k} by ${k+1}.`];
    case 'fast-slow-pointers':
      return [`A list starts with two edges leading into a cycle of length ${n}. Runners at speeds 1 and 2 start at the head. Ticks until their first reunion?`, n,
        `After t ticks their travel differs by t. The slow runner enters at tick 2. The first positive multiple of the cycle length is ${n}.`];
    case 'in-place-linked-list-reversal':
      return [`In 1→2→3→4→5→6→7→8 reverse nodes 2 through ${n} inclusive. Which value follows 2?`, n+1,
        `The old head 2 becomes the tail. Reconnect it to the saved successor of ${n}.`];
    case 'monotonic-stack':
      return [`In ${show([...Array(n).fill(4),5,2])}, how many steps from index 0 to the first strictly greater value?`, n,
        `Equal fours wait for the 5 at index ${n}.`];
    case 'monotonic-deque':
      return [`Width ${n} on ${show([10,...range(n),-1])}. Maximum of the second window?`, n-1,
        `Index 0 expires. The incoming ${n-1} dominates the remaining values.`];
    case 'modified-binary-search':
      return [`How many entries of ${show([...range(k),5,5,5,8])} are at most 5?`, k+3,
        'The first index above 5 equals the count. Include every 5.'];
    case 'binary-search-on-answer':
      return [`Ship ${2*k+1} boxes of weight 2 within two days without splitting any box. Minimum daily capacity?`, 2*(k+1),
        `At least one day carries ${k+1} boxes. A split after that many works.`];
    case 'top-k-elements-heap':
      return [`Rank ${k} from largest in [3,7,7,2,8,4,1] starting at one and counting duplicates?`, [8,7,7,4,3][k-1],
        `Keep a min-heap of ${k} finalists. Its root matches that rank in 8,7,7,4,3,2,1.`];
    case 'two-heaps':
      return [`Median after receiving ${show([k+4,k-1,k+2,k])}?`, k+1,
        `Average the two middle values ${k} and ${k+2}.`];
    case 'k-way-merge':
      return [`Merge [1,4,9], [], [2,4,7], [3,8]. What is output number ${n} starting at one?`, [1,2,3,4,4,7,8,9][n-1],
        'Refill the winning list. The order is 1,2,3,4,4,7,8,9. Both fours count.'];
    case 'tree-dfs':
      return [`A root has three child chains of lengths 1, ${n} and ${n+1} edges. Diameter in edges?`, 2*n+1,
        `A simple path uses two branches. Add heights ${n} and ${n+1}.`];
    case 'tree-bfs':
      return [`Perfect binary tree with root depth 0 and leaves at depth 6. Nodes at depth ${k}?`, 2**k,
        `Each parent produces two children. Double the count ${k} times from the root.`];
    case 'trie-prefix-tree':
      return [`How many words among a, ab, abc, abcd, abcde, abcdef, b begin with "${'abcdef'.slice(0,k)}"?`, 7-k,
        `Count the prefix terminal and its ${6-k} descendants.`];
    case 'graph-bfs-multi-source':
      return [`A unit path runs from 0 to ${2*n+1}. Both endpoints spread news from time zero. Last arrival time?`, n,
        `The two middle vertices are each ${n} steps from their nearest end.`];
    case 'topological-sort':
      return [`Vertices 1 through ${n+2} form a chain with edges i→i+1. Add ${n+1}→${n}. How many vertices can Kahn emit?`, n-1,
        `The first ${n-1} clear. A two-node cycle also blocks its downstream neighbor.`];
    case 'union-find-disjoint-set':
      return [`Start with ${n+2} singletons from 1. Union (1,2), (2,3), (3,1), (4,4). Components left?`, n,
        'Only the first two joins merge roots. A redundant edge and a self-loop change nothing.'];
    case 'shortest-path-weighted':
      return [`Directed edges A→B cost 2, A→C cost ${n}, C→B cost −${n+1}, B→D cost 1. Cheapest A to D using at most ${k} edges? Give −1 if unreachable.`, k===1?-1:k===2?3:0,
        `No direct edge exists. Two edges cost 3. Three cost ${n} − ${n+1} + 1 = 0. Relax from a snapshot per edge budget.`];
    case 'backtracking':
      return [`How many distinct full arrangements of ${'A'.repeat(k)}BB?`, n*(n-1)/2,
        `Choose two of ${n} positions for the Bs and fill the rest with As.`];
    case 'dynamic-programming': {
      const target = n+2, ways = [1,...Array<number>(target).fill(0)];
      for (const coin of [1,2,3]) for (let i=coin;i<=target;i++) ways[i]+=ways[i-coin];
      return [`Unlimited coins 1,2,3. How many unordered combinations make ${target}?`, ways[target],
        `Start with one empty solution. Process each coin outside and totals upwards. Counts from zero are ${show(ways)}.`];
    }
    default: throw new Error('Unknown pattern ' + id);
  }
}
