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
