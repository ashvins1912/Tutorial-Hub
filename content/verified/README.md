# Verified problem content

Each problem is authored in four implementations and checked by a script before it counts as verified.

## Layout

```
content/verified/<topic>/<slug>/
  problem.json          statement, inputs, examples, fixed and random case rules
  python/brute.py       solve(...): the reference, written first
  python/optimal.py     solve(...): the fast version
  java/Brute.java       the brute force as a stdin/stdout program
  java/Optimal.java     the optimal solution as a stdin/stdout program
```

## problem.json

- `inputs`: one entry per argument of `solve`, each `int_array`, `int` or `matrix`.
- `output`: `bool`, `int`, `int_array`, `matrix` or `pair`.
- `checker` (optional): for problems with several correct answers. `pair_sum` accepts any valid index pair (Two Sum). `reorganize` accepts any rearrangement with no equal neighbours (Reorganize String). `unordered_rows` accepts the same set of rows in any order, with values in any order inside each row (3Sum).
- `examples`: hand-computed cases. The Python brute force must match them, so a wrong brute force cannot validate a wrong fast solution.
- `fixed_cases`: always-run edge cases, as argument lists.
- `gen`: one generator per input. Kinds: `uniform` and `sorted_uniform` (arrays), `sample_perm` (distinct values 0..n), `dup_once_or_twice` (values 1..n, each at most twice), `matrix`, and `int`.
- `random_cases`: how many seeded random cases to add (`seed` defaults to 12345).

## Input and output format

The Java programs read one case per line. Fields are separated by `;`, in the order of `inputs`:

- `int_array`: comma-separated integers, empty field = empty array
- `int`: an integer
- `matrix`: rows separated by `|`, values by `,`

Answers are one line each: `true`/`false`, an integer, comma-separated integers, or rows separated by `|`. An empty array or no pair prints an empty line.

## Adding a problem

1. Write `problem.json`, with at least three hand-computed `examples`, including an empty input where the problem allows one.
2. Write `python/brute.py` first, then `python/optimal.py`.
3. Translate both into Java using the same I/O format.
4. Run `npm run audit:verified` and fix anything it reports. A problem is verified only when every check passes.

## Running the checks

```bash
npm run audit:verified
```

The runner is `scripts/verify-verified-content.py`. It needs `python3`, `javac` and `java`.

## Status

- `arrays`: 20 of 20 problems verified, with Python and Java brute force and optimal solutions.
- `strings`: 18 of 18 problems verified, with Python and Java brute force and optimal solutions.
- `two-pointers`: 8 problems verified here (3Sum, Two Sum II, Squares of a Sorted Array, Move Zeroes, Remove Duplicates, Remove Duplicates II, String Compression, Sort Array By Parity). The inventory's 12 two-pointer problems are all verified once Container With Most Water, Trapping Rain Water, Sort Colors and Valid Palindrome (in `arrays` and `strings`) are counted.
- `sliding-window`: 9 problems verified here. The inventory's 12 sliding-window problems are all verified once Minimum Window Substring, Longest Substring Without Repeating Characters and Longest Repeating Character Replacement (in `strings`) are counted.
- `dynamic-programming`: 23 problems verified in this folder: Climbing Stairs, Fibonacci Number, Min Cost Climbing Stairs, House Robber, House Robber II, Coin Change, Coin Change II, Unique Paths, Minimum Path Sum, Edit Distance, Longest Increasing Subsequence, Longest Common Subsequence, Partition Equal Subset Sum, Target Sum, Word Break, Decode Ways, Longest Palindromic Subsequence, 0/1 Knapsack, Rod Cutting, Matrix Chain Multiplication, Burst Balloons, Regular Expression Matching, and Best Time to Buy and Sell Stock III. Two more inventory DP problems are verified in other folders: Maximum Product Subarray (`arrays`) and Palindromic Substrings (`strings`). All 25 inventory DP problems are now covered.

- `binary-search`: 14 problems verified: Binary Search, Search Insert Position, First and Last Position, Search in Rotated Sorted Array, Find Minimum in Rotated Sorted Array, Find Peak Element, Single Element in a Sorted Array, Search a 2D Matrix, Koko Eating Bananas, Capacity to Ship Packages Within D Days, Median of Two Sorted Arrays, Split Array Largest Sum, Allocate Minimum Number of Pages, and Aggressive Cows.

- `prefix-sum`: 5 problems verified: Continuous Subarray Sum, Find Pivot Index, Maximum Size Subarray Sum Equals k, Count Number of Nice Subarrays, Minimum Operations to Reduce X to Zero.
- `bit-manipulation`: 6 problems verified: Single Number, Number of 1 Bits, Counting Bits, Missing Number, Power of Two, Bitwise AND of Numbers Range.
- `mathematics`: 9 problems verified: Count Primes, Sieve of Eratosthenes, GCD and LCM, Factorial Trailing Zeroes, Excel Sheet Column Number, Happy Number, Integer Break, Reverse Integer, Power(x, n) for an integer base.

- `stack-queue`: 4 problems verified: Daily Temperatures, Next Greater Element II, Largest Rectangle in Histogram, Asteroid Collision.
- `greedy`: 8 problems verified: Jump Game, Jump Game II, Gas Station (net gain form), Candy, Assign Cookies, Partition Labels, Hand of Straights, Task Scheduler.
- `sliding-window` (additional): Sliding Window Maximum, Maximum Sum Subarray of Size K, Subarrays with K Different Integers, Longest Subarray of 1s After Deleting One Element.
- `two-pointers` (additional): Remove Element, Backspace String Compare.

- `heaps`: 4 problems verified: Kth Largest Element in an Array, Last Stone Weight, Kth Smallest Element in a Sorted Matrix, Top K Frequent Elements (sorted output).
- `hashing`: 4 problems verified: Longest Consecutive Sequence, Isomorphic Strings, Word Pattern, Intersection of Two Arrays.
- `sorting`: 8 problems verified: Bubble Sort, Selection Sort, Insertion Sort, Quick Sort, Heap Sort, Counting Sort, Radix Sort, Sort an Array (merge sort). Kth Largest Element is in `heaps`.

- `graphs`: 17 problems verified in this folder (including Clone Graph, Course Schedule II, Alien Dictionary, Reconstruct Itinerary, Accounts Merge, Pacific Atlantic, and Flood Fill alongside the initial 11).
- `binary-trees`: 17 problems verified: Maximum Depth, Same Tree, Symmetric Tree, Diameter, Balanced Tree, Level Order, Zigzag Level Order, Right Side View, Lowest Common Ancestor, Maximum Path Sum, Construct from Preorder and Inorder, Serialize and Deserialize, Vertical Order, Boundary Traversal, Path Sum II, Flatten to Linked List, Invert Binary Tree.
- `bst`: 9 problems verified: Search, Insert, Delete, Validate, Kth Smallest, Lowest Common Ancestor, Sorted Array to BST, BST Iterator (design), Recover BST.
- `linked-lists`: 15 problems verified: Reverse, Middle, Cycle, Cycle II, Merge Two Sorted, Remove Nth From End, Add Two Numbers, Reorder, Reverse Nodes in K Group, Copy Random Pointer, Intersection of Two Lists, Palindrome, Sort List, Rotate List, LRU Cache (design).
- `backtracking`: 14 problems verified: Subsets, Subsets II, Permutations, Permutations II, Combination Sum, Combination Sum II, Letter Combinations, Generate Parentheses, Word Search, N-Queens (count), Sudoku Solver, Palindrome Partitioning, Rat in a Maze (count), M-Coloring.
- `intervals`: 9 problems verified: Merge, Insert, Non-overlapping Removals, Meeting Rooms, Meeting Rooms II, Minimum Arrows, Minimum Interval to Include Each Query, My Calendar I, My Calendar II. Employee Free Time is not yet written: the verifier has no nested-list input kind.
- `trie`: 7 problems verified: Implement Trie, Add and Search Word, Word Search II, Replace Words, Longest Word in Dictionary, Maximum XOR, Search Suggestions System.
- `heaps` (additional): 8 total verified problems in folder.
- `stack-queue` (additional): 11 total verified problems in folder (including `stack-queue-min-stack`).

**Total on disk:** 272 verified problem directories (`problem.json` files) in `content/verified/` (all deterministic problems in the 293-problem master inventory, accounting for cross-topic coverage; run `npm run audit:verified` with `python3`, `javac`, and `java` to verify all implementations).
- Newly added & verified (27 directories): `two-pointers-4sum`, `two-pointers-valid-palindrome-ii`, `hashing-design-hashmap`, `stack-queue-online-stock-span`, `bst-two-sum-iv-input-is-a-bst`, `backtracking-word-break-ii`, `graphs-clone-graph`, `greedy-merge-triplets-to-form-target-triplet`, `greedy-job-sequencing-problem`, `bit-manipulation-reverse-bits`, `bit-manipulation-sum-of-two-integers`, `bit-manipulation-single-number-ii`, `bit-manipulation-single-number-iii`, `bit-manipulation-subsets-using-bitmasking`, `bit-manipulation-xor-queries-of-a-subarray`, `intervals-employee-free-time` (flattened `[start, end]` matrix encoding), `prefix-sum-range-sum-query-immutable`, `prefix-sum-range-sum-query-2d-immutable`, `prefix-sum-corporate-flight-bookings`, and all 8 `advanced-data-structures` problems (`implement-lfu-cache`, `design-twitter`, `range-sum-query-mutable`, `implement-segment-tree`, `fenwick-tree-binary-indexed-tree`, `design-skiplist`, `design-underground-system`, `all-o-1-data-structure`).
- Intentionally skipped: `Insert Delete GetRandom O(1)` (`getRandom` is non-deterministic).
