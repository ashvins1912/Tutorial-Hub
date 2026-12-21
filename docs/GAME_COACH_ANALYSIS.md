# Learning Coach and intelligence engine review

## What connects the engines

Open AlgoForge Arcade → Learning Coach, or use Guided practice on a Full App Mastery card. The coach uses the catalog ID as its join key. Standalone play also emits evidence. A guided session moves from reasoning and its mandatory correction queue to subject practice, a related challenge and a linked game. The learner confirms the transition after reading the drill debrief. Arcade opens the visualizer, advances from foundation to pipeline to code on successful placement and returns after the full judge passes. SQL and architecture failures stay open for correction. A focused quiz returns after the answer explanation.

| Component | Role | Boundary |
| --- | --- | --- |
| GenericIntelligenceEngine | Searches an index of 370 game topics with normalized terms, lexical and fuzzy matching, graph propagation, cache and fusion | Results are suggestions. Exact catalog titles take precedence. Search never awards points or chooses a judge. |
| IntelligentLearningEngine | Generates seeded follow-up questions for 17 explicit topic aliases covering 15 concept templates | The coach supplies the current score and seed. A missing difficulty blueprint can fall back to the first template. Difficulty labels do not guarantee that every generated instance is harder. |
| Reasoning Lab | Records recognition, logic, application and edge cases from first attempts | The written defense remains self-assessed. The coach stores scores only. Corrections do not overwrite the original reasoning card. A later assessed drill can update a skill. |
| Workshop and tutor data | Supply debugging, comparison, changed assumptions and cost questions for 28 core patterns and 108 algorithms | The 168 pattern/problem selections share some exercises. Other subjects use track cases and topic-specific curriculum questions. |
| Judge adapters | Map 10 built-in coding missions, 6 SQL exercises and 16 crisis scenarios to curriculum topics | Guided routing uses an explicit association. Imported coding challenges without an association receive no coach credit. SQL checks clauses and executes on disposable SQLite databases. Architecture scores are simulated. |
| Quiz Blitz | 379 questions including a source-linked question for every catalog item | 337 topics initially route to a focused quiz, 14 to Arcade, 5 to SQL and 14 to crisis simulation. A quiz provides retrieval practice, not evidence of executing code. |

The catalog and coach use one explicit routing table. An unmapped topic opens its own question. Generic subject warm-ups are excluded from topic scores. A related exercise may still test only one part of a larger topic. The legacy XP, badge and manual mastery records remain separate from the coach's skill estimates.

## How a decision is made

1. Store the latest 0–100 score for each measured skill. Full code submissions use the fraction of tests passed. A passing submission receives 50 points for each optimal time and space estimate. Samples save the draft without scoring. A completed puzzle loses 20 points per mistake down to zero.
2. Average the measured skills within a topic, then average attempted topics equally. One correct quiz can yield 100% on a single measured skill. Check the skill breakdown and topic coverage before interpreting the result.
3. Below 50%, shorten transfer practice. At 50% add applied work. At 75% add harder boundary or counting problems. Repeat a weak reasoning skill using another variant. A mixed five-minute interview samples five distinct topics in the subject, prioritizing weak and due work. Unanswered questions score zero when the debrief is saved.
4. Put due topics first and sort by weaker score, then earliest deadline. At least 80% on both the current event and the topic advances a due review. Intervals are 1, 3, 7, 14 and 30 days. Early successes do not extend the deadline. A miss resets the streak and shortens the deadline to at most a day. The schedule is evaluated when the coach renders.
5. Browser storage uses tutorial-hub.coach.v1. Progress is local to the browser origin and can be shared by people using the same browser profile. There is no account sync, background notification or historical reconstruction from older XP. Storage failures fall back to session memory.

## Retrieval and validation evidence

The fixed probes in coach.test.ts used one acceptable target each. Target ranks in test order were 1, 1, 1, 1, 1, 1, 1, 2, 3, 1, 2, 2, 1, 1, 1. Eleven of fifteen ranked first and all fifteen were within three. The unrelated token probe returned no suggestions. The rate limiting query initially preferred a combined analogy topic. Prioritizing exact titles moved the requested concept first. Adding cache eviction as a search tag moved the cache algorithm to first on that probe. These are developer-selected checks. Independent relevance, learner retention, interview readiness and learning gains remain unmeasured.

Run npm run test:learning-engine with Java 21, Node 22 and Python 3.12. The engine tests cover every catalog item, all three practice bands, interview membership, quiz references, invalid storage and review intervals. npm run test:study-browser runs the study navigation checks and the isolated 390px game test with Playwright and Chrome. The latter checks real stage transitions, sample exclusion, code submission, SQL retry, crisis mitigation, quiz evidence, interview completion, expiry and persistence. It uses known fixture answers and does not assess human understanding.


## Accuracy audit and regression checks

| Gap in the earlier PR revision | Correction and evidence |
| --- | --- |
| The catalog and coach picked different initial modes on 343 entries | Compare mode and mission IDs for all 370 topics. Require one canonical card in the same domain per topic and verify the parent pattern of each of 168 problem entries. Unknown imported patterns open the workbench. Subject buttons indicate when a specific lesson is unavailable. |
| 230 cards shortened a question, option or rationale | Preserve the full source text. Reject missing and multiple answer keys in generated option lookups. Check unique prompts, nonempty keys and distinct options across 379 cards. |
| SQL could display reference rows following a text match | Require an actual execution in a worker with a ten-second deadline. Compare all six solutions against result fixtures or schema probes. Include nulls, duplicate names, thresholds, ties and unintended updates. Keep expected output explicitly labeled on failure. |
| Array-like objects and type coercion could mislead JavaScript grading | Test array shape, missing slots, duplicates and scalar types independently from runtime complexity estimates. |
| Rebuilding every topic profile on each question | Reuse up to six variant indexes and pre-index quiz references and mission routes. This bounds cache growth. No production latency benchmark was performed. |

### Advanced interview practice

Open Advanced Lab for weighted interval scheduling, shortest signed subarrays, suffix automata, Knuth optimization, rollback union-find and maximum XOR with a binary trie. Each asks for a prediction, shows a state trace and explains the assumptions behind the algorithm. A second solver checks every result before display. Regression tests exercise 1,000 deterministic seeds per lab. Seeds may repeat inputs. These small examples train tracing and counterexample reasoning. They do not score implementation skill or add six topics to the coach denominator.

### Limits of the evidence

Matching IDs verifies routing consistency. A subject link may lead to a broader overview. A related mission covers only part of the concept. SQLite accepts a restricted exercise syntax and finite fixtures can miss incorrect queries. Simulated crises, retrieval quizzes, complexity estimates and self-reviewed explanations cannot establish interview readiness. For a stronger assessment, use unseen problems under time limits and separately grade the implementation, correctness argument, boundary tests and trade-offs. Curriculum-wide factual review by independent experts and learner outcome measurements remain open.

## DSA interview practice sequence

Open Learning Coach → Constraint Switch. Play four problems at a time. Commit to a strategy before predicting a concrete output. Saving the eight answers updates Comparison and Application for each related coach topic. The first missed topic becomes the selection for guided review. A perfect set advances within the level. Implementation runs on the external exercise site and contributes no coach points.

The pattern list has 168 entries. Five new numeric variations per pattern bring the stress round to 168 distinct prompts. These are small exercises for the parent pattern. For an implementation, use the problem link after the debrief. The fifth round for 108 algorithms rotates through the existing tutor follow-ups. Explain the invariant, give a failing input for an alternative and defend the cost before revealing the model answers.

The following 44 LeetCode IDs are additional to the 28-pattern list. The levels describe practice order. The questions and worked examples are original. Reference indexes include [LeetCode](https://leetcode.com/studyplan/top-interview-150/), [NeetCode](https://neetcode.io/practice/practice/neetcode150), [Take U Forward](https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet) and [GeeksforGeeks](https://www.geeksforgeeks.org/dsa/sde-sheet-a-complete-guide-for-sde-preparation/).

| Level | Set | Coding problem | Decision to practise |
| --- | --- | --- | --- |
| Foundations | 1 | [1480. Running Sum of 1d Array](https://leetcode.com/problems/running-sum-of-1d-array/) | A ledger now includes withdrawals. How should a running balance handle them? |
| Foundations | 1 | [744. Find Smallest Letter Greater Than Target](https://leetcode.com/problems/find-smallest-letter-greater-than-target/) | Letters are sorted and may repeat. You need a strictly larger letter. What do you do on equality? |
| Foundations | 1 | [150. Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation/) | A postfix calculator supports subtraction. What does the first pop represent? |
| Foundations | 1 | [232. Implement Queue using Stacks](https://leetcode.com/problems/implement-queue-using-stacks/) | A queue uses input and output stacks. When should input be poured into output? |
| Foundations | 2 | [746. Min Cost Climbing Stairs](https://leetcode.com/problems/min-cost-climbing-stairs/) | You pay for the stair you leave. Starting at 0 or 1 is free. What initializes the minimum cost to reach those two positions? |
| Foundations | 2 | [191. Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/) | A counter should iterate once per set bit of positive n. What clears its lowest one? |
| Foundations | 2 | [169. Majority Element](https://leetcode.com/problems/majority-element/) | A strict majority was guaranteed. Now it may be absent. What must follow pair cancellation? |
| Foundations | 2 | [88. Merge Sorted Array](https://leetcode.com/problems/merge-sorted-array/) | Merge two sorted runs into the first array with unused space at its end. Avoid extra storage. Where do you write first? |
| Patterns | 1 | [219. Contains Duplicate II](https://leetcode.com/problems/contains-duplicate-ii/) | A repeated ID matters only within k positions. Which index should a map retain? |
| Patterns | 1 | [523. Continuous Subarray Sum](https://leetcode.com/problems/continuous-subarray-sum/) | A slice must have length at least two and sum divisible by positive k. Which prefix position should each remainder keep? |
| Patterns | 1 | [16. 3Sum Closest](https://leetcode.com/problems/3sum-closest/) | After sorting and fixing one of three numbers, the current sum is below target. How should you seek a closer sum? |
| Patterns | 1 | [27. Remove Element](https://leetcode.com/problems/remove-element/) | Remove a banned value in place. The caller only reads a prefix. When should the write cursor advance? |
| Patterns | 2 | [1343. Number of Sub-arrays of Size K and Average Greater than or Equal to Threshold](https://leetcode.com/problems/number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold/) | Count fixed windows whose mean reaches a threshold. Avoid rounding. Which comparison works for length k? |
| Patterns | 2 | [713. Subarray Product Less Than K](https://leetcode.com/problems/subarray-product-less-than-k/) | All factors are positive integers. A product must be strictly below k. When k is 1, what can qualify? |
| Patterns | 2 | [1191. K-Concatenation Maximum Sum](https://leetcode.com/problems/k-concatenation-maximum-sum/) | A nonempty array is repeated k times and the best slice may be empty. When can extra whole middle copies strictly improve a crossing sum? |
| Patterns | 2 | [765. Couples Holding Hands](https://leetcode.com/problems/couples-holding-hands/) | Partners are numbered 0–1, 2–3 and so on. Repair adjacent seats with swaps in linear time. What tracks a displaced person? |
| Patterns | 3 | [2406. Divide Intervals Into Minimum Number of Groups](https://leetcode.com/problems/divide-intervals-into-minimum-number-of-groups/) | Intervals are closed. Two reservations may share a group only if they never overlap. When can an earlier group be reused? |
| Patterns | 3 | [1572. Matrix Diagonal Sum](https://leetcode.com/problems/matrix-diagonal-sum/) | A square grid has odd width. Add both diagonals exactly once. Which cell needs special handling? |
| Patterns | 3 | [2095. Delete the Middle Node of a Linked List](https://leetcode.com/problems/delete-the-middle-node-of-a-linked-list/) | An even list must lose the second middle. Start slow and fast at the head. What must you remember before moving slow? |
| Patterns | 3 | [2487. Remove Nodes From Linked List](https://leetcode.com/problems/remove-nodes-from-linked-list/) | Delete each node with a strictly larger value to its right. After reversing, what state decides survival? |
| Patterns | 4 | [901. Online Stock Span](https://leetcode.com/problems/online-stock-span/) | Stock span counts consecutive earlier prices no greater than today plus today itself. What happens on equal prices? |
| Patterns | 4 | [2762. Continuous Subarrays](https://leetcode.com/problems/continuous-subarrays/) | Every pair in a window must differ by at most two. Which condition is sufficient? |
| Patterns | 4 | [35. Search Insert Position](https://leetcode.com/problems/search-insert-position/) | A key may be absent. Which search boundary gives its insertion position in increasing order? |
| Patterns | 4 | [2187. Minimum Time to Complete Trips](https://leetcode.com/problems/minimum-time-to-complete-trips/) | Buses run concurrently and repeat trips. Which feasibility test supports minimum-time search? |
| Patterns | 5 | [1985. Find the Kth Largest Integer in the Array](https://leetcode.com/problems/find-the-kth-largest-integer-in-the-array/) | Numbers arrive as huge decimal strings without leading zeros. Which comparator preserves numeric order? |
| Patterns | 5 | [2462. Total Cost to Hire K Workers](https://leetcode.com/problems/total-cost-to-hire-k-workers/) | Hire from both ends of a queue by cost, breaking ties by original index. Two candidate windows can overlap. How do you refill them? |
| Patterns | 5 | [355. Design Twitter](https://leetcode.com/problems/design-twitter/) | Each author has a time-ordered feed. To show the ten newest posts, what should enter the initial max-heap? |
| Patterns | 5 | [110. Balanced Binary Tree](https://leetcode.com/problems/balanced-binary-tree/) | Height balance must hold at every node. What can a postorder call return for an unbalanced subtree? |
| Patterns | 6 | [515. Find Largest Value in Each Tree Row](https://leetcode.com/problems/find-largest-value-in-each-tree-row/) | Compute one maximum per tree level. All labels may be negative. How should each level begin? |
| Patterns | 6 | [677. Map Sum Pairs](https://leetcode.com/problems/map-sum-pairs/) | A word value can be overwritten. How should its trie prefix sums change? |
| Patterns | 6 | [1162. As Far from Land as Possible](https://leetcode.com/problems/as-far-from-land-as-possible/description/) | Every land cell is a source. Distances are measured by four-direction steps. How should BFS begin? |
| Patterns | 6 | [2115. Find All Possible Recipes from Given Supplies](https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies/) | Recipes depend on ingredients. Some raw ingredients are unavailable. Which initial queue is valid? |
| Patterns | 7 | [1319. Number of Operations to Make Network Connected](https://leetcode.com/problems/number-of-operations-to-make-network-connected/) | Network cables can be moved. Which edges can be taken without splitting the spanning forest? |
| Patterns | 7 | [1334. Find the City With the Smallest Number of Neighbors at a Threshold Distance](https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/) | A city needs the fewest neighbors within a cost budget. Roads are undirected and positive. What counts? |
| Patterns | 7 | [47. Permutations II](https://leetcode.com/problems/permutations-ii/) | Repeated input values must produce unique permutations. After sorting, when should an unused duplicate be skipped? |
| Patterns | 7 | [518. Coin Change II](https://leetcode.com/problems/coin-change-ii/) | Unlimited coins are counted as combinations. Which loop is outermost in one-dimensional tabulation? |
| Advanced | 1 | [55. Jump Game](https://leetcode.com/problems/jump-game/) | You may jump any distance up to the current value. Which summary detects an unreachable gap? |
| Advanced | 1 | [1368. Minimum Cost to Make at Least One Valid Path in a Grid](https://leetcode.com/problems/minimum-cost-to-make-at-least-one-valid-path-in-a-grid/) | Following a grid arrow costs zero. Changing direction costs one. Where should an improved zero-cost neighbor go? |
| Advanced | 1 | [1642. Furthest Building You Can Reach](https://leetcode.com/problems/furthest-building-you-can-reach/) | You can pay positive climbs with bricks or cover any climb with a ladder. Which climbs should receive limited ladders? |
| Advanced | 1 | [307. Range Sum Query - Mutable](https://leetcode.com/problems/range-sum-query-mutable/) | An update sets a new value rather than adding a delta. What should propagate through a Fenwick tree? |
| Advanced | 2 | [699. Falling Squares](https://leetcode.com/problems/falling-squares/) | Falling squares stack only over positive horizontal overlap. Which range operation models a landing? |
| Advanced | 2 | [354. Russian Doll Envelopes](https://leetcode.com/problems/russian-doll-envelopes/) | Envelopes must grow strictly in both dimensions. Sort widths ascending. How should equal widths be ordered before a strict height LIS? |
| Advanced | 2 | [1192. Critical Connections in a Network](https://leetcode.com/problems/critical-connections-in-a-network/) | An undirected DFS returns from child v to parent u. Which bridge test is correct? |
| Advanced | 2 | [847. Shortest Path Visiting All Nodes](https://leetcode.com/problems/shortest-path-visiting-all-nodes/) | An unweighted walk must visit every vertex and can revisit vertices. What makes two search states equivalent? |
