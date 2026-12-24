/**
 * Plain-language editorial study lenses inspired by nine foundational DSA and
 * System Design books/authors.
 *
 * Originality note: Every summary, example, and takeaway here is written
 * originally in plain English as a study lens. No passages, chapter text,
 * diagrams, or copyrighted code are copied from any source book, and no
 * unverified page numbers or quotes are attributed to any author.
 */

export type TeachingLensDomain = 'dsa' | 'system-design';

export interface TeachingWriterLens {
  id:
    | 'bhargava'
    | 'wengrow'
    | 'karumanchi'
    | 'christian-griffiths'
    | 'cormen'
    | 'alex-xu'
    | 'vitillo'
    | 'kleppmann'
    | 'gaurav-sen';
  domain: TeachingLensDomain;
  author: string;
  workTitle: string;
  shortLabel: string;
  plainFocus: string;
  howToUseIt: string;
  questionToAsk: string;
}

export interface DsaTopicLensNote {
  topicId: string;
  visualPicture: string; // Bhargava lens — picture before formulas
  practicalTradeoff: string; // Wengrow lens — time vs. memory in plain words
  stepsAndTraps: string; // Karumanchi lens — exact steps & edge cases
  realWorldLimit: string; // Christian & Griffiths lens — everyday model & what it leaves out
  whyItWorks: string; // Cormen lens — simple correctness idea
}

export interface SystemDesignTopicLensNote {
  sdTopicId: string;
  plainTranslation: string; // Everyday words without unexplained acronyms
  scopeAndFlow: string; // Alex Xu (Vol. 1) lens — requirements, scale, and request path
  failureAssumption: string; // Roberto Vitillo lens — timeouts, retries, and partial failures
  dataGuarantee: string; // Martin Kleppmann lens — consistency, replication, durability
  interviewOrder: string; // Gaurav Sen lens — simple progression from problem to fix
}

export interface PlainAcronymEntry {
  term: string;
  fullName: string;
  plainMeaning: string;
  simpleExample: string;
}

export const TEACHING_WRITER_LENSES: readonly TeachingWriterLens[] = [
  {
    id: 'bhargava',
    domain: 'dsa',
    author: 'Aditya Bhargava',
    workTitle: 'Grokking Algorithms',
    shortLabel: 'Picture First',
    plainFocus: 'Start with a simple picture and a small example before writing symbols or Big-O.',
    howToUseIt: 'Sketch the input and trace two or three steps by hand until the move feels obvious.',
    questionToAsk: 'Can I draw what happens to this input on a napkin in 20 seconds?',
  },
  {
    id: 'wengrow',
    domain: 'dsa',
    author: 'Jay Wengrow',
    workTitle: 'A Common-Sense Guide to Data Structures and Algorithms',
    shortLabel: 'Everyday Trade-Offs',
    plainFocus: 'Compare how many steps an operation takes and how much extra memory it needs.',
    howToUseIt: 'Look at read, search, insert, and delete separately—no single structure wins at everything.',
    questionToAsk: 'Which operation happens most often, and what memory cost am I paying to speed it up?',
  },
  {
    id: 'karumanchi',
    domain: 'dsa',
    author: 'Narasimha Karumanchi',
    workTitle: 'Data Structures and Algorithms Made Easy',
    shortLabel: 'Steps & Edge Cases',
    plainFocus: 'Turn the idea into clear step-by-step code with no skipped leaps and explicit boundary checks.',
    howToUseIt: 'List empty input, one item, duplicates, and maximum values before you trust the code.',
    questionToAsk: 'Which small input or weird boundary could break my loop or pointer?',
  },
  {
    id: 'christian-griffiths',
    domain: 'dsa',
    author: 'Brian Christian & Tom Griffiths',
    workTitle: 'Algorithms to Live By',
    shortLabel: 'Real-World Model',
    plainFocus: 'Connect algorithms to everyday human decisions—and stay honest about where real life is messier.',
    howToUseIt: 'Treat analogies as intuition helpers, then list what the simple model ignores.',
    questionToAsk: 'Where does this real-life comparison help, and where does it stop being exact?',
  },
  {
    id: 'cormen',
    domain: 'dsa',
    author: 'Thomas H. Cormen',
    workTitle: 'Algorithms Unlocked',
    shortLabel: 'Why It Is Right',
    plainFocus: 'State the input contract clearly, show what stays true on every step, and derive the growth rate.',
    howToUseIt: 'A fast label like O(n) is a claim, not a proof. Say why no valid answer is ever skipped.',
    questionToAsk: 'What fact stays true before and after every single step of my loop?',
  },
  {
    id: 'alex-xu',
    domain: 'system-design',
    author: 'Alex Xu',
    workTitle: 'System Design Interview, Vol. 1',
    shortLabel: 'Scope & Flow',
    plainFocus: 'Start with clear requirements and rough traffic numbers, then trace a request from user to storage.',
    howToUseIt: 'Avoid naming boxes blindly; state what each box owns, how data moves, and where the bottleneck is.',
    questionToAsk: 'What breaks first when traffic grows 10x, and what trade-off fixes it?',
  },
  {
    id: 'vitillo',
    domain: 'system-design',
    author: 'Roberto Vitillo',
    workTitle: 'Understanding Distributed Systems',
    shortLabel: 'Failure Reality',
    plainFocus: 'Networks drop packets, replies arrive late, and machines freeze or restart mid-request.',
    howToUseIt: 'Always separate the happy path from timeouts, duplicate retries, backpressure, and recovery.',
    questionToAsk: 'What happens if the server finishes saving the work, then the reply is lost on the network?',
  },
  {
    id: 'kleppmann',
    domain: 'system-design',
    author: 'Martin Kleppmann',
    workTitle: 'Designing Data-Intensive Applications',
    shortLabel: 'Data Guarantees',
    plainFocus: 'Be exact about copies (replication), splits (partitioning), transactions, ordering, and durability.',
    howToUseIt: 'Never promise “always consistent” or “exactly once” without naming the exact protocol and limits.',
    questionToAsk: 'If two users write at the same moment or a leader crashes, what data does each reader see?',
  },
  {
    id: 'gaurav-sen',
    domain: 'system-design',
    author: 'Gaurav Sen',
    workTitle: 'System Design Lessons & Interview Walkthroughs',
    shortLabel: 'Stepwise Design',
    plainFocus: 'Build the simplest working design first, spot its weak point, and add complexity only when forced.',
    howToUseIt: 'Explain each upgrade as the answer to a concrete problem (latency, single point of failure, hot key).',
    questionToAsk: 'Why can’t a single simple server + database solve this yet?',
  },
];

export const DSA_WRITER_LENSES = TEACHING_WRITER_LENSES.filter((l) => l.domain === 'dsa');
export const SD_WRITER_LENSES = TEACHING_WRITER_LENSES.filter((l) => l.domain === 'system-design');

export const DSA_TOPIC_LENS_NOTES: Record<string, DsaTopicLensNote> = {
  'arrays-hashing': {
    topicId: 'arrays-hashing',
    visualPicture:
      'Think of numbered lockers in one straight row (array) plus a magic index card box (hash map) that jumps straight from a label to a locker.',
    practicalTradeoff:
      'Arrays give instant index reads with zero extra pointers, but inserting in the middle shifts neighbors. Hash maps buy near-instant lookup by spending extra memory.',
    stepsAndTraps:
      'Watch out for empty arrays, duplicate keys overwriting old counts, hash collisions in worst-case inputs, and 32-bit integer overflow when summing values.',
    realWorldLimit:
      'Everyday folders are labeled like hash maps, but real hash maps only hit average O(1) lookup—bad hashes or table resizing can still trigger slow steps.',
    whyItWorks:
      'Array slot i sits at base + i * itemSize, so address math finishes in one step. Hash lookup works reliably only when key equality and hashCode stay consistent.',
  },
  'two-pointers': {
    topicId: 'two-pointers',
    visualPicture:
      'Picture two fingers placed on a sorted number line—one on the smallest number, one on the largest—moving inward like closing scissors.',
    practicalTradeoff:
      'Checks pairs in O(n) time with O(1) extra memory instead of testing every pair in O(n²). Sorting first costs O(n log n) if data starts unsorted.',
    stepsAndTraps:
      'Move only one pointer when checking sums, use long before adding two big ints, and check while (l < r) so you do not pair an element with itself.',
    realWorldLimit:
      'Like scanning a bookshelf sorted by height, skipping a shelf works only because heights increase steadily—unsorted shelves break the shortcut.',
    whyItWorks:
      'When a[l] + a[r] is too small on a sorted array, pairing a[l] with any smaller index than r is even smaller, so advancing l never discards a valid pair.',
  },
  'sliding-window': {
    topicId: 'sliding-window',
    visualPicture:
      'Imagine a cardboard cutout sliding along a sentence: each move adds one new item on the right and drops one old item on the left.',
    practicalTradeoff:
      'Turns repeated O(n·k) window recounts into a single O(n) pass using O(1) or O(alphabet) memory.',
    stepsAndTraps:
      'Fixed windows assume 1 ≤ k ≤ n. Variable shrink-on-sum windows need non-negative values; a negative number can make a shrunk sum suddenly jump back up.',
    realWorldLimit:
      'Moving averages on weather or heart-rate charts work like sliding windows, but real streams must also handle missing readings and late data.',
    whyItWorks:
      'Both left and right pointers only move forward from 0 to n, so each element enters the window once and leaves at most once—total work stays linear.',
  },
  'prefix-sum-diff-array': {
    topicId: 'prefix-sum-diff-array',
    visualPicture:
      'A car odometer saves your running total from mile zero. Distance between two stops is just later reading minus earlier reading.',
    practicalTradeoff:
      'Pay O(n) memory and setup once to answer every range sum in O(1). For updates, difference arrays batch edits in O(1) each, then rebuild once.',
    stepsAndTraps:
      'Keep one index convention (half-open [l, r) with prefix[0] = 0). Seed seen.put(0, 1) for prefix-sum hash maps so ranges starting at index 0 are counted.',
    realWorldLimit:
      'Bank statements work like running totals, but live ledgers also need corrections, currency rounding rules, and safe overflow-free integers.',
    whyItWorks:
      'Prefix[r] - prefix[l] cancels every element before index l by subtraction, leaving only a[l] through a[r - 1]—even when negative numbers appear.',
  },
  'stacks-monotonic-stack': {
    topicId: 'stacks-monotonic-stack',
    visualPicture:
      'A stack is a pile of clean plates: only the top plate can move. A monotonic stack keeps only waiting elements arranged in rising or falling order.',
    practicalTradeoff:
      'Trades O(n) extra stack memory to answer “next greater / smaller” for every item in one linear pass instead of scanning right from every slot.',
    stepsAndTraps:
      'Store indexes (not just values) when you need distances or widths. Check whether equal values should pop (< vs. <=) and verify the stack is not empty before peeking.',
    realWorldLimit:
      'Browser back buttons and Undo menus are natural stacks, though real editors cap history size so old actions eventually drop off.',
    whyItWorks:
      'Each index is pushed once and popped at most once. The moment a taller value arrives, every shorter waiting item has just found its closest taller neighbor.',
  },
  'queues-monotonic-deque': {
    topicId: 'queues-monotonic-deque',
    visualPicture:
      'A queue is a single-file checkout line (first in, first out). A deque opens doors at both ends so expired or weaker items leave quickly.',
    practicalTradeoff:
      'Using an array-backed ring buffer (ArrayDeque) keeps push and pop O(1) without shifting the whole list like ArrayList.remove(0) does.',
    stepsAndTraps:
      'For sliding-window max, always expire indexes older than i - k + 1 from the front before reading the answer, and pop smaller values from the back.',
    realWorldLimit:
      'Fair service lines follow FIFO, yet real hospitals and networks add priority lanes, timeouts, and backpressure when queues fill up.',
    whyItWorks:
      'If a newer item is larger than an older item in the same window, the older one can never win again—dropping it preserves the true maximum in O(1) amortized time.',
  },
  'sorting-algorithms': {
    topicId: 'sorting-algorithms',
    visualPicture:
      'Merge sort splits a messy deck into halves until each pile has one card, then zips sorted piles together. Dutch flag groups 0s, 1s, and 2s into three colored buckets.',
    practicalTradeoff:
      'Merge sort guarantees O(n log n) and preserves equal-item order (stable) using O(n) extra space. Quicksort saves space on average but risks O(n²) with bad pivots.',
    stepsAndTraps:
      'In cyclic sort, guard a[v - 1] != v to avoid infinite loops on duplicates. In Dutch flag, do not move mid forward after swapping with hi because the new item is unread.',
    realWorldLimit:
      'Sorting mail or receipts is fastest when data is almost sorted—that is why languages like Java and Python use hybrid TimSort rather than pure textbook quicksort.',
    whyItWorks:
      'Comparison sorts must distinguish n! orders, so they need Ω(n log n) comparisons in the worst case. Counting/cyclic sorts break that floor only because input values lie in a known small range.',
  },
  'linked-lists': {
    topicId: 'linked-lists',
    visualPicture:
      'Think of a scavenger hunt where every clue points only to the next stop. You cannot jump straight to clue #7; you have to walk there.',
    practicalTradeoff:
      'Adding or removing after a known node swaps just two links in O(1), with no shifting. The price is O(n) walk time to find a position and extra pointer memory.',
    stepsAndTraps:
      'Save next before overwriting curr.next. Use a dummy head when the first node might change. Check fast != null && fast.next != null before stepping fast twice.',
    realWorldLimit:
      'Paper chains illustrate links well, but in real CPUs linked lists lose to arrays for most scans because jumping to scattered memory locations defeats the CPU cache.',
    whyItWorks:
      'In Floyd cycle detection, fast gains 1 step on slow per loop inside a cycle of length C, so their gap shrinks modulo C until they must land on the exact same node.',
  },
  'binary-search': {
    topicId: 'binary-search',
    visualPicture:
      'Open a thick dictionary in the middle. Seeing whether your word comes before or after lets you throw away half the book on every guess.',
    practicalTradeoff:
      'Cuts search from n checks to about log₂(n)—1,000,000 sorted items take at most 20 steps. Only pays off when data is sorted or an answer test is monotone.',
    stepsAndTraps:
      'Pick one interval convention (half-open [lo, hi) is easiest for boundaries) and stick to it. Compute mid = lo + (hi - lo) / 2 to avoid integer overflow.',
    realWorldLimit:
      'Searching “if speed x finishes on time, then x + 1 also finishes” models monotonic trade-offs, but real schedules have discrete breaks and hidden constraints.',
    whyItWorks:
      'Every comparison keeps the target inside the active interval while strictly shrinking its size—guaranteeing termination at the exact boundary.',
  },
  'trees-bst-nary': {
    topicId: 'trees-bst-nary',
    visualPicture:
      'A tree is a family chart upside down: one root at the top, branches leading to children. In a BST, smaller values sit left and larger values sit right.',
    practicalTradeoff:
      'Balanced BSTs give O(log n) search, insert, and ordered traversal, while unbalanced ones degrade into a slow O(n) linked list.',
    stepsAndTraps:
      'Validate a BST by passing min/max bounds down—not by checking only parent vs. immediate child. Use long or nullable bounds when nodes can hold Integer.MIN_VALUE or MAX_VALUE.',
    realWorldLimit:
      'Folder trees explain hierarchy clearly, whereas databases widen trees into B+Trees so each disk read loads hundreds of keys at once instead of one node.',
    whyItWorks:
      'Structural induction lets you trust child answers: if left and right subtrees compute their height or validity correctly, combining them at the root solves the whole tree.',
  },
  'tries-radix': {
    topicId: 'tries-radix',
    visualPicture:
      'Imagine a branching hallway where each door is one letter. Words like “cat”, “car”, and “cap” walk down the shared c → a corridor before splitting.',
    practicalTradeoff:
      'Lookup speed depends only on word length L—not dictionary size—making prefix queries instant. The trade-off is high memory for sparse child arrays.',
    stepsAndTraps:
      'Always mark isWord = true at the end of an inserted word so “app” is distinguished from a mere prefix of “apple”. Radix trees merge one-child chains to save memory.',
    realWorldLimit:
      'Autocomplete feels like a trie, though production search bars combine tries with popularity scores, typo correction, and ranking caches.',
    whyItWorks:
      'Each character step narrows the matching set to words sharing the exact typed prefix—so confirming a prefix exists never inspects unrelated words.',
  },
  'heaps-priority-queues': {
    topicId: 'heaps-priority-queues',
    visualPicture:
      'Think of a tournament bracket stored neatly in an array: the smallest (or largest) item always stands at the very top.',
    practicalTradeoff:
      'Peek is O(1) and push/pop are O(log n) because you only fix one root-to-leaf path. Full sorting is not maintained—only parent vs. child order.',
    stepsAndTraps:
      'To keep the K largest elements, use a MIN-heap of size K so the weakest survivor waits at the door ready to be evicted. Guard against empty peeks.',
    realWorldLimit:
      'Hospital triage works like a priority queue, though real clinics must also raise priority for waiting patients so low-urgency cases never starve forever.',
    whyItWorks:
      'Because a heap stays complete (filled left to right on each level), its height is strictly floor(log₂ n)—bounding every bubble-up and sift-down.',
  },
  'recursion-divide-conquer': {
    topicId: 'recursion-divide-conquer',
    visualPicture:
      'Like opening nested Russian dolls: solve a smaller copy of the exact same puzzle until you hit the tiny solid doll at the center.',
    practicalTradeoff:
      'Makes tree and split-in-half logic crisp and readable, but each open call takes stack memory—very deep chains can trigger a StackOverflowError.',
    stepsAndTraps:
      'Always write and test the base case first, make sure every recursive call strictly shrinks the problem, and watch out for repeated overlapping subproblems.',
    realWorldLimit:
      'Breaking a big project into smaller sub-tasks mirrors divide-and-conquer, except real-world sub-tasks often share dependencies and cannot simply be merged independently.',
    whyItWorks:
      'Mathematical induction proves recursion: if the base case is right and each step combines valid smaller answers properly, every valid input returns the right result.',
  },
  backtracking: {
    topicId: 'backtracking',
    visualPicture:
      'Walking a maze with a spool of yarn: step forward (Choose), explore what opens up (Explore), and rewind to the fork when you hit a wall (Unchoose).',
    practicalTradeoff:
      'Explores every valid arrangement when no shortcut exists, which can grow exponentially. Pruning dead branches early cuts massive work in practice.',
    stepsAndTraps:
      'Copy the current path when recording an answer (res.add(new ArrayList<>(path))); otherwise later pop() calls empty every saved result! Sort first to skip duplicate choices cleanly.',
    realWorldLimit:
      'Backtracking matches solving Sudoku or packing boxes, though real schedulers add time budgets and smart heuristics when exhaustive search would take years.',
    whyItWorks:
      'The unchoose step restores the exact state from before the branch, ensuring sibling paths explore independently without leaking leftover changes.',
  },
  'greedy-algorithms': {
    topicId: 'greedy-algorithms',
    visualPicture:
      'Booking as many meetings as possible in one room: always grab the meeting that finishes earliest so the rest of your day stays wide open.',
    practicalTradeoff:
      'Usually O(n log n) for sorting plus one O(n) pass with tiny memory—much faster than dynamic programming whenever a greedy choice is provably safe.',
    stepsAndTraps:
      'Test a counterexample before trusting greedy! Classic trap: coin change fails greedily for coins [1, 3, 4] making 6 (greedy picks 4+1+1 instead of 3+3).',
    realWorldLimit:
      'Choosing the shortest grocery line is a daily greedy rule that works roughly well, yet misses hidden slowdowns like a full cart or a price check.',
    whyItWorks:
      'A valid greedy algorithm needs an exchange argument: show that swapping any non-greedy pick for the greedy pick keeps the answer valid and at least as good.',
  },
  'graphs-traversal-dsu': {
    topicId: 'graphs-traversal-dsu',
    visualPicture:
      'Maps, friend circles, and prerequisite charts are all graphs (dots + lines). BFS ripples outward one ring at a time; DFS walks one path all the way down first.',
    practicalTradeoff:
      'Adjacency lists cost O(V + E) memory and beat huge V × V matrices on sparse graphs. Union-Find answers “same group?” almost instantly after merging.',
    stepsAndTraps:
      'Mark nodes visited when pushing them into the BFS queue (not only when popping) so duplicates do not flood the queue. For Kahn’s topo sort, check emitted count == V to catch cycles.',
    realWorldLimit:
      'Road maps look like simple weighted graphs, but real navigation must handle live traffic spikes, turn restrictions, and road closures.',
    whyItWorks:
      'In an unweighted graph, BFS explores all distance-d nodes before any distance-(d+1) node, guaranteeing the first touch finds the fewest-edges path.',
  },
  'dynamic-programming': {
    topicId: 'dynamic-programming',
    visualPicture:
      'Instead of recomputing 1+1+1+1+1 from scratch every time, write “5” on a sticky note and just add 1 to get “6”.',
    practicalTradeoff:
      'Buys huge speedups (turning exponential retries into polynomial time) by storing subproblem answers in a table—and often shrinks the table to a single row or two variables.',
    stepsAndTraps:
      'Define clearly what dp[i] means in plain English before coding transitions. In 0/1 knapsack compressed to 1D, loop capacity backward so each item is used at most once.',
    realWorldLimit:
      'Planning budgets or shortest driving routes mirrors DP’s optimal substructure, though real life brings uncertain costs that change while you act.',
    whyItWorks:
      'DP succeeds when two traits hold: optimal answers build from optimal smaller answers, and the same smaller problems keep repeating.',
  },
  'segment-fenwick-trees': {
    topicId: 'segment-fenwick-trees',
    visualPicture:
      'A company sales report hierarchy: when one store changes today’s number, only the few managers directly above it update their totals—not every store.',
    practicalTradeoff:
      'Prefix sums answer fast (O(1)) but hate updates (O(n)). Segment and Fenwick trees balance both queries and updates at O(log n).',
    stepsAndTraps:
      'Fenwick trees (BIT) are strictly 1-indexed because lowbit = i & -i loops forever at index 0. Push lazy tags down in a segment tree before recursing into children.',
    realWorldLimit:
      'Live scoreboards and range analytics use tree aggregates conceptually, though large databases also store append-only logs and periodic snapshots.',
    whyItWorks:
      'Every range [l, r] splits into at most O(log n) pre-summed power-of-two blocks, so neither reading a range nor updating a point ever scans all n items.',
  },
  'bit-manipulation': {
    topicId: 'bit-manipulation',
    visualPicture:
      'Think of a row of tiny light switches (0 = off, 1 = on). Bit operators flip, mask, and compare all switches in parallel in a single CPU step.',
    practicalTradeoff:
      'Packs dozens of boolean flags into one integer with O(1) operations—useful for small subset masks (n ≤ 20) where a Set object would allocate heavily.',
    stepsAndTraps:
      'Respect operator precedence (put parentheses around (x & mask) == 0). Remember XOR cancels identical pairs (x ^ x = 0) and watch signed vs. unsigned right shifts (>> vs. >>> in Java).',
    realWorldLimit:
      'Compact bitmasks save RAM dramatically, yet make code harder for teammates to read—document every mask clearly when readability matters more than bytes.',
    whyItWorks:
      'XOR is commutative, associative, and self-canceling, so rearranging duplicate numbers into pairs zeroes them all out regardless of order.',
  },
  'exact-string-matching': {
    topicId: 'exact-string-matching',
    visualPicture:
      'Instead of backing up to square one after a word mismatch, KMP keeps a smart bookmark showing how much of the pattern still matches what you just read.',
    practicalTradeoff:
      'Naive scanning risks O(n·m) on repetitive text like “aaaaab”. KMP guarantees O(n + m) with O(m) table space; Rabin-Karp uses rolling hashes to check many patterns cleanly.',
    stepsAndTraps:
      'Always verify characters after a Rabin-Karp hash match (collisions happen!). In Boyer-Moore bad-character search, remember the worst case without good-suffix rules is still O(n·m).',
    realWorldLimit:
      'Ctrl+F looks like simple exact search, but real document search handles Unicode normalization, case folding, accents, and whole-word boundaries.',
    whyItWorks:
      'The KMP LPS table records the longest proper prefix that also equals a suffix, ensuring the text index never moves backward and every mismatched shift skips provably impossible alignments.',
  },
  'ngram-fuzzy-candidate-retrieval': {
    topicId: 'ngram-fuzzy-candidate-retrieval',
    visualPicture:
      'Break words into tiny overlapping stickers (“cat” → “ca”, “at”). Even if someone misspells one letter, most stickers still match the right candidate.',
    practicalTradeoff:
      'Comparing a query against millions of full strings is too slow. An inverted index of short n-grams pulls a tiny shortlist fast at the cost of extra index memory.',
    stepsAndTraps:
      'Normalize casing and punctuation identically at index time and query time. Very common n-grams create huge posting lists—prune or cap them so latency stays predictable.',
    realWorldLimit:
      'Short n-grams catch typos quickly, yet miss meaning-based synonyms (“car” vs. “automobile”), which is why modern search blends lexical and semantic retrieval.',
    whyItWorks:
      'A single character edit can corrupt only a bounded number of overlapping length-q substrings, so any true close match must share enough q-grams to survive Stage 1.',
  },
  'confident-fuzzy-reranking': {
    topicId: 'confident-fuzzy-reranking',
    visualPicture:
      'A smart funnel: the fast first filter trims a stadium down to 50 finalists; only then do careful, slower scorers measure exact closeness and break ties.',
    practicalTradeoff:
      'Running exact edit distance or multi-signal scoring on every record is too slow; running it only on the top shortlist keeps quality high and latency low.',
    stepsAndTraps:
      'Return calibrated scores and safe fallbacks when confidence is low—never treat a top-ranked weak match as a guaranteed hit without checking your threshold.',
    realWorldLimit:
      'Like human hiring or spelling checkers, ranking rules trade false positives against false negatives depending on whether a wrong auto-fix is worse than asking the user.',
    whyItWorks:
      'A staged waterfall pairs high-recall cheap filters with high-precision expensive scorers, keeping total work proportional to the shortlist size rather than the full corpus.',
  },
};

export const SD_TOPIC_LENS_NOTES: Record<string, SystemDesignTopicLensNote> = {
  'sd-scale': {
    sdTopicId: 'sd-scale',
    plainTranslation:
      'Scaling means keeping a site fast and reliable as more people and more data arrive—either by buying a bigger machine (vertical) or adding more copies of the same machine (horizontal).',
    scopeAndFlow:
      'Write down daily users, requests per second, and peak spikes before drawing boxes. Keep app servers stateless so any copy can serve any request.',
    failureAssumption:
      'Expect one server to crash without warning. Watch tail latency (p99—the slowest 1% of requests), because slow retries can trigger cascading overload.',
    dataGuarantee:
      'Stateless web nodes scale effortlessly, but shared databases do not—stateful storage is usually the real limit.',
    interviewOrder:
      'Start with one server + one database, calculate the breaking point, and split into multiple stateless servers behind a balancer only when load requires it.',
  },
  'sd-network': {
    sdTopicId: 'sd-network',
    plainTranslation:
      'This is the road that carries messages from a user’s phone to your servers: finding the address (DNS), serving nearby cached copies (CDN), and picking the right conversation style (HTTP, SSE, WebSocket, or gRPC).',
    scopeAndFlow:
      'Pick one-way streaming (SSE) for live feeds, two-way persistent links (WebSockets) for chat, and compact binary calls (gRPC) between internal services.',
    failureAssumption:
      'Mobile networks drop constantly. Connections must reconnect safely with backoff, and servers must avoid keeping dead sockets open forever.',
    dataGuarantee:
      'Network delivery can be duplicated or reordered. Application protocols—not raw TCP assumptions—decide whether a user message was truly saved.',
    interviewOrder:
      'Follow one single click from browser → DNS → CDN → origin server, naming what each hop saves in latency and bandwidth.',
  },
  'sd-lb-gw': {
    sdTopicId: 'sd-lb-gw',
    plainTranslation:
      'A load balancer acts like a traffic officer splitting callers across healthy workers; an API gateway is the front desk checking badges, rate limits, and routes.',
    scopeAndFlow:
      'Use fast transport-level routing (L4) for raw packet forwarding, and HTTP-aware gateways (L7) for auth, path routing, and logging.',
    failureAssumption:
      'Run health checks so crashed workers leave rotation quickly—and always run at least two balancer nodes so the front door itself is not a single point of failure.',
    dataGuarantee:
      'Never rely on a client sending the same token twice without idempotency—if a gateway times out after forwarding a write, the request may still finish.',
    interviewOrder:
      'Introduce the load balancer right after adding your second app server; add the API gateway once multiple backend teams share one public endpoint.',
  },
  'sd-cache': {
    sdTopicId: 'sd-cache',
    plainTranslation:
      'A cache keeps hot answers in super-fast RAM so your app avoids asking a slower disk-backed database the exact same question thousands of times.',
    scopeAndFlow:
      'Estimate working-set size (often the hottest 20% of data) and pick cache-aside for read-heavy paths with explicit expiration times (TTL).',
    failureAssumption:
      'Plan for cache stampedes (everyone misses one expired key at once) and cache outages—your database must survive or shed load gracefully if Redis goes down.',
    dataGuarantee:
      'Caches trade freshness for speed. Expect brief staleness unless you carefully manage invalidation—and never use a cache as your only source of truth for money or orders.',
    interviewOrder:
      'Show the slow repeated DB read first, drop a cache in front of it, then immediately explain expiration, invalidation, and hot-key failure.',
  },
  'sd-db': {
    sdTopicId: 'sd-db',
    plainTranslation:
      'Databases store information safely on disk so it survives restarts. Relational (SQL) tables shine for connected data and strict rules; NoSQL engines trade strict joins for specialized speed or scale.',
    scopeAndFlow:
      'Pick the database from your query patterns and integrity rules—not hype. List primary keys, indexes, and growth over 1–3 years.',
    failureAssumption:
      'Disks fail, queries stall without indexes, and connection pools fill up. Measure slow queries and enforce strict query timeouts.',
    dataGuarantee:
      'Understand what “transaction” and “isolation” actually protect (for example, preventing two buyers from claiming the last seat). B-Trees optimize reads; LSM-Trees optimize heavy sequential writes.',
    interviewOrder:
      'Start with relational SQL as the default safe choice, and switch to a specialized NoSQL engine only when you can name the exact bottleneck SQL hits.',
  },
  'sd-sharding': {
    sdTopicId: 'sd-sharding',
    plainTranslation:
      'Replication keeps extra copies of the database for safety and faster reads. Sharding splits a giant dataset across separate machines so writes and storage fit.',
    scopeAndFlow:
      'Choose a shard key that matches your main lookup pattern and spreads load evenly (avoiding celebrity or timestamp hot spots).',
    failureAssumption:
      'Replica failover can lag behind the leader by milliseconds or seconds. Clients reading from a replica right after writing may briefly miss their own change.',
    dataGuarantee:
      'Cross-shard joins and transactions become slow and brittle. Consistent hashing with virtual nodes keeps data movement small when adding or removing machines.',
    interviewOrder:
      'Add read replicas first to fix read bottlenecks; add sharding only when a single primary can no longer hold the data or keep up with writes.',
  },
  'sd-cap': {
    sdTopicId: 'sd-cap',
    plainTranslation:
      'When two data centers lose connection with each other, you must choose: pause writes to keep everyone agreeing (consistency), or keep answering even if answers might be outdated (availability).',
    scopeAndFlow:
      'State explicitly which features need strict accuracy (payments, inventory) and which can tolerate short delays (likes, view counts).',
    failureAssumption:
      'Network splits happen without clean alerts—one side may think the other is dead while both keep receiving client traffic.',
    dataGuarantee:
      'Remember the normal-day trade-off too (PACELC): even with zero network failures, waiting for every replica to agree adds latency. Quorum math (R + W > N) works only when membership and retries stay healthy.',
    interviewOrder:
      'Explain CAP with a concrete split-brain example (two users editing the same balance during a cut cable) instead of repeating slogans.',
  },
  'sd-messaging': {
    sdTopicId: 'sd-messaging',
    plainTranslation:
      'Queues and event logs act like an inbox between services: the sender drops off work and replies immediately, while background workers catch up at their own safe pace.',
    scopeAndFlow:
      'Use task queues for one-off jobs (sending an email). Use durable partitioned logs like Kafka when multiple services want to replay the same event stream.',
    failureAssumption:
      'Assume every message can arrive more than once or out of order. Keep a dead-letter queue for poison messages that crash workers repeatedly.',
    dataGuarantee:
      'Combine the transactional outbox pattern with idempotent consumers (safe to run twice) to avoid the dual-write bug where DB saves succeed but publishing fails.',
    interviewOrder:
      'Show the slow synchronous chain blocking a user request, move non-critical work behind a queue, then explain retries and duplicate handling.',
  },
  'sd-microservices': {
    sdTopicId: 'sd-microservices',
    plainTranslation:
      'Splitting one big codebase into smaller independent services lets teams deploy separately—but replaces fast in-memory function calls with slower, failure-prone network calls.',
    scopeAndFlow:
      'Give each service its own database and clear API contract. Keep boundaries aligned with business domains instead of splitting prematurely.',
    failureAssumption:
      'Every remote call needs a timeout, bounded retries with jitter, and a circuit breaker so one sick service does not freeze the whole app.',
    dataGuarantee:
      'Multi-service workflows lose single-database ACID transactions. Use sagas with explicit undo steps (compensations) and clear pending states.',
    interviewOrder:
      'Acknowledge when a clean modular monolith is simpler; break out services only where scaling, fault isolation, or team autonomy truly demand it.',
  },
  'sd-primitives': {
    sdTopicId: 'sd-primitives',
    plainTranslation:
      'Three small tools show up in almost every large app: rate limiters (bouncers capping requests), distributed locks (talking sticks preventing double work), and unique sortable IDs (like Snowflake).',
    scopeAndFlow:
      'Match the primitive to the need: token bucket for smooth bursts, Snowflake IDs for decentralized time-ordered keys without hitting one DB counter.',
    failureAssumption:
      'Clock skew breaks naive timestamps, and long garbage-collection pauses let a worker keep acting after its lock expired.',
    dataGuarantee:
      'Always pair lease-based distributed locks with fencing tokens checked by the storage layer so a stale paused worker cannot overwrite newer writes.',
    interviewOrder:
      'Build the naive single-machine version first (in-memory map or DB auto-increment), show how it breaks on multiple servers, then upgrade to the distributed design.',
  },
  'sd-storage-search': {
    sdTopicId: 'sd-storage-search',
    plainTranslation:
      'Not everything belongs in table rows: photos and videos fit object storage, text search needs an inverted word-to-doc index, and maps need geographic buckets like hexagons or grid tiles.',
    scopeAndFlow:
      'Upload large files straight to object storage via pre-signed URLs so media bytes do not clog your API servers.',
    failureAssumption:
      'Search indexes update asynchronously—newly posted items may take a second to appear, and failed indexing jobs need clean replay.',
    dataGuarantee:
      'Keep your primary database as the source of truth and rebuild derived search or geo indexes from its event stream whenever formats change.',
    interviewOrder:
      'Call out why SQL LIKE “%word%” or raw lat/lng range scans get slow, then slot in the exact specialized index that solves the query.',
  },
  'sd-observability': {
    sdTopicId: 'sd-observability',
    plainTranslation:
      'Running software safely means seeing what is happening inside it (metrics, logs, and traces), agreeing on reliability goals (SLOs), locking down access, and rehearsing disaster recovery.',
    scopeAndFlow:
      'Track latency, traffic, errors, and saturation from day one. Set clear targets for tolerable data loss (RPO) and downtime (RTO).',
    failureAssumption:
      'An untested backup is just a wish. Alerts should page humans only on user-visible pain tied to error budgets, not noisy internal blips.',
    dataGuarantee:
      'Enforce least-privilege permissions, encrypted links (TLS/mTLS), and tenant isolation on the server—never rely on hidden UI buttons for security.',
    interviewOrder:
      'Wrap up every design with how you detect failures in 2 minutes, protect user data, and recover if an entire cloud region goes dark.',
  },
};

export const PLAIN_SYSTEM_ACRONYMS: readonly PlainAcronymEntry[] = [
  {
    term: 'QPS / RPS',
    fullName: 'Queries / Requests Per Second',
    plainMeaning: 'How many requests your system receives every second.',
    simpleExample: '86,400 daily requests ≈ 1 RPS on average (higher during peak hours).',
  },
  {
    term: 'p95 / p99 Latency',
    fullName: '95th / 99th Percentile Response Time',
    plainMeaning: 'The wait time experienced by the slowest 5% or 1% of requests.',
    simpleExample: 'p99 = 300 ms means 99 out of 100 calls finish in 300 ms or faster.',
  },
  {
    term: 'TTL',
    fullName: 'Time To Live',
    plainMeaning: 'How long a cached answer stays valid before it expires and must be refreshed.',
    simpleExample: 'A weather cache with TTL = 5 minutes refreshes every 5 minutes.',
  },
  {
    term: 'AuthN / AuthZ',
    fullName: 'Authentication / Authorization',
    plainMeaning: 'AuthN asks “Who are you?”; AuthZ asks “What are you allowed to do?”',
    simpleExample: 'Logging in proves identity (AuthN); checking admin rights allows deleting (AuthZ).',
  },
  {
    term: 'ACID',
    fullName: 'Atomicity, Consistency, Isolation, Durability',
    plainMeaning: 'Database rules ensuring a transaction either finishes fully, stays valid, does not clash with others, and survives crashes.',
    simpleExample: 'Bank transfer: subtract from Alice and add to Bob together—never only half.',
  },
  {
    term: 'Idempotency',
    fullName: 'Safe-to-Repeat Operation',
    plainMeaning: 'Running the exact same request twice leaves the final result identical to running it once.',
    simpleExample: 'Sending the same payment key twice charges the card only once.',
  },
  {
    term: 'B-Tree vs. LSM-Tree',
    fullName: 'Balanced Tree vs. Log-Structured Merge Tree',
    plainMeaning: 'Two ways databases organize data on disk: B-Trees update pages in place (great for fast reads); LSM-Trees append sequentially and merge later (great for heavy writes).',
    simpleExample: 'Postgres uses B+Trees; Cassandra and RocksDB use LSM-Trees.',
  },
  {
    term: 'SLI / SLO',
    fullName: 'Service Level Indicator / Objective',
    plainMeaning: 'SLI is the measurement (e.g., % successful requests); SLO is the target you promise to hit.',
    simpleExample: 'SLI = uptime this month; SLO = 99.9% uptime.',
  },
  {
    term: 'RPO / RTO',
    fullName: 'Recovery Point / Recovery Time Objective',
    plainMeaning: 'RPO is how much recent data you can afford to lose; RTO is how long recovery may take.',
    simpleExample: 'RPO = 5 min means lose at most 5 min of writes; RTO = 30 min means back online within 30 min.',
  },
  {
    term: 'TLS / mTLS',
    fullName: 'Transport Layer Security / Mutual TLS',
    plainMeaning: 'TLS encrypts traffic and proves the server’s identity; mTLS makes both client and server prove identity to each other.',
    simpleExample: 'HTTPS uses TLS; internal microservices often use mTLS.',
  },
  {
    term: 'Fencing Token',
    fullName: 'Monotonic Lock Version Number',
    plainMeaning: 'An increasing number issued with every distributed lock so storage rejects stale writes from paused workers.',
    simpleExample: 'Storage already saw token #34, so a delayed write carrying token #33 is rejected.',
  },
  {
    term: '2PC vs. Saga',
    fullName: 'Two-Phase Commit vs. Compensating Workflow',
    plainMeaning: '2PC locks multiple databases together until all agree (slow and fragile); Saga runs normal steps one by one with undo actions if a later step fails.',
    simpleExample: 'If charging succeeds but booking fails, a Saga issues a refund.',
  },
];

export function getDsaTopicLensNote(topicId: string): DsaTopicLensNote | undefined {
  return DSA_TOPIC_LENS_NOTES[topicId];
}

export function getSystemDesignTopicLensNote(sdTopicId: string): SystemDesignTopicLensNote | undefined {
  return SD_TOPIC_LENS_NOTES[sdTopicId];
}
