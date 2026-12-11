import type { DesiMentalModelTopic } from './desiMentalModelsTypes';

export const DESI_MODELS_PART_4_DSA_DEVOPS: DesiMentalModelTopic[] = [
  {
    id: 'dsa-binary-search-sliding-window',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Binary Search & Sliding Window / Two Pointers',
    shortTitle: 'Binary Search & Sliding Window',
    analogyTagline: 'Opening an Oxford Dictionary in the Middle & Looking Out a Moving Train Window',
    complexityOrSlo: 'O(log n) search · O(n) window · O(1) extra space',
    desiStory: [
      'When your teacher tells you to find "Photosynthesis" in a 1,000-page dictionary, you never start at Page 1 and flip one page at a time. You open dead center around Page 500, see "M", immediately throw away pages 1–500, and split the remaining half. In just 10 splits, you locate the exact page out of 1,000. That halving discipline is Binary Search—and it works on any monotonic property, not just sorted arrays (even "minimum speed to eat bananas" or "minimum truck capacity").',
      'Now imagine sitting on a Shatabdi Express looking out a 3-seat-wide window as mileposts pass by. To find the greenest 3-kilometer stretch, you do not walk back to the engine and recount from zero every kilometer. When kilometer 4 enters the right edge of your window, kilometer 1 leaves the left edge—just add the new value and subtract the departing one. That O(1) incremental slide is Sliding Window, eliminating nested O(n²) loops completely.',
    ],
    mappingTable: [
      {
        indianElement: 'Opening dictionary dead center & discarding half',
        technicalComponent: 'mid = lo + ((hi - lo) >>> 1)',
        roleInSystem: 'Cuts search space by 50% each iteration without 32-bit integer overflow',
      },
      {
        indianElement: 'Sorted alphabetical order (A → Z)',
        technicalComponent: 'Monotonic Predicate f(x)',
        roleInSystem: 'Guarantees if x works, everything right (or left) of x also obeys the rule',
      },
      {
        indianElement: 'Train window right edge entering',
        technicalComponent: 'right pointer expansion',
        roleInSystem: 'Absorbs new element into running window sum or frequency map',
      },
      {
        indianElement: 'Train window left edge leaving',
        technicalComponent: 'left pointer contraction',
        roleInSystem: 'Evicts stale element to restore window invariant in O(1)',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Binary Search on Answer Space',
        detail:
          'Whenever a problem asks for "minimum possible maximum" or "maximum possible minimum" (e.g., allocate books to students, Koko eating bananas), binary search the answer range [low, high] and test feasibility in O(n), achieving O(n log(maxVal)).',
      },
      {
        stepTitle: 'Overflow-Safe Midpoint & Boundary Invariants',
        detail:
          'Compute mid = lo + Math.floor((hi - lo) / 2) to avoid overflow when lo + hi exceeds 2^31 - 1. Always maintain a strict loop invariant (closed [lo, hi] or half-open [lo, hi)) so the loop never spins infinitely on 2 elements.',
      },
      {
        stepTitle: 'Amortized O(n) Sliding Window Proof',
        detail:
          'Even though a while-loop sits inside a for-loop, both left and right pointers only move forward from 0 to n - 1. Each element is added once and removed at most once, proving strictly <= 2n operations = O(n).',
      },
      {
        stepTitle: 'Negative Numbers Caveat',
        detail:
          'Variable-size sliding window requires monotonicity (shrinking left must decrease sum). If negative numbers exist in subarray sum problems, sliding window breaks—switch to Prefix Sum + HashMap.',
      },
    ],
    mermaidTitle: 'Binary Search Halving vs. Sliding Window O(n) Flow',
    mermaidCode: `flowchart LR
  A[Sorted / Monotonic Space N=1,000,000] --> B{Check Midpoint}
  B -->|Too Small| C[Discard Left Half: lo = mid + 1]
  B -->|Valid / Too Big| D[Save & Shrink Right: hi = mid]
  C --> E[20 Steps Total = O log N]
  D --> E
  F[Stream Array] --> G[Expand Right Pointer]
  G --> H{Window Invalid?}
  H -->|Yes| I[Evict Left Pointer & Update State]
  I --> H
  H -->|No| J[Record Best Window in O 1]`,
    codeLanguage: 'typescript',
    codeFileName: 'binarySearchAndWindow.ts',
    codeSnippet: `// 1. Binary Search on Answer: Minimum daily truck capacity to ship parcels in D days
export function minShipCapacity(weights: number[], days: number): number {
  let lo = Math.max(...weights); // Must carry heaviest single dabba
  let hi = weights.reduce((a, b) => a + b, 0); // Carry everything in 1 day

  const canShip = (cap: number): boolean => {
    let usedDays = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        usedDays++;
        load = 0;
      }
      load += w;
    }
    return usedDays <= days;
  };

  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2); // Open dictionary in the middle
    if (canShip(mid)) hi = mid; // Works! Try an even smaller capacity
    else lo = mid + 1;          // Too small—discard left half
  }
  return lo;
}

// 2. Variable Sliding Window: Longest substring without repeating characters
export function longestUniqueSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastSeen.has(ch) && lastSeen.get(ch)! >= left) {
      left = lastSeen.get(ch)! + 1; // Slide train window left edge past duplicate
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Using O(n²) nested scans to compute rolling 5-minute UPI fraud velocity across 50,000 events/sec causes CPU pegs at 100% and payment gateway timeouts.',
      seniorEngineerFix:
        'Use a sliding-window counter or ring buffer in O(1) per event, and binary search over time-sorted WAL/log segments (like Kafka index files) for millisecond point lookups.',
      beginnerJugaadMistake:
        'Writing `while (lo <= hi)` with `hi = mid` without decrementing—triggering an infinite loop in production when `lo === hi`, or using sliding window on arrays containing negative numbers.',
    },
  },
  {
    id: 'dsa-trees-bst-heaps',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Trees, BSTs & Heaps (Priority Queues)',
    shortTitle: 'Trees, BSTs & Heaps',
    analogyTagline: 'Indian Joint Family Vanshavali & AIIMS Emergency Triage Ward',
    complexityOrSlo: 'O(log n) heap push/pop · O(h) BST lookup',
    desiStory: [
      'A Binary Search Tree is like an organized Indian joint-family property ledger where every ancestor splits the next generation cleanly: younger cousins always stand on the left side, older cousins on the right. To find a specific cousin, you ask one question at each generation and immediately skip half the family tree.',
      'A Min/Max Heap (Priority Queue) is the AIIMS Emergency Triage counter. Regular OPD queues follow strict FIFO—first come, first served. But in Emergency, if a heart-attack patient arrives after 40 people with mild fever, the triage nurse does not sort all 41 patients alphabetically; she only ensures the most critical patient is ALWAYS at the very top of the priority board in O(log n) time.',
    ],
    mappingTable: [
      {
        indianElement: 'Grandfather at the top of Vanshavali',
        technicalComponent: 'Tree Root Node',
        roleInSystem: 'Single entry point from which all descendants are reachable',
      },
      {
        indianElement: 'Younger on left, older on right rule',
        technicalComponent: 'BST Invariant (left < node < right)',
        roleInSystem: 'Enables O(log n) search when balanced (AVL / Red-Black Tree)',
      },
      {
        indianElement: 'AIIMS Emergency Triage Board',
        technicalComponent: 'Binary Heap (Array-Backed Tree)',
        roleInSystem: 'Guarantees O(1) peek of highest-priority item and O(log n) insert/extract',
      },
      {
        indianElement: 'Compact numbered ward beds (2i+1, 2i+2)',
        technicalComponent: 'Implicit Array Indexing',
        roleInSystem: 'Stores complete binary tree with zero pointer overhead and great cache locality',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Self-Balancing Trees Prevent Skewed Chains',
        detail:
          'Inserting already-sorted timestamps [1, 2, 3, 4...] into a plain BST degrades it into a Linked List of height O(n). Production engines (Java TreeMap, Linux CFS scheduler) use Red-Black or AVL rotations to keep height strictly <= 2 log₂(n).',
      },
      {
        stepTitle: 'Heapify in O(n) vs. N Inserts in O(n log n)',
        detail:
          'Building a heap bottom-up (Floyd’s algorithm) skips the bottom 50% leaf nodes and sifts down only internal nodes, mathematically converging to O(n) total swaps instead of O(n log n).',
      },
      {
        stepTitle: 'Top-K Streaming Pattern with Bounded Heap',
        detail:
          'To find the top 10 trending hashtags from 100 million tweets without storing all 100M in RAM, keep a Min-Heap of size K=10. Any tweet smaller than heap.peek() is rejected in O(1); larger ones replace the root in O(log K).',
      },
      {
        stepTitle: 'DFS Traversals (Inorder = Sorted BST)',
        detail:
          'Preorder copies/serializes a tree; Inorder visits a BST in strictly ascending order; Postorder safely deletes children before parents or computes bottom-up subtree heights.',
      },
    ],
    mermaidTitle: 'Max-Heap Bubble-Up & Top-K Bounded Triage Flow',
    mermaidCode: `flowchart TD
  A[Incoming Emergency Patient Priority 99] --> B[Append at End of Heap Array]
  B --> C{Higher Priority than Parent?}
  C -->|Yes| D[Swap with Parent i-1 / 2]
  D --> C
  C -->|No| E[Heap Property Restored in O log N]
  E --> F[Doctor Always Pops Index 0 in O 1]`,
    codeLanguage: 'typescript',
    codeFileName: 'minHeapTopK.ts',
    codeSnippet: `// Production-style MinHeap for Top-K IPL Live Trending Queries (O(n log k))
export class MinHeap<T> {
  private data: T[] = [];
  constructor(private compare: (a: T, b: T) => number) {}

  get size() { return this.data.length; }
  peek(): T | undefined { return this.data[0]; }

  push(item: T): void {
    this.data.push(item);
    this.bubbleUp(this.data.length - 1);
  }

  pop(): T | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return top;
  }

  private bubbleUp(i: number) {
    while (i > 0) {
      const parent = (i - 1) >> 1; // Implicit parent index in array
      if (this.compare(this.data[i], this.data[parent]) >= 0) break;
      [this.data[i], this.data[parent]] = [this.data[parent], this.data[i]];
      i = parent;
    }
  }

  private siftDown(i: number) {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.compare(this.data[l], this.data[smallest]) < 0) smallest = l;
      if (r < n && this.compare(this.data[r], this.data[smallest]) < 0) smallest = r;
      if (smallest === i) break;
      [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
      i = smallest;
    }
  }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Sorting 2 million active Zomato orders by ETA on every dashboard refresh (`orders.sort()`) takes O(n log n) each time and freezes the Node/JVM thread.',
      seniorEngineerFix:
        'Maintain a bounded Min-Heap of size K for top-K urgent deliveries and use a TreeMap/Red-Black Tree (or Redis Sorted Set ZSET skip list) for live range queries.',
      beginnerJugaadMistake:
        'Re-sorting the entire array after every single insertion inside a loop (`O(n² log n)`), or forgetting to rebalance a custom BST on monotonic auto-incrementing IDs.',
    },
  },
  {
    id: 'dsa-tries-ngram-fuzzy',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Tries (Prefix Trees) & N-Gram Fuzzy Search',
    shortTitle: 'Tries & Fuzzy Search',
    analogyTagline: 'Indian Postal PIN-Code Branching & Kirana Shopkeeper Decoding Misspelled Chits',
    complexityOrSlo: 'O(L) prefix lookup · O(m·n) Levenshtein edit distance',
    desiStory: [
      'When you type "Beng..." into Swiggy or Google Maps, it does not scan all 50,000 Indian cities from top to bottom. It walks a Trie—just like India Post sorting PIN codes digit by digit: 5 (South) → 6 (Karnataka) → 0 (Bengaluru). Every shared prefix ("Ben") is stored once, so finding every matching city takes time proportional only to the word length L (4 steps), regardless of whether there are 1,000 or 10 million cities.',
      'What if a hungry user types "biriyani" or "byryani" instead of "biryani"? A strict Trie misses on letter 2. So search engines act like an experienced kirana shopkeeper reading a hurriedly scribbled grocery slip: they slice every word into overlapping 3-letter chunks (trigrams: "bir", "iry", "rya", "yan", "ani") to fetch close candidates fast, then score them using Levenshtein Edit Distance (how many insert/delete/replace typos separate the two words).',
    ],
    mappingTable: [
      {
        indianElement: 'PIN-code sorting rack (5 → 6 → 0 → 0 → 0 → 1)',
        technicalComponent: 'Trie (Prefix Tree) Nodes',
        roleInSystem: 'Shares common prefixes so autocomplete runs in O(word length) time',
      },
      {
        indianElement: 'Final house-number sticker on a branch',
        technicalComponent: 'isEndOfWord + Top-K Cached Suggestions',
        roleInSystem: 'Marks complete dictionary entries and stores pre-ranked popular completions',
      },
      {
        indianElement: 'Breaking a misspelled grocery word into 3-letter chunks',
        technicalComponent: 'Trigram / N-Gram Inverted Index',
        roleInSystem: 'Retrieves typo-tolerant candidate words in milliseconds before reranking',
      },
      {
        indianElement: 'Counting spelling mistakes on the chit',
        technicalComponent: 'Levenshtein / Damerau-Levenshtein Distance',
        roleInSystem: 'Quantifies minimum edits needed to turn typo into exact dish/product name',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Prefix Lookup Independent of Corpus Size',
        detail:
          'A HashMap needs an exact key match; a Trie walks character-by-character in O(L) time. Storing the top 5 highest-frequency completions at each node avoids DFS subtree traversal on every keystroke.',
      },
      {
        stepTitle: 'Radix Tree (Compressed Trie) for Memory Savings',
        detail:
          'Naive Tries waste memory allocating 26-slot arrays for single-child chains. Production routers (Gin, Go net/http, Redis) compress linear chains into Radix Trees (Patricia Tries), cutting RAM usage by 60–80%.',
      },
      {
        stepTitle: 'Two-Stage Fuzzy Search Pipeline',
        detail:
          'Never run Levenshtein distance against all 1M catalog items. Stage 1 uses a PostgreSQL pg_trgm GIN index or Elasticsearch trigram inverted index to shortlist top ~200 candidates; Stage 2 computes exact edit distance + popularity rank.',
      },
      {
        stepTitle: 'Unicode & Phonetic Indian Name Normalization',
        detail:
          'Normalize case, accents, and Hinglish phonetic variants (e.g., "paneer"/"panir", "biryani"/"biriyani") before trigram indexing to boost recall on Indian e-commerce catalogs.',
      },
    ],
    mermaidTitle: 'Autocomplete Trie + Trigram Fuzzy Search Pipeline',
    mermaidCode: `flowchart LR
  U[User Types: byryani] --> T{Exact Trie Match?}
  T -->|Hit| R1[Return Pre-Ranked Top-5 in <2ms]
  T -->|Miss| G[Slice Trigrams: byr, yry, rya, yan, ani]
  G --> I[Inverted Trigram Index Lookup]
  I --> C[Top 100 Candidate Dishes]
  C --> E[Levenshtein Edit Distance + Popularity Score]
  E --> R2[Return: Biryani, Chicken Biryani]`,
    codeLanguage: 'typescript',
    codeFileName: 'trieAndFuzzy.ts',
    codeSnippet: `// Compact Prefix Trie with Top-K caching + Trigram Jaccard similarity
class TrieNode {
  children = new Map<string, TrieNode>();
  topHits: string[] = []; // Pre-cached top suggestions at this prefix
}

export class AutocompleteTrie {
  private root = new TrieNode();

  insert(word: string): void {
    let cur = this.root;
    for (const ch of word.toLowerCase()) {
      if (!cur.children.has(ch)) cur.children.set(ch, new TrieNode());
      cur = cur.children.get(ch)!;
      if (cur.topHits.length < 5 && !cur.topHits.includes(word)) {
        cur.topHits.push(word);
      }
    }
  }

  suggest(prefix: string): string[] {
    let cur = this.root;
    for (const ch of prefix.toLowerCase()) {
      const next = cur.children.get(ch);
      if (!next) return [];
      cur = next;
    }
    return cur.topHits; // O(L) instant autocomplete—no subtree scan!
  }
}

export function trigrams(text: string): Set<string> {
  const padded = \`  \${text.toLowerCase().trim()} \`;
  const grams = new Set<string>();
  for (let i = 0; i <= padded.length - 3; i++) {
    grams.add(padded.slice(i, i + 3));
  }
  return grams;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Running SQL `WHERE name ILIKE \'%biryani%\'` on a 5M-row product table during Diwali sale triggers full sequential table scans on every single keystroke, saturating DB CPU.',
      seniorEngineerFix:
        'Debounce client input (150ms), serve hot prefixes from an edge/Redis Trie cache, and back typo fallback with PostgreSQL `pg_trgm` GIN indexes or OpenSearch/Meilisearch.',
      beginnerJugaadMistake:
        'Using `LIKE \'%term%\'` without a trigram index, or firing an un-debounced API call on every character without `AbortController` (causing out-of-order stale results to overwrite fresh ones).',
    },
  },
  {
    id: 'dsa-recursion-backtracking',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Recursion, Backtracking & Divide-and-Conquer',
    shortTitle: 'Recursion & Backtracking',
    analogyTagline: 'Bhool Bhulaiyaa Maze Chalk Trail & Dividing a Giant Wedding Guest List',
    complexityOrSlo: 'O(b^d) search tree · O(d) call stack depth',
    desiStory: [
      'Imagine walking inside Lucknow’s Bara Imambara Bhool Bhulaiyaa maze with a piece of chalk. At every fork, you choose one corridor, mark a chalk arrow, and walk forward. If you hit a dead end, you do not teleport back to the entrance—you walk back ONE fork, rub off your chalk mark (undo your choice), and try the next corridor. That exact "Choose → Explore → Un-choose" loop is Backtracking.',
      'Divide-and-Conquer (Merge Sort, Quick Sort) works like counting 10,000 wedding invitations in one evening: you split the stack in half and hand each half to two cousins, who split theirs again until every kid holds just 1 card (already sorted!), then merge sorted piles back up.',
    ],
    mappingTable: [
      {
        indianElement: 'Reaching the exit or a 1-card stack',
        technicalComponent: 'Base Case',
        roleInSystem: 'Stops recursion and prevents StackOverflowError',
      },
      {
        indianElement: 'Drawing a chalk arrow at a maze fork',
        technicalComponent: 'State Choice (path.push / visited.add)',
        roleInSystem: 'Commits to one branch of the decision tree',
      },
      {
        indianElement: 'Rubbing off chalk mark after hitting dead end',
        technicalComponent: 'Backtrack / Undo State (path.pop)',
        roleInSystem: 'Restores clean state for sibling branches without cloning arrays',
      },
      {
        indianElement: 'Remembering which corridors you walked in order',
        technicalComponent: 'JVM / JS Execution Call Stack',
        roleInSystem: 'Stores local variables and return addresses per active frame',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'The 3-Line Backtracking Template',
        detail:
          'Every backtracking problem (Subsets, Permutations, N-Queens, Sudoku, Word Search) follows: (1) Base case → snapshot result; (2) Loop valid candidates → mutate state & recurse; (3) Undo state mutation immediately after the recursive call returns.',
      },
      {
        stepTitle: 'Pruning Cuts Exponential Trees Dramatically',
        detail:
          'In N-Queens or Combination Sum, checking constraint violations BEFORE recursing (e.g., sorted candidates + `if (cand > remaining) break`) prunes 90%+ of invalid subtrees early.',
      },
      {
        stepTitle: 'Stack Frame Limits & Iterative Conversion',
        detail:
          'Default thread stack size is ~1MB (~5,000–10,000 frames in Java/JS). Deep trees (e.g., 100,000-node skewed graph) throw StackOverflowError—convert tail/DFS recursion into an explicit heap-allocated Stack array.',
      },
      {
        stepTitle: 'Snapshot Copies at Leaf Nodes',
        detail:
          'Because backtracking mutates a single shared `path` array for speed, you must push `[...path]` (a shallow copy) when recording a valid answer, otherwise every recorded answer ends up empty `[]` at the end.',
      },
    ],
    mermaidTitle: 'Backtracking Decision Tree: Choose → Explore → Un-Choose',
    mermaidCode: `flowchart TD
  R[Start: Empty Path] --> C1[Choose Candidate A]
  C1 --> E1{Valid Constraint?}
  E1 -->|No - Prune!| U1[Un-choose A Immediately]
  E1 -->|Yes| D1[Recurse Deeper]
  D1 --> L{Goal Reached?}
  L -->|Yes| S[Save Copy of Path]
  L -->|No| U2[Backtrack & Undo Choice]
  U2 --> C2[Try Next Sibling Candidate B]`,
    codeLanguage: 'typescript',
    codeFileName: 'backtrackingCombinationSum.ts',
    codeSnippet: `// Combination Sum with sorting + early pruning (Bhool Bhulaiyaa Chalk Trail)
export function combinationSum(candidates: number[], target: number): number[][] {
  candidates.sort((a, b) => a - b); // Sort first so we can prune dead corridors early
  const results: number[][] = [];
  const path: number[] = [];

  function dfs(startIdx: number, remaining: number): void {
    if (remaining === 0) {
      results.push([...path]); // Snapshot copy! Never push mutable 'path' directly
      return;
    }

    for (let i = startIdx; i < candidates.length; i++) {
      const val = candidates[i];
      if (val > remaining) break; // Prune: sorted, so all later corridors exceed target

      path.push(val);             // 1. Draw chalk mark (Choose)
      dfs(i, remaining - val);    // 2. Walk down corridor (Explore)
      path.pop();                 // 3. Rub off chalk mark (Un-choose / Backtrack)
    }
  }

  dfs(0, target);
  return results;
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Recursive JSON/DOM/dependency-graph traversal on maliciously nested user payloads (depth 50,000) crashes the Node.js or JVM worker process with `RangeError: Maximum call stack size exceeded`.',
      seniorEngineerFix:
        'Enforce a strict `maxDepth` guard on all recursive parsers and convert deep graph traversals to iterative stack-based loops allocated on the heap.',
      beginnerJugaadMistake:
        'Cloning the entire array/set on every recursive call (`dfs([...path, val])`) instead of push/pop backtracking, creating massive GC pressure and 10× slower runtimes.',
    },
  },
  {
    id: 'dsa-sorting-dsu-toposort',
    domain: 'dsa',
    domainLabel: 'Data Structures & Algorithms',
    title: 'Sorting, Union-Find (DSU) & Topological Sort',
    shortTitle: 'Sorting, DSU & Topo Sort',
    analogyTagline: 'Arranging Rummy Cards, Merging Gram Panchayats & Shaadi Task Dependencies',
    complexityOrSlo: 'O(n log n) Timsort · O(α(n)) ≈ O(1) DSU · O(V+E) Topo',
    desiStory: [
      'When you pick up 13 cards in Indian Rummy, Insertion Sort places each new card into your already-sorted hand—super fast for tiny decks, which is why Java/Python’s Timsort uses Insertion Sort on small runs and Merge Sort to stitch large runs safely without disturbing equal-key order (stability).',
      'Union-Find (Disjoint Set Union) is like merging neighboring villages under one Gram Panchayat Sarpanch: to check if Ramesh and Suresh belong to the same Panchayat, you just ask "who is your Sarpanch?" With Path Compression, every villager remembers the top Sarpanch directly—making connectivity checks virtually O(1).',
      'Topological Sort (Kahn’s Algorithm) is a wedding planner’s checklist: you cannot serve dinner before the Halwai cooks, and the Halwai cannot cook before gas cylinders arrive. You always execute tasks with 0 pending prerequisites first, unlock the next wave, and if tasks remain stuck at the end, you just caught a circular deadlock!',
    ],
    mappingTable: [
      {
        indianElement: 'Village Sarpanch representing merged villages',
        technicalComponent: 'DSU Root Representative (find)',
        roleInSystem: 'Answers "are A and B connected?" in near-O(1) amortized time',
      },
      {
        indianElement: 'Villagers directly memorizing head Sarpanch',
        technicalComponent: 'Path Compression + Union by Rank',
        roleInSystem: 'Flattens DSU tree height to inverse Ackermann α(n) <= 4 for all Earth-scale N',
      },
      {
        indianElement: 'Tasks with zero pending wedding prerequisites',
        technicalComponent: 'inDegree === 0 Queue (Kahn’s Algorithm)',
        roleInSystem: 'Schedules DAG build steps (Maven, Webpack, Airflow) in valid execution order',
      },
      {
        indianElement: 'Keeping equal-rank cards in original deal order',
        technicalComponent: 'Stable Sort (MergeSort / Timsort)',
        roleInSystem: 'Preserves secondary sort order (e.g., sort by price, then by rating)',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Timsort: Why Real Languages Don’t Use Textbook QuickSort',
        detail:
          'Python, Java (Object arrays), and V8 JavaScript use Timsort—a hybrid of Merge Sort + Insertion Sort that exploits already-sorted real-world runs for O(n) best case, O(n log n) worst case, and guaranteed stability.',
      },
      {
        stepTitle: 'DSU Detects Cycles & Connected Components Dynamically',
        detail:
          'When edges arrive as a stream (network cables, social friend requests, Kruskal’s MST), if `find(u) === find(v)` before unioning, adding edge (u, v) creates a cycle.',
      },
      {
        stepTitle: 'Kahn’s Topological Sort Doubles as Cycle Detector',
        detail:
          'Compute in-degree for every node, enqueue all 0-in-degree nodes, pop and decrement neighbors. If `ordered.length < totalNodes`, a circular dependency cycle exists (e.g., Spring Bean A → B → A).',
      },
      {
        stepTitle: 'Counting / Radix Sort Breaks O(n log n)',
        detail:
          'Comparison sorts have a mathematical lower bound of Ω(n log n). When keys are bounded integers (e.g., exam scores 0–100 or 64-bit timestamps), Counting/Radix Sort runs in linear O(n + k) time.',
      },
    ],
    mermaidTitle: 'Kahn’s Topological Sort & DSU Path Compression',
    mermaidCode: `flowchart LR
  G[Gas Cylinder inDeg=0] --> H[Halwai Cooks inDeg=1->0]
  V[Veggies Arrive inDeg=0] --> H
  H --> D[Serve Dinner inDeg=1->0]
  D --> P[Clean Pandal inDeg=1->0]
  S1[Villager A] -.->|Path Compression| SR[Sarpanch Root]
  S2[Villager B] -.->|Path Compression| SR`,
    codeLanguage: 'typescript',
    codeFileName: 'dsuAndTopoSort.ts',
    codeSnippet: `// 1. Disjoint Set Union (Village Sarpanch with Path Compression + Rank)
export class DisjointSet {
  private parent: number[];
  private rank: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
  }
  find(x: number): number {
    if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]); // Path compression
    return this.parent[x];
  }
  union(a: number, b: number): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false; // Already in same Panchayat (cycle detected!)
    if (this.rank[ra] < this.rank[rb]) this.parent[ra] = rb;
    else if (this.rank[ra] > this.rank[rb]) this.parent[rb] = ra;
    else { this.parent[rb] = ra; this.rank[ra]++; }
    return true;
  }
}

// 2. Kahn's Topological Sort (Build Pipeline / Course Schedule)
export function topoSort(n: number, edges: [number, number][]): number[] | null {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const inDeg = new Array<number>(n).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); inDeg[v]++; }

  const q: number[] = [];
  for (let i = 0; i < n; i++) if (inDeg[i] === 0) q.push(i);

  const order: number[] = [];
  for (let head = 0; head < q.length; head++) {
    const cur = q[head];
    order.push(cur);
    for (const nxt of adj[cur]) {
      if (--inDeg[nxt] === 0) q.push(nxt);
    }
  }
  return order.length === n ? order : null; // null = circular deadlock!
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Using JS `Array.prototype.sort()` without a comparator sorts numbers lexicographically (`[10, 2, 1]` → `[1, 10, 2]`), silently scrambling e-commerce price filters and financial ledgers.',
      seniorEngineerFix:
        'Always pass explicit numeric comparators `(a, b) => a - b`, use DSU for real-time fraud-ring account clustering, and validate CI/microservice DAGs with Kahn’s topological sort before deploying.',
      beginnerJugaadMistake:
        'Using `q.shift()` inside a JS BFS/Kahn loop—turning an O(V+E) algorithm into O(V²) because shifting an array re-indexes every remaining element.',
    },
  },
  {
    id: 'devops-git-gitops-argocd',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'Git Internals, Rebasing & GitOps (ArgoCD)',
    shortTitle: 'Git Internals & GitOps',
    analogyTagline: 'Master Tailor Pattern Book & Self-Syncing Franchise Menu Board',
    complexityOrSlo: 'SHA-256 content-addressed DAG · Drift reconciliation < 3 min',
    desiStory: [
      'Most beginners think Git saves file diffs like "line 4 changed". In reality, Git is a Master Tailor’s polaroid album: every commit takes a complete compressed snapshot of your project, seals it with a cryptographic hash (SHA-1/SHA-256), and points back to its parent photo. A branch is not a folder copy—it is literally a tiny 41-byte sticky note pointing to one commit.',
      'GitOps (ArgoCD / Flux) is how a disciplined restaurant chain like Haldiram’s keeps 100 outlets identical. Instead of a manager SSH-ing into Outlet #42 to manually change the menu price (causing "configuration drift"), every outlet continuously watches the central Git Head Office menu repo. If someone manually tampers with a pod in production, ArgoCD immediately spots the drift and heals the cluster back to the exact Git commit.',
    ],
    mappingTable: [
      {
        indianElement: '41-byte sticky note on a photo album page',
        technicalComponent: 'Git Branch Ref (.git/refs/heads/main)',
        roleInSystem: 'Movable pointer to a commit hash—creating branches is instant O(1)',
      },
      {
        indianElement: 'Re-tailoring your kurta on top of latest design',
        technicalComponent: 'git rebase main',
        roleInSystem: 'Replays local feature commits cleanly onto latest main for linear history',
      },
      {
        indianElement: 'Outlet manager checking Head Office menu every 3 mins',
        technicalComponent: 'ArgoCD Reconciliation Controller',
        roleInSystem: 'Pull-based loop that enforces Live Cluster State === Desired Git State',
      },
      {
        indianElement: 'Manual chalk edit erased by franchise audit',
        technicalComponent: 'Self-Heal / Drift Detection',
        roleInSystem: 'Auto-reverts unauthorized `kubectl edit` hotfixes in production',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Content-Addressable Object Store (Blob, Tree, Commit)',
        detail:
          'Git stores files as Blobs, directories as Trees, and history points as Commits inside `.git/objects`. Identical files across 1,000 commits are deduplicated to a single hashed blob.',
      },
      {
        stepTitle: 'Merge vs. Rebase Golden Rule',
        detail:
          'Never `git rebase` commits already pushed to a shared branch (`main`)—it rewrites commit SHAs and breaks teammates’ histories. Rebase your private feature branch locally, then squash-merge via Pull Request.',
      },
      {
        stepTitle: 'Pull-Based GitOps Beats Push-Based CI Credentials',
        detail:
          'In legacy CI, Jenkins held admin kubeconfig secrets to push into production—one CI leak meant full cluster compromise. With ArgoCD, the cluster pulls read-only manifests from Git; CI never holds production K8s credentials.',
      },
      {
        stepTitle: 'Declarative Rollback = `git revert`',
        detail:
          'Rolling back a broken release no longer needs emergency kubectl guesswork. Revert the single image-tag commit in the GitOps repo and ArgoCD deterministically rolls all clusters back with a complete audit trail.',
      },
    ],
    mermaidTitle: 'Pull-Based GitOps (ArgoCD) Reconciliation Loop',
    mermaidCode: `flowchart LR
  Dev[Engineer PR] --> CI[CI Builds & Signs Image v2.4]
  CI --> GitOps[(GitOps Config Repo)]
  Argo[ArgoCD Controller Inside K8s] -->|Polls / Webhook| GitOps
  Argo -->|Compares Desired vs Live| K8s[Production Cluster]
  K8s -.->|Manual kubectl edit Drift!| Argo
  Argo -->|Auto Self-Heal Sync| K8s`,
    codeLanguage: 'yaml',
    codeFileName: 'argocd-application.yaml',
    codeSnippet: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: upi-payments-prod
  namespace: argocd
spec:
  project: fintech-core
  source:
    repoURL: https://github.com/acme-india/k8s-gitops-manifests.git
    targetRevision: main
    path: overlays/prod-mumbai
  destination:
    server: https://kubernetes.default.svc
    namespace: payments
  syncPolicy:
    automated:
      prune: true      # Remove orphaned K8s objects deleted from Git
      selfHeal: true   # Revert any manual 'kubectl edit' drift automatically
    syncOptions:
      - CreateNamespace=true
      - ServerSideApply=true`,
    productionReality: {
      tatkalSpikeFailure:
        'An engineer SSHs/runs `kubectl scale` or `kubectl edit configmap` during a midnight outage without committing to Git; the next morning’s deploy silently wipes the hotfix and brings the outage back.',
      seniorEngineerFix:
        'Lock production clusters to read-only for humans (`RBAC`), route every change through signed GitOps PRs with ArgoCD `selfHeal: true`, and encrypt secrets with External Secrets Operator or SOPS.',
      beginnerJugaadMistake:
        'Running `git push --force` on `main` (use `--force-with-lease` on feature branches only) or committing raw `.env` AWS keys into Git history (once pushed, rotate keys immediately!).',
    },
  },
  {
    id: 'devops-linux-namespaces-nginx',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'Linux Namespaces, cgroups & Reverse Proxies (Nginx/Envoy)',
    shortTitle: 'Linux cgroups & Reverse Proxy',
    analogyTagline: 'PG Hostel Room Partitions, Metered Electricity Limit & Society Receptionist',
    complexityOrSlo: 'Sub-millisecond proxy hop · Zero noisy-neighbor starvation',
    desiStory: [
      'A Docker container is NOT a mini Virtual Machine with its own OS—it is a regular Linux process living inside a PG Hostel. **Namespaces** are the plywood walls between rooms so Room 101 cannot see Room 102’s processes, files, or IP ports. **cgroups** are the individual electricity sub-meters and circuit breakers ensuring Room 101’s room-heater cannot trip the entire hostel’s power.',
      'An **Nginx or Envoy Reverse Proxy** is the sharp receptionist at a corporate tech park in Bengaluru. Visitors never walk directly up to developers’ desks (backend ports 8080/8081). Everyone stops at the reception desk (port 443): the receptionist checks their ID badge (TLS termination), stops spammers (rate limiting), serves printed brochures immediately (static caching), and routes genuine visitors to an available meeting room (upstream load balancing).',
    ],
    mappingTable: [
      {
        indianElement: 'PG hostel walls hiding other tenants',
        technicalComponent: 'Linux Namespaces (PID, NET, MNT, UTS)',
        roleInSystem: 'Isolates what a container process can SEE on the shared host kernel',
      },
      {
        indianElement: 'Per-room electricity meter & MCB cutoff',
        technicalComponent: 'Linux cgroups v2 (cpu.max, memory.max)',
        roleInSystem: 'Caps how much CPU/RAM a container can USE (prevents noisy neighbors)',
      },
      {
        indianElement: 'Tech park receptionist checking badges at lobby',
        technicalComponent: 'Reverse Proxy (Nginx / Envoy) TLS + Routing',
        roleInSystem: 'Terminates HTTPS, enforces rate limits, hides internal service topology',
      },
      {
        indianElement: 'Express pass lane for regular employees',
        technicalComponent: 'HTTP Keep-Alive Upstream Connection Pool',
        roleInSystem: 'Reuses backend TCP sockets instead of paying handshake cost per request',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'How OOMKilled (Exit Code 137) Actually Happens',
        detail:
          'When a container exceeds its cgroup `memory.max`, the Linux kernel OOM killer immediately sends `SIGKILL` (128 + 9 = exit code 137). Unlike a VM, the host kernel survives untouched.',
      },
      {
        stepTitle: 'cgroups v2 CPU Throttling Traps',
        detail:
          'Setting overly tight Kubernetes CPU limits (e.g., `200m` on a multi-threaded JVM) triggers CFS quota throttling every 100ms period, causing mysterious p99 latency spikes even when average CPU is 30%.',
      },
      {
        stepTitle: 'Nginx Event-Driven epoll vs. Thread-per-Connection',
        detail:
          'Instead of spawning 10,000 OS threads for 10,000 users (C10K problem), Nginx runs 1 worker per CPU core using non-blocking Linux `epoll`, handling 100,000+ concurrent connections on a few hundred MB of RAM.',
      },
      {
        stepTitle: 'Graceful Drain with `SIGTERM` & PreStop Hooks',
        detail:
          'Before killing a pod, stop sending new traffic at the reverse proxy, wait for in-flight HTTP requests to finish, and close keep-alive sockets cleanly so users never see 502 Bad Gateway.',
      },
    ],
    mermaidTitle: 'Reverse Proxy Reception → Linux Kernel cgroups/Namespaces Container',
    mermaidCode: `flowchart LR
  User[Client HTTPS :443] --> Proxy[Nginx / Envoy Receptionist]
  Proxy -->|TLS Offload + Rate Limit| Pool[Keep-Alive Upstream Pool]
  subgraph Host[Shared Linux Kernel]
    subgraph C1[Container 1: PID/NET Namespace + cgroup 512MB]
      App1[Spring Boot :8080]
    end
    subgraph C2[Container 2: PID/NET Namespace + cgroup 512MB]
      App2[Spring Boot :8080]
    end
  end
  Pool --> App1
  Pool --> App2`,
    codeLanguage: 'nginx',
    codeFileName: 'nginx-prod-proxy.conf',
    codeSnippet: `upstream app_backend {
    server 10.0.1.10:8080 max_fails=3 fail_timeout=15s;
    server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;
    keepalive 64; # Reuse TCP sockets to backend (skip handshake overhead)
}

limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;

server {
    listen 443 ssl http2;
    server_name api.shopindia.in;

    # Receptionist checks rate limit & forwards cleanly to private room
    location /api/ {
        limit_req zone=api_limit burst=40 nodelay;
        proxy_pass http://app_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection ""; # Required for keepalive pooling
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_connect_timeout 2s;
        proxy_read_timeout 15s;
    }
}`,
    productionReality: {
      tatkalSpikeFailure:
        'Omitting `proxy_http_version 1.1; proxy_set_header Connection "";` forces Nginx to open a brand-new TCP connection per API request, exhausting ephemeral ports (`TIME_WAIT`) at 15,000 RPS.',
      seniorEngineerFix:
        'Enable HTTP/1.1 upstream keepalive pools, tune `net.core.somaxconn` & file descriptor limits (`ulimit -n`), and monitor cgroup `nr_throttled` metrics alongside p99 latency.',
      beginnerJugaadMistake:
        'Exposing Spring Boot or Node directly on public port 80/443 without a reverse proxy, or running containers as `root` (UID 0) without a non-root `USER` directive.',
    },
  },
  {
    id: 'devops-sre-slo-chaos',
    domain: 'devops',
    domainLabel: 'DevOps & CI/CD',
    title: 'SRE: SLIs, SLOs, Error Budgets & Chaos Engineering',
    shortTitle: 'SRE, Error Budgets & Chaos',
    analogyTagline: 'Delhi Metro Mock Fire Drills & Monthly Late-Mark Allowance',
    complexityOrSlo: '99.9% SLO = 43.2 min/mo budget · 99.99% = 4.32 min/mo',
    desiStory: [
      'Aiming for 100% uptime is like demanding a restaurant never drop a single plate in 10 years—you would have to stop serving food completely! Instead, Site Reliability Engineering (SRE) sets an **Error Budget**, just like an office allowing 3 late marks per month. At 99.9% reliability, you have 43 minutes of permissible downtime per month. While you have budget left, ship new features fast. The moment your Error Budget hits zero, feature launches freeze and everyone fixes reliability.',
      '**Chaos Engineering** is like the Delhi Metro running planned mock fire drills on Sunday mornings instead of waiting for a real power cut during Monday 9 AM rush hour. By intentionally killing a pod or injecting 300ms database latency in a controlled blast radius, you verify your auto-failover actually works before IPL Final night.',
    ],
    mappingTable: [
      {
        indianElement: 'Actual train on-time percentage measured by clock',
        technicalComponent: 'SLI (Service Level Indicator)',
        roleInSystem: 'Real metric: Good Requests / Total Requests (e.g., latency < 250ms & HTTP < 500)',
      },
      {
        indianElement: 'Metro promise: 99.9% trains arrive within 2 mins',
        technicalComponent: 'SLO (Service Level Objective)',
        roleInSystem: 'Internal engineering reliability target over a 30-day rolling window',
      },
      {
        indianElement: 'Penalty refund promised to commuters if broken',
        technicalComponent: 'SLA (Service Level Agreement)',
        roleInSystem: 'Legal contract with customers—always looser than internal SLO',
      },
      {
        indianElement: 'Controlled Sunday mock fire drill',
        technicalComponent: 'Chaos Engineering (Litmus / AWS FIS)',
        roleInSystem: 'Proactively injects faults to expose hidden single points of failure',
      },
    ],
    technicalBreakdownSteps: [
      {
        stepTitle: 'Multi-Window Burn-Rate Alerts Beat Noisy CPU Alarms',
        detail:
          'Paging an engineer because CPU hit 85% causes alert fatigue when users feel zero pain. Page ONLY when error budget burn rate is fast (e.g., consuming 2% of your 30-day budget in 1 hour = 14.4× burn rate).',
      },
      {
        stepTitle: 'Blameless Postmortems Fix Systems, Not People',
        detail:
          'Firing the junior engineer who ran a bad migration does not prevent the next engineer from doing the same. Write blameless 5-Whys postmortems and add automated guardrails (dry-run linter, read-only replicas, approval gates).',
      },
      {
        stepTitle: 'Steady-State Hypothesis in Chaos Experiments',
        detail:
          'Never break production blindly. Define steady state (p99 < 200ms, 0% checkout failure), inject a small fault (kill 1 AZ or 1 Redis replica), observe automatic recovery, and keep an instant abort button ready.',
      },
      {
        stepTitle: 'Each Extra "Nine" Costs 10× More Engineering',
        detail:
          '99.9% allows 8.76 hours/year; 99.99% allows 52 minutes/year (multi-AZ active-active); 99.999% allows 5.26 minutes/year (multi-region active-active with zero-downtime schema migrations). Match SLO to real business value.',
      },
    ],
    mermaidTitle: 'SLO Error Budget & Multi-Window Burn-Rate Control Loop',
    mermaidCode: `flowchart LR
  M[Live Prometheus SLI Metrics] --> B{Error Budget Remaining?}
  B -->|> 25% Healthy| Ship[Ship New Features Rapidly]
  B -->|Fast Burn 14.4x!| Page[Page On-Call SRE Immediately]
  B -->|0% Exhausted| Freeze[Freeze Feature Deploys -> Reliability Sprint]
  Page --> Fix[Mitigate & Blameless Postmortem]
  Fix --> Guard[Add Automated Guardrail / Chaos Test]`,
    codeLanguage: 'yaml',
    codeFileName: 'slo-burn-rate-alert.yaml',
    codeSnippet: `# Prometheus Multi-Window Error Budget Burn Rate Alert (99.9% SLO = 0.001 error budget)
groups:
  - name: checkout-slo-alerts
    rules:
      - alert: CheckoutErrorBudgetFastBurn
        # Page immediately if 1h AND 5m error rate > 14.4x budget (exhausts 30d budget in 2 days)
        expr: |
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[1h]))
            / sum(rate(http_requests_total{service="checkout"}[1h]))
          ) > (14.4 * 0.001)
          and
          (
            sum(rate(http_requests_total{service="checkout",status=~"5.."}[5m]))
            / sum(rate(http_requests_total{service="checkout"}[5m]))
          ) > (14.4 * 0.001)
        for: 2m
        labels:
          severity: page
        annotations:
          summary: "Checkout burning 30-day error budget at >14.4x rate"`,
    productionReality: {
      tatkalSpikeFailure:
        'A team discovers during an actual AWS Availability Zone outage that their disaster-recovery failover script was never tested in 14 months and fails due to an expired IAM role.',
      seniorEngineerFix:
        'Run quarterly GameDays / Chaos drills in staging and canary prod, alert strictly on user-facing SLO burn rates, and automate toil away.',
      beginnerJugaadMistake:
        'Setting PagerDuty alarms on every minor metric (CPU > 70%, single pod restart), causing engineers to mute Slack alerts and miss real revenue-losing outages.',
    },
  },
];
