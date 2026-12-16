// Original, ungraded prompts. Each topic keeps its canonical Pattern Forge ID.
export type Challenge = [question: string, explanation: string];
export interface Workshop {
  reading: string;
  concepts: [string, string];
  traces: [string[], string[]];
  comparisons: [string, string];
  edges: [Challenge, Challenge];
  debug: Challenge;
  mixed: Challenge;
  reflection: string;
}

export const workshops: Record<string, Workshop> = {
  'hashmap-hashset-lookup': {
    reflection:
      'Remember the first index for each badge. When 4 appears at index 2, the dictionary already holds index 0. Return (0, 2).',
    reading: 'hash-set',
    concepts: [
      'A club checks returning visitors. Before a badge is scanned, the set contains exactly the earlier badge numbers.',
      'A shop needs the earliest receipt for each customer. A dictionary keeps the first position alongside the name.',
    ],
    traces: [
      [
        'Scan 8, 2, 8, 2. Which repeats first?',
        'Save 8 and 2. Neither was present at arrival.',
        '8 is already present. Stop before the final 2.',
      ],
      [
        'Find a pair totalling 10 in [4, 6, 5].',
        '4 needs 6. Store 4 at index 0.',
        '6 needs 4. Return indices 0 and 1.',
      ],
    ],
    comparisons: [
      'Comparing each badge with every earlier one can take quadratic time. One set lookup per badge takes expected linear time with O(n) storage.',
      'Sorting groups duplicates in O(n log n) time but can lose arrival order. Remembering earlier indices preserves that order.',
    ],
    edges: [
      ['What repeats in an empty list?', 'Nothing. Report no repeat explicitly.'],
      ['Can a single 5 make 10?', 'No. The two positions must differ.'],
    ],
    debug: [
      'The first badge is flagged as a repeat. Which two operations were reversed?',
      'Check membership before inserting.',
    ],
    mixed: [
      'Find repeats among the last three visits only. What expires?',
      'Use a queue and a count map, deleting keys when their count reaches zero.',
    ],
  },
  'prefix-sum-difference-array': {
    reflection:
      'Reuse [0, 3, 8, 10]. Queries [0, 0], [1, 2] and [0, 2] give 3, 7 and 10 by subtracting the totals at the two boundaries.',
    reading: 'arrays',
    concepts: [
      'A meter starts at zero. Subtracting Monday’s reading from Friday’s removes everything counted through Monday.',
      'A booking adds two seats on days 1 to 3. Record +2 at day 1 and −2 at day 4, then accumulate changes.',
    ],
    traces: [
      ['Sum indices 0 to 1 in [2, 4, 8].', 'Write totals [0, 2, 6, 14].', 'Subtract 0 from 6 to get 6.'],
      ['Add 3 to slots 1 and 2 of four zeroes.', 'Record changes [0, 3, 0, −3].', 'Accumulate to [0, 3, 3, 0].'],
    ],
    comparisons: [
      'Rescanning a range costs up to n additions. Store n + 1 totals once in O(n) time and space for constant-time queries.',
      'Editing each covered cell can cost O(n) per booking. Two boundary edits cost O(1) per booking plus one O(n) scan.',
    ],
    edges: [
      ['What is the sum of slot 0 alone?', 'Prefix 1 minus prefix 0.'],
      ['Can totals decrease?', 'Yes. Adding a negative value lowers the running total.'],
    ],
    debug: [
      'An inclusive query drops its final value. Which index is wrong?',
      'Subtract prefix[left] from prefix[right + 1].',
    ],
    mixed: [
      'Count zero-sum slices without rescanning. What should a map count?',
      'Earlier occurrences of each running total, including the initial zero.',
    ],
  },
  'two-pointers-opposite-ends': {
    reflection:
      'Sort pairs of value and original index. Compare the values at opposite ends and return their saved indices when the sum is 9.',
    reading: 'two-pointers-window',
    concepts: [
      'Two people choose items from a sorted price list. When even the largest partner is too small, discard the cheapest item.',
      'For a palindrome, equal outside letters leave only the middle to check. A mismatch settles the question.',
    ],
    traces: [
      [
        'Seek 8 in [1, 3, 5, 9].',
        '1 + 9 is too large. Drop 9.',
        '1 + 5 is too small. Move left to 3 and match 3 + 5.',
      ],
      [
        'Check noon from both ends.',
        'The two n characters match. Move inward.',
        'The two o characters match. The pointers cross.',
      ],
    ],
    comparisons: [
      'Checking every pair takes O(n²) time. Removing one endpoint at a time costs O(n) time and O(1) working space on sorted input.',
      'Copying a reversed string takes O(n) extra storage. Comparing mirrored positions needs two indices.',
    ],
    edges: [
      ['Can [4] make 8?', 'No. A pair needs distinct positions.'],
      ['Can [4, 4] make 8?', 'Yes. Equal values occupy separate positions.'],
    ],
    debug: ['A solution disappears on [3, 9, 2] for target 5. Why?', 'The discard rule assumed sorted values.'],
    mixed: [
      'Find distinct triples totalling zero. How can one pair search help?',
      'Sort, fix one value and search the rest for its negative, skipping duplicates.',
    ],
  },
  'two-pointers-same-direction': {
    reflection:
      'Write zero in every position from write through the end. For the four slots the final contents are [3, 5, 0, 0].',
    reading: 'arrays',
    concepts: [
      'An editor reads every sentence and writes only accepted ones. Everything before the write position is already final.',
      'Removing repeated values from a sorted list works the same way. Copy only values different from the last kept value.',
    ],
    traces: [
      [
        'Compact [0, 0, 7].',
        'Skip the first two values. The next free position stays 0.',
        'Write 7 at index 0. Only one position is valid.',
      ],
      [
        'Deduplicate [2, 2, 5].',
        'Keep the first 2. The next 2 matches it.',
        'Write 5 at index 1. The valid prefix is [2, 5].',
      ],
    ],
    comparisons: [
      'Deleting at the front repeatedly shifts many items and can take O(n²). A forward pass writes each survivor once using O(1) working space.',
      'Building a second list also takes O(n) time but stores every survivor. Returning a copied prefix similarly uses space for that result.',
    ],
    edges: [
      ['What remains after filtering [0, 0]?', 'The valid length is zero even if old values remain in memory.'],
      ['What if every item survives?', 'Writing an item over itself is safe.'],
    ],
    debug: [
      'The output contains gaps where zeroes were skipped. Which pointer advanced too soon?',
      'Advance the write position only when keeping an item.',
    ],
    mixed: [
      'Keep each value at most twice in a sorted list. Which earlier item matters?',
      'Compare against the kept item two positions before the write index.',
    ],
  },
  'fixed-sliding-window': {
    reflection:
      'Require at least seven days. Slide a seven-day total and divide the maximum total by seven once, since every denominator is the same.',
    reading: 'two-pointers-window',
    concepts: [
      'A two-day sales total changes by one incoming and one outgoing day. Its width stays two.',
      'A three-letter vowel count changes only when the entering or leaving character is a vowel.',
    ],
    traces: [
      [
        'Compare width-two totals in [6, 2, 5].',
        'First total is 8.',
        'Subtract 6 and add 5. The new total is 7, so 8 wins.',
      ],
      [
        'Count vowels in width-three windows of team.',
        'tea contains e and a, giving 2.',
        'eam loses t and gains m. Neither changes the count.',
      ],
    ],
    comparisons: [
      'Adding k entries for every start costs O(nk). Rolling the sum takes O(n) time and O(1) working space with indexed input.',
      'Storing all window totals takes O(n) space. Keeping just the best total avoids that list.',
    ],
    edges: [
      ['What if k equals the length?', 'There is one window.'],
      ['What if k exceeds the length?', 'Reject the request or report that no full window exists.'],
    ],
    debug: [
      'All gains are negative but the answer is zero. Why?',
      'Initialize the best value with a real window.',
    ],
    mixed: [
      'Count windows matching a word’s letter counts. Which state replaces the sum?',
      'Keep character counts and update the two changed letters.',
    ],
  },
  'dynamic-sliding-window': {
    reflection:
      'Update both endpoints only for a strictly longer valid run. For [2, 1, 4, 1] the earliest longest run uses indices 0 and 1.',
    reading: 'two-pointers-window',
    concepts: [
      'A shopper adds nonnegative prices until the budget breaks. Removing from the left can only reduce the cost.',
      'A playlist allows no repeated song. After a repeat, move the start past the earlier copy if it remains inside.',
    ],
    traces: [
      [
        'Use budget 4 on [2, 3, 1].',
        'Adding 3 takes the total to 5. Drop 2.',
        'Add 1 to make 4. The longest run is [3, 1].',
      ],
      [
        'Read abba without repeating letters.',
        'At the second b, move the start to index 2.',
        'The old a is outside. Keep the start at 2 and obtain ba.',
      ],
    ],
    comparisons: [
      'Trying every start and end takes O(n²) even with running totals. Each boundary advances at most n times in the nonnegative budget scan.',
      'Searching the current text for every repeat can take O(n²). A last-position map takes expected O(n) time and O(distinct characters) space.',
    ],
    edges: [
      ['Do zero prices fit a zero budget?', 'Yes. Keep them while the total remains zero.'],
      ['Can a negative price rescue an earlier excess?', 'Yes. That invalidates this discard rule.'],
    ],
    debug: [
      'Removing once still leaves an expensive window. What must change?',
      'Shrink repeatedly until the total fits.',
    ],
    mixed: [
      'Find the longest run containing at most two fruit types. What does the window track?',
      'Count each type and remove zero-count keys before testing the limit.',
    ],
  },
  'kadanes-algorithm': {
    reflection:
      'Remember the start whenever restarting. Copy it and the current end when the global record improves. The gain 5 spans indices 1 through 3.',
    reading: 'dynamic-programming',
    concepts: [
      'For daily gains, a negative running total makes any future extension worse. Start over when that helps.',
      'A best streak may finish before the last day. Keep the best ending here separately from the best ever.',
    ],
    traces: [
      ['Trace [4, −8, 3].', 'The best ending falls from 4 to −4.', 'Restart at 3. The overall best stays 4.'],
      [
        'Trace [−4, −2, −7].',
        'Restart at −2 because extending would give −6.',
        '−7 cannot improve the record. The best nonempty sum is −2.',
      ],
    ],
    comparisons: [
      'Enumerating all intervals with running sums takes O(n²). One best ending per index gives O(n) time.',
      'A full table uses O(n) space. Two running numbers suffice, although the shown Python slice copies n − 1 entries.',
    ],
    edges: [
      ['What is the answer for [−5]?', '−5, because the slice must be nonempty.'],
      ['How should empty input behave?', 'Reject it or define a separate empty-result policy before indexing.'],
    ],
    debug: [
      'The function returns 3 for [4, −8, 3]. Which result was returned?',
      'The final ending sum replaced the global best.',
    ],
    mixed: [
      'Allow a streak to wrap around midnight. How can a minimum help?',
      'Compare the ordinary best with total minus the smallest internal slice, excluding an empty complement.',
    ],
  },
  'cyclic-sort': {
    reflection:
      'If the item is misplaced and its home already holds that label, record the duplicate and advance. Swapping equal values would never finish.',
    reading: 'sorting-algorithms',
    concepts: [
      'Each ticket numbered 1 through n has a unique home at index number minus one. A successful swap settles at least one ticket.',
      'A locker inspector can locate a missing label after placement. A mismatched slot identifies a missing number if duplicates are handled safely.',
    ],
    traces: [
      ['Place [2, 3, 1].', 'Exchange 2 with slot 1 to get [3, 2, 1].', 'Move 3 to slot 2 and obtain [1, 2, 3].'],
      [
        'Check [2, 2, 1] with a duplicate guard.',
        'The first 2 already has a twin at its home. Skip the swap.',
        'Move 1 home to obtain [1, 2, 2]. Label 3 is missing.',
      ],
    ],
    comparisons: [
      'Comparison sorting takes O(n log n) with a standard mergesort. Direct placement needs O(n) swaps because every successful swap fills a home.',
      'A separate presence table uses O(n) space. Reordering the input needs O(1) extra space when mutation is allowed.',
    ],
    edges: [
      ['Where does label 1 go?', 'Slot 0, because subtracting one converts the label to a zero-based index.'],
      ['Can label 0 be processed?', 'Reject it before using −1 as an index.'],
    ],
    debug: [
      'The loop hangs on [1, 1]. Why?',
      'Swapping identical values cannot change the state. Check the destination first.',
    ],
    mixed: [
      'Return every missing number and duplicate. What comes after placement?',
      'Scan mismatched slots and deduplicate repeated labels with a set if necessary.',
    ],
  },
  'merge-intervals': {
    reflection:
      'For half-open intervals merge only when the new start is strictly less than the last end. [1, 3) and [3, 5) stay separate.',
    reading: 'sorting-algorithms',
    concepts: [
      'For closed bookings sorted by start, only the last merged interval can overlap the next booking.',
      'A repair starting at time 5 touches one ending at 5. Closed intervals share that point, while half-open bookings can use it separately.',
    ],
    traces: [
      [
        'Merge [1, 7] and [3, 4].',
        '3 falls inside the first interval.',
        'Keep the greater end, 7. The merged interval is [1, 7].',
      ],
      [
        'Merge [1, 2], [2, 4], [6, 7] as closed intervals.',
        'The first two share 2 and become [1, 4].',
        '6 is beyond 4. Append [6, 7].',
      ],
    ],
    comparisons: [
      'Comparing every pair costs O(n²). Sorting costs O(n log n) and the ordered merge then takes O(n).',
      'Marking every time unit needs space proportional to the calendar range. Sorted endpoints use O(n) space including the result.',
    ],
    edges: [
      ['What happens to identical closed intervals?', 'They produce one interval.'],
      ['What happens to an empty list?', 'The result is empty.'],
    ],
    debug: [
      'A nested booking shortens the combined interval. Why?',
      'Replacing the end unconditionally loses coverage. Keep the maximum.',
    ],
    mixed: [
      'Find shared free time for several employees. How can you reuse a merge?',
      'Flatten and merge busy slots then report positive gaps between consecutive merged slots.',
    ],
  },
  'matrix-traversal-simulation': {
    reflection: 'One column reads top to bottom. Rows [1, 2], [3, 4], [5, 6] produce [1, 2, 4, 3, 5, 6].',
    reading: 'two-dimensional-arrays',
    concepts: [
      'A scanner travels left to right across the first row and reverses direction on each following row.',
      'In a single-column grid the direction still changes. Each row contains only one cell so the order remains top to bottom.',
    ],
    traces: [
      [
        'Visit [[1, 2], [3, 4]].',
        'Row zero contributes 1 then 2.',
        'Row one contributes 4 then 3. The path is [1, 2, 4, 3].',
      ],
      [
        'Visit rows ABC, DEF and GHI.',
        'Read ABC, then FED.',
        'Reverse again for GHI. The full route is ABCFEDGHI.',
      ],
    ],
    comparisons: [
      'Sorting every cell by a route number takes O(N log N) for N cells. Row and column loops visit N cells in O(N).',
      'Copying an entire reversed grid uses O(N) extra space. Direction-aware indices need O(1) working space beyond the output.',
    ],
    edges: [
      ['What if there are no rows?', 'Return an empty route.'],
      ['Which direction is row index 2?', 'Left to right because 2 is even.'],
    ],
    debug: [
      'A two-by-three grid loses its third column. Why?',
      'The loop used the number of rows instead of the row length.',
    ],
    mixed: [
      'Rotate a rectangular grid before scanning. How can you avoid a copy?',
      'For a clockwise turn map new cell (r,c) to old cell (height−1−c,r).',
    ],
  },
  'fast-slow-pointers': {
    reflection:
      'On [1, 2, None] the fast pointer reaches index 2. Its next entry is None, so the second condition prevents another two hops.',
    reading: 'fast-slow-pointers',
    concepts: [
      'Two runners start at one node. On a cycle, the faster runner gains one link per turn until both occupy the same node.',
      'On a finite list, two hops for each single hop also locate the middle when the faster runner reaches the end.',
    ],
    traces: [
      [
        'Follow 0 → 1 → 2 → end.',
        'After one turn the runners are at 1 and 2.',
        'Node 2 has no successor. Stop without reporting a cycle.',
      ],
      [
        'Follow 0 → 1 → 1.',
        'The slow runner reaches 1. The fast runner also ends at 1.',
        'Both moved and met, confirming the self-loop.',
      ],
    ],
    comparisons: [
      'Recording every visited index needs O(n) space. Two positions detect a cycle in O(n) time and O(1) extra space.',
      'Counting nodes and walking halfway needs a second pass on a finite list. The speed difference finds the middle in one pass.',
    ],
    edges: [
      ['How do you handle an empty chain?', 'Start with a missing head and stop before indexing.'],
      ['Does 0 → 0 contain a cycle?', 'Yes. Both runners return to 0 after moving.'],
    ],
    debug: [
      'Every chain looks cyclic. When was equality checked?',
      'Compare after the moves rather than at the shared starting position.',
    ],
    mixed: [
      'Locate the cycle entry after a meeting. Which positions move next?',
      'Reset one runner to the head, then move both one link at a time until they meet.',
    ],
  },
  'in-place-linked-list-reversal': {
    reflection: 'Starting with 2 → 1 → 0 → end restores the route 0 → 1 → 2 → end. Node 0 becomes the head again.',
    reading: 'linked-list',
    concepts: [
      'Reverse a route by changing one arrow at a time. The previous node heads the reversed part and the current node starts the untouched part.',
      'Undoing a reversal begins at the new head. Starting at the old head would visit only the new tail.',
    ],
    traces: [
      ['Reverse A → B → end.', 'Save B, then point A to end.', 'Point B to A. The route now starts at B.'],
      [
        'Reverse the single node Q.',
        'Save its missing successor and point Q to end.',
        'The current node is absent. Return Q as the head.',
      ],
    ],
    comparisons: [
      'Repeatedly finding the tail of a singly linked list costs O(n²). Reversing each link once takes O(n).',
      'A stack of nodes takes O(n) storage. Keeping previous, current and following needs O(1) extra space.',
    ],
    edges: [
      ['What should reversing an empty list return?', 'An empty head.'],
      ['Which node ends a reversed chain?', 'The original head, whose next link becomes empty.'],
    ],
    debug: [
      'Only the original head survives. What was lost?',
      'The successor must be saved before overwriting the link.',
    ],
    mixed: [
      'Check whether a list is a palindrome using little memory. How can two techniques help?',
      'Find the midpoint, reverse the second half, compare corresponding values and restore the links.',
    ],
  },
  'monotonic-stack': {
    reflection: 'Pop when the current temperature is strictly lower. For [20, 18, 21] the waits become [1, 0, 0].',
    reading: 'stacks-queues',
    concepts: [
      'A stack holds days waiting for a warmer day. Their temperatures never increase from bottom to top.',
      'A stock span counts how far a price reaches backwards. Remove prices no greater than today and add their stored spans.',
    ],
    traces: [
      [
        'Process temperatures [10, 10, 11].',
        'Both equal days wait for a higher value.',
        '11 resolves day 1 after one day and day 0 after two. Return [2, 1, 0].',
      ],
      [
        'Process [9, 7, 8].',
        '7 waits above 9. The next 8 resolves only 7.',
        '9 and 8 have no warmer successors. Return [0, 1, 0].',
      ],
    ],
    comparisons: [
      'Searching forward from each day can cost O(n²). Each index enters and leaves the stack at most once, giving O(n) time.',
      'Saving all pairs of hotter days could require O(n²) space. Unresolved indices and answers each use O(n).',
    ],
    edges: [
      ['What if all days get colder?', 'Every wait stays zero.'],
      ['What if the next day is equally warm?', 'It does not resolve a strictly warmer request.'],
    ],
    debug: [
      'The stack returns the temperature change instead of the wait. What should be subtracted?',
      'Subtract the earlier index from the current index.',
    ],
    mixed: [
      'Find the largest rectangle in a histogram. Which second calculation follows a pop?',
      'Use the previous smaller boundary and current index to measure width, then multiply by height.',
    ],
  },
  'monotonic-deque': {
    reflection:
      'Drop indices at most i − 3 and discard larger or equal values from the back before inserting. For [5, 1, 4] the only minimum is 1.',
    reading: 'queue-deep-dive',
    concepts: [
      'A double-ended queue keeps possible maxima in decreasing value order. Expired indices leave the front and weaker candidates leave the back.',
      'For a rolling minimum, reverse the value comparison. The smallest surviving value then leads.',
    ],
    traces: [
      [
        'Find width-two maxima of [3, 3, 1].',
        'The newer 3 can replace the older 3 and lasts longer. Report 3.',
        'After adding 1 the newer 3 still leads. Report 3 again.',
      ],
      [
        'Find width-two maxima of [8, 4, 6].',
        '8 leads the first pair.',
        '8 expires. The incoming 6 beats 4 and becomes the new maximum.',
      ],
    ],
    comparisons: [
      'Scanning each width-k window takes O(nk). Each candidate enters once and leaves at most once, giving O(n) time.',
      'Storing all past values takes O(n). An actual deque stores at most k candidates. The JavaScript array with a head offset can retain stale slots.',
    ],
    edges: [
      ['What happens with width one?', 'Every value is its own maximum.'],
      ['What if k is zero?', 'Reject it because an empty window has no maximum.'],
    ],
    debug: [
      'A duplicate disappears too early. Why?',
      'Removing by value can delete the newer copy. Expire by index.',
    ],
    mixed: [
      'Find the longest window with maximum minus minimum at most 3. Which structures help?',
      'Maintain a decreasing deque and an increasing deque while advancing the left boundary as needed.',
    ],
  },
  'modified-binary-search': {
    reflection:
      'The right endpoint repeatedly moves to the middle. The first item survives as the minimum, even when the list has one item.',
    reading: 'binary-search',
    concepts: [
      'A rotated sorted list has a break before the smallest value. Comparing the middle with the right endpoint locates the side containing the minimum.',
      'In a fully sorted interval the first value is already smallest. Keeping the middle when uncertain preserves that possibility.',
    ],
    traces: [
      [
        'Find the minimum in [2, 3, 4, 1].',
        '3 exceeds 1, so drop everything through 3.',
        '4 exceeds 1, leaving 1.',
      ],
      ['Find the minimum in [1, 2, 3].', '2 is smaller than 3. Keep [1, 2].', '1 is smaller than 2. Keep 1.'],
    ],
    comparisons: [
      'A direct scan needs O(n) comparisons. With distinct values the candidate interval halves, yielding O(log n) time and O(1) space.',
      'Sorting again costs O(n log n). If all you need is the minimum, keep the rotation and shrink the candidate interval.',
    ],
    edges: [
      ['What if only 7 remains?', 'Return 7 without another comparison.'],
      [
        'What if endpoints repeat?',
        'Equality may give no useful side. A duplicate-aware search can take linear time.',
      ],
    ],
    debug: [
      'The minimum at the midpoint vanishes. What is the safe upper bound?',
      'Keep mid itself when the minimum may be there.',
    ],
    mixed: [
      'Find a target in a rotated list of unique numbers. How can the minimum help?',
      'Find the pivot then perform a normal binary search in the appropriate sorted part.',
    ],
  },
  'binary-search-on-answer': {
    reflection:
      'At speed 2 the piles require five hours. Speed 3 takes three hours and works. Faster speeds cannot increase either rounded-up time.',
    reading: 'binary-search-on-answer',
    concepts: [
      'A speed is feasible when all work finishes on time. If one speed works, every greater speed works too.',
      'A delivery truck also has a smallest feasible capacity. Load items in order and count the days a candidate capacity needs.',
    ],
    traces: [
      [
        'Eat piles [3, 6] within four hours.',
        'Speed 2 needs 2 + 3 hours. It fails.',
        'Speed 3 needs 1 + 2 hours. The minimum is 3.',
      ],
      [
        'Ship [2, 3, 4] in two days.',
        'Capacity 4 needs three loads.',
        'Capacity 5 fits [2, 3] then [4]. It is the first success.',
      ],
    ],
    comparisons: [
      'Trying every speed through M costs O(nM). Halving the speed range costs O(n log(M + 1)) with a scan of n piles per trial.',
      'Listing every split of a package sequence can take exponential time. For a fixed capacity a greedy scan gives the fewest loads in linear time.',
    ],
    edges: [
      ['Can two nonempty piles be finished in one hour?', 'No. Each needs its own hour.'],
      ['How much time does a pile of 1 take at speed 9?', 'One full hour.'],
    ],
    debug: [
      'The reported speed is too low. Which division may undercount?',
      'Round each pile’s time upward before summing.',
    ],
    mixed: [
      'Find the smallest daily reading allowance for ordered chapters. How can you check capacity?',
      'Greedily fill each day without splitting chapters, then binary search the limit.',
    ],
  },
  'top-k-elements-heap': {
    reflection:
      'Negate each score and cap the heap at size three. The smallest negative represents the largest retained original, so removing it keeps the three smallest originals.',
    reading: 'heap',
    concepts: [
      'A minimum heap of size k retains the largest k scores. Its root is the smallest winner.',
      'For the smallest k prices, reverse the comparison so the most expensive retained price can leave first.',
    ],
    traces: [
      [
        'Keep the two largest of [3, 8, 4].',
        '3 and 8 fill the heap.',
        '4 replaces 3. The smaller retained score is 4.',
      ],
      [
        'Keep the two largest of [6, 6, 1].',
        'Both copies of 6 qualify.',
        '1 leaves immediately. The second largest is 6.',
      ],
    ],
    comparisons: [
      'Sorting all scores takes O(n log n). A bounded heap uses O(n log(k + 1)) time and O(k) extra space.',
      'Rescanning k winners for the smallest each time takes O(nk). A heap exposes the smallest winner at its root in constant time.',
    ],
    edges: [
      ['What if k exceeds the count?', 'There is no kth score.'],
      ['What happens for k equal to one?', 'The retained value is the running maximum.'],
    ],
    debug: [
      'The program keeps the smallest scores. Which item is being evicted?',
      'For the largest k, evict the smallest whenever the heap grows past k.',
    ],
    mixed: [
      'Find the k most frequent words. What must happen before ranking?',
      'Count words with a map and rank the counts, specifying how ties are broken.',
    ],
  },
  'two-heaps': {
    reflection: 'The sorted stream becomes [2, 5, 8, 9]. The two middle values give (5 + 8) / 2 = 6.5.',
    reading: 'heap',
    concepts: [
      'Split a queue of numbers into a lower and upper half. The largest lower value never exceeds the smallest upper value.',
      'When both halves have equal size, the median lies halfway between their bordering values. Otherwise the lower half holds one extra.',
    ],
    traces: [
      ['Insert [2, 8].', 'The first median is 2.', 'The middle pair is 2 and 8. Their average is 5.'],
      [
        'Insert 4 into halves [2] and [8].',
        '4 belongs between the two boundaries.',
        'Keep [2, 4] below and [8] above. The median is 4.',
      ],
    ],
    comparisons: [
      'Sorting the entire stream after each insertion can take O(n² log n). Two heaps take O(log n) per insertion and O(n) space.',
      'Maintaining a sorted array can shift O(n) items per insertion. Heap boundaries still allow O(1) median queries without those shifts.',
    ],
    edges: [
      ['What is the median of two identical fives?', 'Both central values are 5, so their average is 5.'],
      ['What is the median of an empty stream?', 'Undefined. Wait for a value before reading a root.'],
    ],
    debug: [
      'The lower median has the wrong sign in Python. What was stored?',
      'Negated values simulate a maximum heap, so negate again on retrieval.',
    ],
    mixed: [
      'Calculate a moving median over only the last k items. Which values must leave?',
      'Track expired values in a count map, discard stale roots and rebalance the live sizes.',
    ],
  },
  'k-way-merge': {
    reflection:
      'Use itertools.islice on the merge iterator with a stop of 2. Only [1, 2] is collected and the remaining entries can stay unread.',
    reading: 'heap',
    concepts: [
      'Each sorted line exposes its smallest item first. The least of these heads is the next item in the combined order.',
      'Merging log files works if each file is already time ordered. A source index can break timestamp ties.',
    ],
    traces: [
      [
        'Merge [1, 5] with [2, 3].',
        'Emit 1. Its replacement 5 must wait behind 2.',
        'Emit 2 then 3, then the remaining 5.',
      ],
      [
        'Merge [], [2] and [2, 4].',
        'Skip the empty source. Both heads equal 2.',
        'Emit both copies before 4. The output is [2, 2, 4].',
      ],
    ],
    comparisons: [
      'Sorting N combined entries costs O(N log N). A heap over k heads costs O(k + N log(k + 1)) with O(k) working storage.',
      'Checking every head for each output costs O(Nk). Heap replacement only updates a path. Collecting all outputs still uses O(N) storage.',
    ],
    edges: [
      ['What if every source is empty?', 'The merged output is empty.'],
      ['Can [4, 1] be a source?', 'No. An unseen 1 would arrive too late.'],
    ],
    debug: [
      'The output drops equal timestamps. What should distinguish entries?',
      'Keep a separate source and position for every heap entry.',
    ],
    mixed: [
      'Find the tenth smallest matrix value with sorted rows. When can merging stop?',
      'Stop after ten removals, counting repeated values separately.',
    ],
  },
  'tree-dfs': {
    reflection: 'Print after all child calls return. D finishes before B, then C, then A. That is postorder.',
    reading: 'binary-tree',
    concepts: [
      'Depth-first search finishes one branch before its sibling. A call remembers where to resume when a child finishes.',
      'A folder-size calculation visits children before adding their sizes. That reverses the timing of the parent action.',
    ],
    traces: [
      [
        'Visit A with children B and C, where B has D. Use preorder.',
        'Print A, then B, then D.',
        'Return to A and print C. The order is A B D C.',
      ],
      ['Use postorder on the same tree.', 'Finish D before B.', 'Finish C and finally A. The order is D B C A.'],
    ],
    comparisons: [
      'Repeatedly searching from the root for each path can cost O(n²) on a chain. One traversal visits n nodes in O(n).',
      'Copying a full path on every descent can cost quadratic time on a chain. Recursive traversal alone keeps O(height) active calls.',
    ],
    edges: [
      ['What happens at a leaf?', 'Its child loop is empty and control returns.'],
      [
        'What if the chain is extremely deep?',
        'Use an explicit stack to avoid exhausting the language call stack.',
      ],
    ],
    debug: [
      'A parent prints twice around its children. Why?',
      'Choose one visit point for output, before or after child traversal.',
    ],
    mixed: [
      'Find every root-to-leaf path with a target sum. What extra state travels with each call?',
      'Carry the remaining sum and maintain a path that is restored when returning.',
    ],
  },
  'tree-bfs': {
    reflection:
      'Read the queue length before processing each layer. The widths are 1, 2 and 1 for A, then B and C, then D.',
    reading: 'queue-deep-dive',
    concepts: [
      'Breadth-first search serves the oldest waiting node first. All nodes at a given depth therefore precede their children.',
      'A team chart can be printed one level at a time by remembering the queue length before adding the next level.',
    ],
    traces: [
      [
        'Visit A with children B and C, where B has D.',
        'After A the queue is [B, C]. Visiting B adds D at the back.',
        'Visit C then D. The order is A B C D.',
      ],
      [
        'Count level widths for a root with two leaf children.',
        'Process one root. It adds two children.',
        'Process both children. Nothing remains. Widths are [1, 2].',
      ],
    ],
    comparisons: [
      'Scanning the tree separately for each level can take O(n²) on a chain. A queue visits each node once in O(n).',
      'Removing the first array item by shifting can cost linear time per removal. A deque takes O(1) per end operation and uses O(maximum width) live storage.',
    ],
    edges: [
      ['What is the first level of a single-node tree?', 'Just the root.'],
      ['What is queued for an empty tree?', 'Nothing. Do not enqueue a missing root.'],
    ],
    debug: [
      'A grandchild appears before a waiting sibling. Why?',
      'Removing the newest entry changed the queue into a stack.',
    ],
    mixed: [
      'Return the view from the right side of a tree. Which nodes should be saved?',
      'Process one level at a time from left to right and keep its final node.',
    ],
  },
  'trie-prefix-tree': {
    reflection:
      'No character nodes are new. Mark the existing e node as the end of te without deleting its children.',
    reading: 'strings',
    concepts: [
      'A prefix tree shares the initial letters of related words. A path marks a prefix and a separate flag marks a complete word.',
      'A contact search for an follows two edges once, then looks below that node for names such as Ana and Anil after normalizing case.',
    ],
    traces: [
      [
        'Insert car then cat.',
        'Reuse c and a. The last letters take separate edges.',
        'Both words end below ca. Searching for the word ca still fails.',
      ],
      [
        'Insert te when tea is stored.',
        'Follow the existing t and e edges.',
        'Add the end flag at e. Both te and tea now succeed.',
      ],
    ],
    comparisons: [
      'Scanning n words of length up to L for each prefix can cost O(nL). A trie follows p edges for a prefix of length p with expected constant-time child lookup.',
      'Storing separate prefix strings can copy O(L²) characters per word. A trie stores at most one new node per inserted character, plus child maps.',
    ],
    edges: [
      ['Does adding a word twice need two paths?', 'No. Reuse the path and its end mark for a set of words.'],
      ['Can the empty word be stored?', 'Yes, by marking the root as a complete word.'],
    ],
    debug: [
      'The program accepts every prefix as a word. Which check is missing?',
      'Check the end marker after consuming all letters.',
    ],
    mixed: [
      'Find dictionary words on a letter grid. How do you stop impossible branches?',
      'Carry the current trie node during backtracking and stop at a missing edge.',
    ],
  },
  'graph-bfs-multi-source': {
    reflection:
      'Start stops 0, 2 and 4 at distance zero. Stops 1 and 3 are one hop away. The result is [0, 1, 0, 1, 0].',
    reading: 'graphs',
    concepts: [
      'Several help desks open together. Each starts at distance zero. The first wave to a room gives its minimum number of equal-cost steps.',
      'A delay spreading across a grid is measured in rounds. Add all initial cells before processing the first round.',
    ],
    traces: [
      [
        'Use sources 0 and 3 on a four-stop line.',
        'Distances start [0, ?, ?, 0].',
        'One step reaches 1 and 2 from opposite sides. Return [0, 1, 1, 0].',
      ],
      [
        'Use source A with links A–B and C–D only.',
        'Mark A at zero and B at one.',
        'C and D never enter the queue. Keep them unreachable.',
      ],
    ],
    comparisons: [
      'Running a separate traversal for each of k sources costs O(k(V + E)). A shared queue visits V vertices and scans E links in O(V + E).',
      'Repeatedly scanning all cells per wave can be quadratic on a long line. Recording first visits and a queue needs O(V) additional space.',
    ],
    edges: [
      ['What if every stop is a source?', 'All distances are zero.'],
      ['What if no source exists?', 'Every stop remains unreachable.'],
    ],
    debug: [
      'One desk gets an unfair head start. Why?',
      'The first search finished before the other starting nodes were queued.',
    ],
    mixed: [
      'Find the nearest open clinic around blocked roads. What changes for unequal travel times?',
      'Initialize all clinics at distance zero and use a minimum priority queue for nonnegative weights.',
    ],
  },
  'topological-sort': {
    reflection: 'A B C D and A D B C both work. C must follow A and B, while D only has to follow A.',
    reading: 'graphs',
    concepts: [
      'A lesson is ready when its count of unmet requirements reaches zero. Finishing it reduces each dependent lesson’s count.',
      'A circular requirement leaves a group waiting forever. Compare the number of processed tasks with the total to detect that failure.',
    ],
    traces: [
      ['C requires both A and B.', 'Finish A. C still needs B.', 'Finish B. C is ready. One order is A B C.'],
      [
        'A requires B and B requires A.',
        'Each starts with one unmet requirement.',
        'The ready queue is empty. No complete order exists.',
      ],
    ],
    comparisons: [
      'Rescanning all tasks after each completion can take quadratic time. A ready queue processes V tasks and E dependencies in O(V + E).',
      'Checking all candidate permutations can require V! trials. Tracking counts, outgoing links and a queue needs O(V + E) storage.',
    ],
    edges: [
      ['Can either independent lesson go first?', 'Yes. An ordering need not be unique.'],
      ['What if a lesson requires itself?', 'Its count cannot reach zero without first finishing itself.'],
    ],
    debug: [
      'The project appears before its requirements. Were the arrows reversed?',
      'Draw edges from each prerequisite to the task it releases.',
    ],
    mixed: [
      'Find the earliest finish time for a project with unlimited workers. What travels along each edge?',
      'Propagate the maximum predecessor finish time and add each task’s own duration.',
    ],
  },
  'union-find-disjoint-set': {
    reflection:
      'For 0 → 1 → 2, looking up 0 first takes two links. Set its parent to root 2 during that lookup and the next lookup takes one link.',
    reading: 'graphs',
    concepts: [
      'A component is a group of connected sites. Following each parent chain reaches the representative of its group.',
      'Joining two sites already in the same group closes an undirected cycle. Their immediate parents may differ even when their representatives match.',
    ],
    traces: [
      [
        'Add links A–B then B–C.',
        'Join the groups of A and B.',
        'Join C to that group. A and C now have the same representative.',
      ],
      [
        'Test A–C after joining A–B and B–C.',
        'Follow both parent chains to their roots.',
        'The roots agree. The new link is redundant.',
      ],
    ],
    comparisons: [
      'Running a fresh graph search per link can cost O(V + E) per query. The simple parent-chain code needs at most O(V) per root lookup and O(V) storage.',
      'Relabelling all members on every merge can take linear time. Linking roots avoids this scan. Union by size limits height to O(log V) even without compression.',
    ],
    edges: [
      ['Is a site connected to itself?', 'Yes, even before any links are added.'],
      ['Does a repeated link add a new component?', 'No. The roots already agree.'],
    ],
    debug: [
      'A connected pair is marked separate. What should be compared?',
      'Walk to both roots before comparing, even if the immediate parents differ.',
    ],
    mixed: [
      'Build the cheapest connecting network. How can sorting help?',
      'Process edges from cheapest to most expensive and join only different components.',
    ],
  },
  'shortest-path-weighted': {
    reflection:
      'Record A as the predecessor of B, then replace the predecessor of C with B when the cost drops to 5. Reverse C, B, A to recover the trip.',
    reading: 'graphs',
    concepts: [
      'A route with fewer stops can cost more. Dijkstra chooses the cheapest unsettled distance when edge costs are nonnegative.',
      'A queued route can become outdated. If its price exceeds the recorded best price for its destination, skip it.',
    ],
    traces: [
      [
        'Travel A to C directly for 9 or through B for 3 then 2.',
        'Offer B at 3 and C at 9.',
        'Taking B improves C to 5. Ignore the older 9.',
      ],
      [
        'Start at A with only A → B costing 0. Find C.',
        'A and B both cost 0 because the edge is free.',
        'C has no route. Report unreachable instead of a zero fare.',
      ],
    ],
    comparisons: [
      'Trying every simple route can take exponential time. With a heap and stale entries skipped, at most E successful improvements cost O(E log(E + 1)) plus initialization.',
      'Scanning all vertices for every next minimum costs O(V²) on top of edge scans. A heap avoids this but may hold O(E) queued offers alongside O(V) distances.',
    ],
    edges: [
      ['May an edge cost zero?', 'Yes. Zero does not violate the nonnegative requirement.'],
      [
        'Can a negative fare invalidate the settled distance?',
        'Yes. Use a method supporting negative edges and check for negative cycles.',
      ],
    ],
    debug: [
      'The algorithm returns the expensive direct trip. When was the destination accepted?',
      'Stop on its cheapest valid removal from the heap, not first discovery.',
    ],
    mixed: [
      'Return the actual cheapest route. What does the map save on improvement?',
      'Save the predecessor for each cheaper distance, then follow links backwards and reverse the result.',
    ],
  },
  backtracking: {
    reading: 'backtracking',
    concepts: [
      'Build a code one character at a time. Each call owns the decisions made so far and explores every valid next choice.',
      'When identical neighbours are forbidden, AA cannot lead to a valid code. Discard that branch before exploring longer strings.',
    ],
    traces: [
      [
        'List codes of length two over A and B.',
        'Starting with A gives AA and AB.',
        'Starting with B gives BA and BB.',
      ],
      [
        'Forbid equal neighbours for length two.',
        'From A only B is allowed, giving AB.',
        'From B only A is allowed, giving BA.',
      ],
    ],
    comparisons: [
      'Generating and filtering all 2^n binary codes inspects invalid branches. Early rejection can avoid many branches, though unrestricted output still costs O(n × 2^n) characters.',
      'Keeping every result in memory needs space for every output character. Printing as you go avoids that list, but immutable prefixes along n calls can use O(n²) live characters.',
    ],
    edges: [
      ['How many length-zero codes are there?', 'One empty code.'],
      ['Can pruning a valid prefix lose solutions?', 'Yes. Prune only when no completion can satisfy the rule.'],
    ],
    debug: [
      'One branch includes letters left by its sibling. What step is missing?',
      'Undo the append after returning when sharing a mutable path.',
    ],
    mixed: [
      'Count valid codes without printing them. Which subproblems repeat?',
      'Cache the count by remaining length and last letter when only equal neighbours are forbidden.',
    ],
    reflection: 'After A skip another A and after B skip another B. AB and BA are the only remaining codes.',
  },
  'dynamic-programming': {
    reading: 'dynamic-programming',
    concepts: [
      'A state records the best known answer for one smaller amount. With unlimited coins the last coin leaves another amount solved earlier.',
      'Fewest coins and number of combinations are different questions. A minimum compares alternatives while a count adds ways to reach a total.',
    ],
    traces: [
      [
        'Make 6 with coins 1, 3 and 4.',
        'Taking 4 leaves 2, needing two more ones.',
        'Taking 3 leaves 3. Two threes win with 2 coins.',
      ],
      [
        'Make 3 with only coin 2.',
        'Amount 0 costs zero coins and amount 1 is unreachable.',
        'Amount 3 needs amount 1 after taking 2. Return impossible.',
      ],
    ],
    comparisons: [
      'Enumerating coin sequences repeats the same remainders. Trying c coin values at each of A amounts takes O(Ac) time and O(A) table storage.',
      'Trying only the largest coin is cheaper but can be wrong. Compare three coins for 4 + 1 + 1 with just two for 3 + 3.',
    ],
    edges: [
      ['How many coins make amount zero?', 'Zero, which supplies the base case.'],
      ['Can every positive amount be made without a unit coin?', 'No. Keep an explicit unreachable marker.'],
    ],
    debug: [
      'The code takes a minimum of no choices. Which assumption failed?',
      'Without coin 1, use a default unreachable value and check it before reporting a result.',
    ],
    mixed: [
      'Recover one optimal choice of coins. What extra information belongs in the table?',
      'Record a chosen coin at each improved amount and subtract it while walking back to zero.',
    ],
    reflection:
      'A minimum discards other valid choices. Start with one way to make zero, iterate coin types outside and add counts for increasing amounts. The four combinations are six ones, three ones and a three, two threes, or two ones and a four.',
  },
};
