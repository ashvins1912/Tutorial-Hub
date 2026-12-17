# Coding concepts by level

A concept map from first program to system design. Each level builds on the one before it. Within a level, learn the concepts in order, because later ones assume the earlier ones.

For each concept you will see: **what it is**, **when to use it**, a **short example**, and a **common mistake**. Work the examples by hand before running them.

Levels:

1. [Beginner](#level-1-beginner): write and read small programs
2. [Elementary](#level-2-elementary): structure data and reuse logic
3. [Intermediate](#level-3-intermediate): solve problems efficiently
4. [Advanced](#level-4-advanced): design algorithms and data structures
5. [Expert](#level-5-expert): build and operate real systems

---

## Level 1: Beginner

### Variables and types
- **What:** a named place that stores a value. Types say what kind (integer, string, boolean).
- **When:** every program.
- **Example:** `price = 120` then `price = price + 30` changes the stored value.
- **Mistake:** expecting `"5" + 5` to be `10`. In most languages it is an error or a string.

### Expressions and conditionals
- **What:** combine values with operators; choose a path with `if` / `else`.
- **Example:**
  ```python
  if age >= 18:
      print("adult")
  else:
      print("minor")
  ```
- **Mistake:** `=` (assign) used where `==` (compare) was meant.

### Loops
- **What:** repeat work. `for` loops over a known sequence; `while` loops until a condition changes.
- **Example:** `total = 0` then `for x in prices: total += x`.
- **Mistake:** a `while` loop whose condition never changes, which never ends.

### Functions
- **What:** a named, reusable block that takes inputs and returns output.
- **When:** whenever you repeat a piece of logic.
- **Example:**
  ```python
  def total_price(prices):
      return sum(prices)
  ```
- **Mistake:** printing inside a function when you meant to return the value, so the caller gets `None`.

### Lists (arrays) and strings
- **What:** ordered collections; strings are sequences of characters.
- **Example:** `names[0]` is the first item; indexes start at 0.
- **Mistake:** off-by-one errors, e.g. `names[len(names)]` is out of range.

### Reading error messages
- **What:** the error type and the line number tell you where to start.
- **Practice:** deliberately break a program, read the message, fix it.

---

## Level 2: Elementary

### Dictionaries (maps) and sets
- **What:** dictionaries map keys to values; sets store unique items.
- **When:** counting, grouping, checking "have I seen this?" quickly.
- **Example:** `counts[word] = counts.get(word, 0) + 1`.
- **Mistake:** using a mutable object (a list) as a dictionary key; keys must be immutable.

### Scope and state
- **What:** where a variable is visible, and what changes it.
- **Mistake:** a default argument like `def add(x, items=[])` keeps one list between calls. Use `None` and create the list inside.

### Recursion (basics)
- **What:** a function that calls itself on a smaller problem, with a base case that stops.
- **Example:**
  ```python
  def factorial(n):
      if n <= 1:          # base case
          return 1
      return n * factorial(n - 1)
  ```
- **Mistake:** missing or unreachable base case, which causes a stack overflow.

### Sorting
- **What:** arrange items by a key. Built-in sorts are usually `O(n log n)`.
- **When:** to make a search, a comparison, or a two-pointer approach possible.
- **Example:** `people.sort(key=lambda p: p.age)`.

### Basic complexity
- **What:** how time and memory grow with input size `n`.
- **Learn:** `O(1)`, `O(n)`, `O(n log n)`, `O(n²)`. Count loops: one loop over `n` is `O(n)`; nested loops are usually `O(n²)`.
- **Mistake:** calling a loop inside a loop `O(n)` just because it has one visible loop.

### Files and input/output
- **What:** read data from files and write results.
- **Mistake:** forgetting to close files or to handle a missing file (use `with open(...)`).

---

## Level 3: Intermediate

### Two pointers
- **What:** two indexes move through a sorted or ordered sequence to find a pair or range.
- **Example:** in a sorted array, find two numbers that sum to a target by moving the left pointer up or the right pointer down.
- **Mistake:** moving the wrong pointer, so you skip the only valid pair.

### Sliding window
- **What:** a window over a sequence expands on the right and shrinks on the left, tracking a valid state.
- **When:** longest or shortest subarray or substring with a condition.
- **Example:** see the worked example in [the problem-solving guide](PROBLEM_SOLVING_BRUTE_FORCE_TO_OPTIMAL.md).
- **Mistake:** forgetting to update the window state when shrinking the left edge.

### Prefix sums
- **What:** precompute running totals so any range sum is one subtraction.
- **Example:** `sum(i..j) = prefix[j+1] - prefix[i]`.
- **Mistake:** off-by-one in the prefix array, which should have length `n + 1`.

### Stacks and queues
- **What:** a stack is last-in, first-out; a queue is first-in, first-out.
- **When:** stack for nested structure, undo, and "next greater element"; queue for processing in arrival order.
- **Example:** check balanced brackets with a stack.
- **Mistake:** using a list's front for a queue (`pop(0)` is `O(n)`); use `collections.deque`.

### Linked lists
- **What:** nodes that each hold a value and a pointer to the next node.
- **Mistake:** losing the rest of the list when reassigning `next`; save the next node first.

### Binary search
- **What:** halve a sorted search space each step.
- **Example:**
  ```python
  def binary_search(nums, target):
      lo, hi = 0, len(nums) - 1
      while lo <= hi:
          mid = (lo + hi) // 2
          if nums[mid] == target:
              return mid
          if nums[mid] < target:
              lo = mid + 1
          else:
              hi = mid - 1
      return -1
  ```
- **Mistake:** `mid = (lo + hi) / 2` with floats, or an infinite loop from wrong bound updates. Also works on any monotonic condition, not only values.

### Trees and traversal
- **What:** nodes with children; traverse with depth-first (recursive) or breadth-first (queue).
- **Example:** depth-first traversal visits a node, then its children in order.
- **Mistake:** forgetting the base case for `None` children.

### Graphs: BFS and DFS
- **What:** breadth-first finds shortest paths in unweighted graphs; depth-first explores all reachable nodes.
- **Mistake:** not tracking visited nodes, which loops forever on cycles.

### Hashing trade-offs
- **What:** average `O(1)` lookups depend on the hash function and on collisions.
- **Mistake:** assuming worst-case `O(1)`; worst cases can be `O(n)`.

---

## Level 4: Advanced

### Dynamic programming
- **What:** solve a problem by combining answers to smaller subproblems, storing results to avoid repeats.
- **Steps:** define the state, write the recurrence, set the base cases, choose the order.
- **Example:** climbing stairs with 1 or 2 steps: `ways[i] = ways[i-1] + ways[i-2]`.
- **Mistake:** defining a state that does not capture everything the future depends on.

### Memoization vs bottom-up
- **What:** memoization caches recursive results; bottom-up fills a table in order.
- **Trade-off:** memoization is easier to write correctly; bottom-up avoids recursion depth limits and can use less memory.

### Greedy algorithms
- **What:** make the locally best choice each step.
- **When:** only when a proof shows that local choices lead to a global optimum (e.g., interval scheduling by earliest end time).
- **Mistake:** assuming greedy works without checking a counterexample.

### Heaps and priority queues
- **What:** maintain the smallest (or largest) item efficiently, `O(log n)` per insert or remove.
- **Example:** the `k` largest values, or merging sorted lists.
- **Mistake:** forgetting Python's `heapq` is a min-heap; negate values for a max-heap.

### Tries
- **What:** a tree where each path spells a prefix, used for word search and autocomplete.
- **Mistake:** not marking the end of a word, so prefixes look like complete words.

### Union-find (disjoint set)
- **What:** group items and answer "are these connected?" quickly with path compression and union by rank.
- **Example:** detecting cycles in an undirected graph.

### Shortest paths and topological order
- **What:** Dijkstra for non-negative weights; topological sort for ordering tasks with dependencies.
- **Mistake:** running Dijkstra with negative edge weights.

### Concurrency basics
- **What:** multiple tasks running at overlapping times. Threads and async code share memory or events.
- **Key risks:** race conditions (two writers at once) and deadlocks (each waits for the other).
- **Practice:** make a counter safe with a lock, then remove the lock and observe the wrong result.

---

## Level 5: Expert

### Designing for trade-offs
- **What:** every design buys one property by paying in another (latency vs cost, consistency vs availability).
- **Practice:** for each decision, write what you gain, what you pay, and what would change your mind.

### Databases and indexes
- **What:** an index lets the database find rows without scanning the whole table, at a cost in writes and storage.
- **Mistake:** indexing every column, which slows writes.
- **Also learn:** transactions (all-or-nothing changes) and isolation levels.

### Caching
- **What:** keep frequent results closer to the user.
- **Hard part:** invalidation. Decide when a cached value is stale.
- **Mistake:** caching user-specific data under a shared key.

### Consistency and idempotency
- **What:** a request is idempotent if repeating it has the same effect as doing it once.
- **When:** retries after timeouts. Use an idempotency key so a repeated payment is recorded once.

### Scalability
- **What:** scale up (bigger machine) or scale out (more machines). Partition data to spread load.
- **Mistake:** scaling the stateless layer while one database remains the bottleneck.

### Observability
- **What:** logs, metrics and traces that let you see what a system is doing.
- **Practice:** pick one failure signal (error rate, latency percentile) and explain how you would detect and recover from it.

### Testing strategy
- **What:** unit tests for logic, integration tests for components, end-to-end tests for workflows.
- **Practice:** compare an optimized algorithm to a brute force on random inputs (see the problem-solving guide).

### Security basics
- **What:** validate input, never trust the client, keep secrets out of code, and limit what each user can do.
- **Mistake:** building SQL strings from user input; use parameterized queries.

---

## How to progress

1. Do the **practice** at your current level until you can explain each concept without notes.
2. For each concept, write one example of your own with different values.
3. Move up a level only after you can solve a problem from the previous level using the method in [the problem-solving guide](PROBLEM_SOLVING_BRUTE_FORCE_TO_OPTIMAL.md).
4. Revisit earlier levels after a few weeks. Spaced repetition keeps the basics fast.

## Where to go next in this repository

- [Beginner study guide](BEGINNER_STUDY.md) for guided first lessons.
- [Complete DSA mastery curriculum](COMPLETE_DSA_MASTERY_CURRICULUM.md) for the full algorithm path.
