# From brute force to an optimal solution

This guide gives one repeatable method for solving coding problems. You start with a correct but slow solution, find the work that is repeated, and remove it step by step. The aim is to explain each decision, not to memorize answers.

## The core loop

1. **Restate** the problem in your own words.
2. **Pin down the rules** with a small example, including edge cases.
3. **Write a brute force** solution, even if it is slow. It gives you a correct baseline and a way to check faster versions.
4. **Measure the cost** of the brute force: time and extra memory.
5. **Find the repeated work.** Ask what the brute force recomputes or re-scans.
6. **Pick a pattern** that removes that repetition (table below).
7. **Implement, then test** the optimized version against the brute force on random small inputs.
8. **State the trade-off**: what you gained in time, and what extra memory you paid.

Never skip step 3. A brute force is your reference. If the fast version disagrees with it on small inputs, the fast version is wrong.

## Step 1–2: Understand before coding

Ask these questions before you write any code:

- What are the inputs and their limits? (`n` up to 10 or up to 10^5 changes the answer.)
- Can values be negative, zero, empty, duplicated, or already sorted?
- Is the answer a value, a count, a boolean, or the actual items?
- Must the output be in a specific order?

Work one example by hand and write down what you did. Your steps show the rule you are about to implement.

## Step 3–4: Brute force and its cost

**Example: Two Sum.** Given an array `nums` and a `target`, return the indexes of two numbers that add up to `target`.

```python
def two_sum_brute(nums, target):
    n = len(nums)
    for i in range(n):              # n choices for the first number
        for j in range(i + 1, n):   # up to n choices for the second
            if nums[i] + nums[j] == target:
                return [i, j]
    return []
```

Cost: about `n²/2` comparisons, so `O(n²)` time and `O(1)` extra memory.

Notice what it does: for each `nums[i]`, it scans the rest of the array to find `target - nums[i]`. That scan is the repeated work.

## Step 5–6: Find the repeated work and choose a pattern

Ask: *"For each step, what am I searching for, and could I remember what I already saw?"*

In Two Sum, the question at each position is "have I already seen `target - x`?" A **hash map** answers that in `O(1)` on average.

```python
def two_sum(nums, target):
    seen = {}                        # value -> index of value seen so far
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:             # O(1) lookup instead of a scan
            return [seen[need], i]
        seen[x] = i                  # store after checking, so i is not paired with itself
    return []
```

Cost: `O(n)` time, `O(n)` extra memory. You traded memory for speed.

**Why store after checking?** If you stored `x` before checking, then `nums = [3, 5]` with `target = 6` would find `need = 3` at index 0 and return `[0, 0]`, pairing an element with itself. Checking first means `seen` only holds earlier indexes, so every returned pair uses two different positions.

## Common repeated-work patterns

Use this table to match a brute force to a technique.

| Brute force signature | Repeated work | Typical optimization |
|---|---|---|
| Nested loops looking for a partner value | Scanning for a matching value | Hash map / set (`seen`) |
| Checking every substring or subarray | Re-scanning overlapping windows | Sliding window |
| Summing every subarray | Re-adding the same numbers | Prefix sums |
| Pairs in a sorted array | Checking pairs that cannot work | Two pointers from both ends |
| Searching a sorted array linearly | Ignoring the order | Binary search |
| Repeatedly finding the min or max | Re-scanning for the next best | Heap / priority queue |
| Recursion that solves the same subproblem many times | Recomputing identical states | Memoization, then bottom-up DP |
| Checking all orders or all subsets | Exploring dead branches | Pruning / backtracking with early exit |
| Repeatedly connecting or querying groups | Re-walking connections | Union-find |

## Worked example 2: Longest substring without repeating characters

**Brute force:** try every substring, check whether it has duplicates.

```python
def length_brute(s):
    best = 0
    for i in range(len(s)):
        for j in range(i, len(s)):
            window = s[i:j + 1]
            if len(set(window)) == len(window):   # no duplicates
                best = max(best, len(window))
    return best
```

Cost: `O(n³)` in this form (the substring creation and set check each take time).

**What is repeated?** When the window moves right by one, almost all of its characters stay. You rebuild and re-check them.

**Optimization: sliding window with a last-seen index.**

```python
def length_of_longest_substring(s):
    last = {}          # character -> index of its latest occurrence
    left = 0           # left edge of the current duplicate-free window
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1     # jump left past the previous copy
        last[ch] = right
        best = max(best, right - left + 1)
    return best
```

Cost: `O(n)` time, `O(alphabet)` memory.

**Mistake to avoid:** forgetting `last[ch] >= left`. A character seen long ago outside the current window must not move `left` backward.

## Worked example 3: Subarray sum equals k

**Brute force:** check every subarray sum.

```python
def subarray_sum_brute(nums, k):
    count = 0
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            if total == k:
                count += 1
    return count
```

Cost: `O(n²)`.

**Repeated work:** `sum(i..j) = prefix[j+1] - prefix[i]`. You need the count of earlier prefixes equal to `current_prefix - k`.

```python
from collections import defaultdict

def subarray_sum(nums, k):
    seen = defaultdict(int)
    seen[0] = 1          # the empty prefix
    prefix = 0
    count = 0
    for x in nums:
        prefix += x
        count += seen[prefix - k]   # how many earlier prefixes complete a subarray
        seen[prefix] += 1
    return count
```

Cost: `O(n)` time. The combination of prefix sums and a hash map is one of the most useful interview patterns.

## Step 7: Test the optimized version

Keep a brute force next to the fast one, then compare them:

```python
import random

for _ in range(1000):
    nums = [random.randint(-5, 5) for _ in range(random.randint(0, 8))]
    k = random.randint(-5, 5)
    assert subarray_sum(nums, k) == subarray_sum_brute(nums, k), (nums, k)
```

Always test these edge cases by hand:

- empty input;
- one element;
- all equal values;
- negative numbers (for sums and prefix logic);
- the answer at the very start or very end;
- no valid answer.

## Step 8: Explain the trade-off

A complete answer sounds like this:

> "The brute force checks every pair, `O(n²)` time and `O(1)` memory. I notice each step searches for a value I could have stored. A hash map lets me check in `O(1)`, so the total is `O(n)` time and `O(n)` memory. I store after checking so an element cannot pair with itself."

## Practice plan

1. Solve Two Sum, then solve 3Sum by reducing it to sorted two-pointer search.
2. Re-do each worked example without looking, starting from the brute force.
3. For every solution you write, write the brute force first and compare complexities out loud.
4. When you are stuck for more than 10 minutes, write the brute force, then name exactly what it repeats.

## Quick checklist

- [ ] I stated the inputs, limits and edge cases.
- [ ] I wrote a correct brute force first.
- [ ] I named the repeated work.
- [ ] I chose a pattern from the table, and explained why it fits.
- [ ] I compared optimized and brute force on random small inputs.
- [ ] I stated time and memory before and after.
