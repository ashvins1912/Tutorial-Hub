# Interview Games · practice plan and problem index

Open AlgoForge Arcade → Interview Games. Select a topic in the dropdown. Each topic offers three games and five coding links. Search the coding library by problem name, source, number or topic.

## Why these problems

I compared the existing 28-pattern and Constraint Switch lists against the topics and progression in [LeetCode 75](https://leetcode.com/studyplan/leetcode-75/), [NeetCode 250](https://neetcode.io/practice/practice/neetcode250), [Striver’s 180](https://takeuforward.org/prep-hub/strivers-180-master-dsa-patterns) and the [CSES problem set](https://cses.fi/problemset/). The 60 source pages linked below were checked for title, identifier and exercise fit. Selection favors problems where a small change in the contract changes a decision. This is a teaching sequence. No employer frequency or interview success rate is inferred.

The two existing game lists cover 211 unique LeetCode IDs. The new deck adds 36 different LeetCode IDs and 24 CSES IDs. That gives 271 distinct platform and ID pairs across those lists. Some are already mentioned in other study modules. Different platforms also contain closely related exercises, such as Ferris Wheel and Boats to Save People. The two cards focus on proof and implementation respectively.

## How to practise

1. **Strategy Match** pairs five problem clues with candidate moves. Explain what would make another choice fail before selecting. The debrief gives an original explanation and an implementation link. Finish the set to credit Comparison on the related coach topics.
2. **Bug Hunt** gives one flawed rule and three inputs. Predict which input exposes it. Compare the faulty and correct outputs, then expand the failing trace. The first choice updates Debugging.
3. **Trace Challenge** asks for the next state or value at each checkpoint. Once answered, the checkpoint reveals the expected state so an early error need not cascade. Completing the trace records the percentage correct under Application.
4. **Code the solution** on the linked platform. State the invariant, analyze worst-case costs, test an edge case, then change the constraint. External submissions are not imported. Use Review in coach to revisit the current topic.

## Decisions that change the algorithm

| Level | Topic | Interview check |
| --- | --- | --- |
| Foundations | Frequency maps | A set catches duplicates. Three identical inputs show why a count is needed to enumerate index pairs. |
| Foundations | Pairing passengers | Explain why an item that cannot pair with the lightest remaining item must travel alone. |
| Foundations | Signed prefix sums | Compare counting a signed total with counting a fixed number of odd values. Negative entries can invalidate the usual shrinking sum. |
| Foundations | Interval boundaries | Separate maximum simultaneous use from maximum compatible selections. Specify whether an endpoint is included. |
| Applied | Monotonic stacks | Distinguish greater from greater-or-equal. Explain who owns a slice when two maxima tie. |
| Applied | Search on the answer | Define a monotone predicate. Production time seeks a first feasible value, while equal portions seek a last feasible value. |
| Applied | Ordered counting | Compare CSES 1635 and 1636 using the sample counts. For coins 1 and 2 with total 3 there are three sequences and two multisets. |
| Applied | Weighted paths | A city alone can be insufficient state. With a coupon track whether it has been used. With zero and one costs use deque relaxations. |
| Advanced | Dynamic connectivity | Separate successful merges from redundant edges. Add edge costs to turn connectivity into a spanning-tree decision. |
| Advanced | Ancestor jumps | Compare repeated ancestor jumps to a single query with ordered search-tree keys. |
| Advanced | Overlapping matches | A successful match can leave a reusable border. Contrast counting every occurrence with stopping at the first. |
| Advanced | Mutable sums | A point assignment uses a delta. A range addition with point reads instead changes two difference boundaries. |

## Verification boundaries

Every playable numeric round requires exactly one failing candidate and agreement between each final answer and a reference calculation. Automated regression covers 500 seeds for each topic, giving 6,000 rounds and 18,000 candidate checks. Bounded inputs repeat. Some references are closed-form results for a fixed graph or chain. These checks do not independently prove each intermediate explanation or assess external submissions. Round scores are browser-local and reflect the latest measured skill. The Foundations, Applied and Advanced bands specify teaching order, independent of platform difficulty.

## All 60 coding links

### 1. Frequency maps

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1621 · Distinct Numbers](https://cses.fi/problemset/task/1621/) | Count different values without sorting. |
| [CSES 1755 · Palindrome Reorder](https://cses.fi/problemset/task/1755/) | Reorder letters into a palindrome if possible. |
| [LeetCode 1207 · Unique Number of Occurrences](https://leetcode.com/problems/unique-number-of-occurrences/) | No two values may have the same frequency. What checks the second condition? |
| [LeetCode 1512 · Number of Good Pairs](https://leetcode.com/problems/number-of-good-pairs/) | Count equal index pairs as entries arrive. |
| [LeetCode 2364 · Count Number of Bad Pairs](https://leetcode.com/problems/count-number-of-bad-pairs/) | Count pairs where the index gap differs from the value gap. |

### 2. Pairing passengers

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1640 · Sum of Two Values](https://cses.fi/problemset/task/1640/) | Find two entries with a target sum and report their original positions after sorting. |
| [CSES 1090 · Ferris Wheel](https://cses.fi/problemset/task/1090/) | A gondola takes at most two riders. Why can the heavy rider be sent alone? |
| [LeetCode 881 · Boats to Save People](https://leetcode.com/problems/boats-to-save-people/) | Count rescue boats with two seats in a single sweep after sorting. What moves on each boat? |
| [LeetCode 611 · Valid Triangle Number](https://leetcode.com/problems/valid-triangle-number/) | Count all positive-area triangles without enumerating every triple. |
| [LeetCode 1877 · Minimize Maximum Pair Sum in Array](https://leetcode.com/problems/minimize-maximum-pair-sum-in-array/) | Pair every entry of an even array to minimize the largest pair sum. |

### 3. Signed prefix sums

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1646 · Static Range Sum Queries](https://cses.fi/problemset/task/1646/) | Many inclusive sum queries on a fixed one-based array. |
| [CSES 1661 · Subarray Sums II](https://cses.fi/problemset/task/1661/) | Count target-sum slices when negative entries are allowed. |
| [LeetCode 724 · Find Pivot Index](https://leetcode.com/problems/find-pivot-index/) | Find the first balance point excluding its own value from both sides. |
| [LeetCode 930 · Binary Subarrays With Sum](https://leetcode.com/problems/binary-subarrays-with-sum/) | Count binary slices with an exact sum by subtracting two window counts. |
| [LeetCode 1248 · Count Number of Nice Subarrays](https://leetcode.com/problems/count-number-of-nice-subarrays/description/) | Count slices with exactly k odd entries even when adjacent entries are even. |

### 4. Interval boundaries

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1619 · Restaurant Customers](https://cses.fi/problemset/task/1619/) | Find peak occupancy from a fixed set of visits. |
| [CSES 1629 · Movie Festival](https://cses.fi/problemset/task/1629/) | Maximize the number of films a visitor can watch without overlap. |
| [LeetCode 1854 · Maximum Population Year](https://leetcode.com/problems/maximum-population-year/) | Find the earliest year attaining maximum population. |
| [LeetCode 1943 · Describe the Painting](https://leetcode.com/problems/describe-the-painting/) | Report constant color mixtures along a number line. |
| [LeetCode 732 · My Calendar III](https://leetcode.com/problems/my-calendar-iii/description/) | Report the peak after every new calendar booking on a large coordinate domain. |

### 5. Monotonic stacks

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1645 · Nearest Smaller Values](https://cses.fi/problemset/task/1645/) | For each value find the nearest strictly smaller earlier position. |
| [CSES 1142 · Advertisement](https://cses.fi/problemset/task/1142/) | Find the largest rectangle below a skyline. |
| [LeetCode 1019 · Next Greater Node In Linked List](https://leetcode.com/problems/next-greater-node-in-linked-list/) | For each linked-list value report the first larger value on its right. |
| [LeetCode 2104 · Sum of Subarray Ranges](https://leetcode.com/problems/sum-of-subarray-ranges/) | Add maximum minus minimum over every slice. |
| [LeetCode 1944 · Number of Visible People in a Queue](https://leetcode.com/problems/number-of-visible-people-in-a-queue/description/) | Count visible people to the right in a line of distinct heights. |

### 6. Search on the answer

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1620 · Factory Machines](https://cses.fi/problemset/task/1620/) | Find the first time parallel machines reach a production quota. |
| [CSES 1085 · Array Division](https://cses.fi/problemset/task/1085/) | Minimize the heaviest of k contiguous groups of positive items. |
| [LeetCode 1760 · Minimum Limit of Balls in a Bag](https://leetcode.com/problems/minimum-limit-of-balls-in-a-bag/description/) | Minimize the largest bag after a limited number of binary splits. |
| [LeetCode 1870 · Minimum Speed to Arrive on Time](https://leetcode.com/problems/minimum-speed-to-arrive-on-time/description/) | Find a minimum train speed when departures wait for integer hours. |
| [LeetCode 2226 · Maximum Candies Allocated to K Children](https://leetcode.com/problems/maximum-candies-allocated-to-k-children/description/) | Maximize equal candy portions without combining piles. |

### 7. Ordered counting

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1635 · Coin Combinations I](https://cses.fi/problemset/task/1635/) | Count coin sequences where reversing the order can change the answer. |
| [CSES 1636 · Coin Combinations II](https://cses.fi/problemset/task/1636/) | Count coin multisets, grouping all arrangements of the same coins together. |
| [LeetCode 377 · Combination Sum IV](https://leetcode.com/problems/combination-sum-iv/) | Count ordered sums using a set of positive numbers. What changes if zero becomes reusable? |
| [LeetCode 279 · Perfect Squares](https://leetcode.com/problems/perfect-squares/) | Minimize the number of square terms summing to a target. |
| [LeetCode 2585 · Number of Ways to Earn Points](https://leetcode.com/problems/number-of-ways-to-earn-points/) | Each question type has a limited supply. Count ways to reach a score. |

### 8. Weighted paths

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1671 · Shortest Routes I](https://cses.fi/problemset/task/1671/) | Compute minimum cost from one city to all others along positive directed roads. |
| [CSES 1195 · Flight Discount](https://cses.fi/problemset/task/1195/) | A flight coupon halves one fare. How should two arrivals at the same city differ? |
| [LeetCode 882 · Reachable Nodes In Subdivided Graph](https://leetcode.com/problems/reachable-nodes-in-subdivided-graph/description/) | Count reachable points including inserted vertices along subdivided roads. |
| [LeetCode 2290 · Minimum Obstacle Removal to Reach Corner](https://leetcode.com/problems/minimum-obstacle-removal-to-reach-corner/) | Moving onto a grid square costs either zero or one. Avoid a heap. |
| [LeetCode 1928 · Minimum Cost to Reach Destination in Time](https://leetcode.com/problems/minimum-cost-to-reach-destination-in-time/description/) | Minimize tolls subject to a strict travel-time budget. |

### 9. Dynamic connectivity

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1676 · Road Construction](https://cses.fi/problemset/task/1676/) | Report the number of connected groups and largest size after each new road. |
| [CSES 1675 · Road Reparation](https://cses.fi/problemset/task/1675/) | Buy the cheapest set of roads connecting all towns. |
| [LeetCode 990 · Satisfiability of Equality Equations](https://leetcode.com/problems/satisfiability-of-equality-equations/) | Check a mixture of equality and inequality statements independent of input order. |
| [LeetCode 1579 · Remove Max Number of Edges to Keep Graph Fully Traversable](https://leetcode.com/problems/remove-max-number-of-edges-to-keep-graph-fully-traversable/) | Two travelers have private and shared roads. Remove as many roads as possible. |
| [LeetCode 2421 · Number of Good Paths](https://leetcode.com/problems/number-of-good-paths/) | Count paths whose equal endpoints bound all intermediate values in a tree. |

### 10. Ancestor jumps

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1687 · Company Queries I](https://cses.fi/problemset/task/1687/) | An employee asks for a manager k levels above with many repeated queries. |
| [CSES 1688 · Company Queries II](https://cses.fi/problemset/task/1688/) | Many queries ask for the closest shared manager in an arbitrary hierarchy. |
| [LeetCode 1483 · Kth Ancestor of a Tree Node](https://leetcode.com/problems/kth-ancestor-of-a-tree-node/) | A zero-based parent array uses −1 for no parent. How do doubled jumps avoid invalid indices? |
| [LeetCode 235 · Lowest Common Ancestor of a Binary Search Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/) | Find the common ancestor of two known keys in an ordered search tree without preprocessing. |
| [LeetCode 2096 · Step-By-Step Directions From a Binary Tree Node to Another](https://leetcode.com/problems/step-by-step-directions-from-a-binary-tree-node-to-another/description/) | Write the route from one binary tree node to another using up, left and right moves. |

### 11. Overlapping matches

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1753 · String Matching](https://cses.fi/problemset/task/1753/) | Count all pattern occurrences in a long string including overlaps. |
| [CSES 1732 · Finding Borders](https://cses.fi/problemset/task/1732/) | List every positive proper prefix length that also ends the string. |
| [LeetCode 28 · Find the Index of the First Occurrence in a String](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/) | Return the first starting index of a nonempty needle. |
| [LeetCode 1392 · Longest Happy Prefix](https://leetcode.com/problems/longest-happy-prefix/) | Return only the longest nonempty proper prefix also matching a suffix, or empty if absent. |
| [LeetCode 3455 · Shortest Matching Substring](https://leetcode.com/problems/shortest-matching-substring/description/) | Find the shortest occurrence of a template with two arbitrary-length wildcards. |

### 12. Mutable sums

| Exercise | Reasoning focus |
| --- | --- |
| [CSES 1648 · Dynamic Range Sum Queries](https://cses.fi/problemset/task/1648/) | Support point assignments and inclusive sum queries in a one-based array. |
| [CSES 1651 · Range Update Queries](https://cses.fi/problemset/task/1651/) | Support inclusive range increments but ask only for individual values. |
| [LeetCode 315 · Count of Smaller Numbers After Self](https://leetcode.com/problems/count-of-smaller-numbers-after-self/) | Count smaller values to the right of every position. |
| [LeetCode 327 · Count of Range Sum](https://leetcode.com/problems/count-of-range-sum/) | Count slices whose sums lie between two limits L and U. |
| [LeetCode 1409 · Queries on a Permutation With Key](https://leetcode.com/problems/queries-on-a-permutation-with-key/) | Repeatedly report a key’s current index then move it to the front. |
