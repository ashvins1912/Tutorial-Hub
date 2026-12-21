# Brain Drill

Open DSA Games → Brain Drill. Choose an unlocked problem or take the recommendation. A five-minute warmup runs on one continuous clock across drills. Finish each round before it ends to bank the result. Untimed practice outside the warmup counts toward skills and unlocks without speed points.

| Skill | Drills | Decision to explain |
| --- | --- | --- |
| Arrays & hashing | Receipt pairs, Duplicate alerts, Balanced ledger | Store counts for multiplicity, positions for distance and prefix frequencies for signed sums. |
| Two pointers | Exact fare, Mirror check, Lifeboats | Prove why each endpoint can be discarded before moving it. |
| Sliding window | Rolling sales, Unique run, Minimum delivery run | Distinguish fixed width, duplicate eviction and repeated shrinking under positivity. |
| Trees & graphs | Tree batches, Nearest station, Minimum transfers | Separate levels, seed all sources when required and preserve FIFO for unit costs. |
| Dynamic programming | Stair routes, Coin combinations, Nonadjacent rewards | Define the base case, decide whether order matters and identify which earlier optimum is legal. |

## Play and scoring

1. Select all decisive phrases within 35 seconds. Read the constraint as well as the requested output.
2. Choose a pattern within 15 seconds. Feedback explains all four options.
3. In 75 seconds drag the blocks or move them with arrows. The first mismatch is checked against the authored sequence. Other equivalent algorithms are outside this exercise.
4. In 60 seconds debug a single changed line in the corrected sequence. Play or step through the authored snapshots. These illustrate the fault and do not execute arbitrary code.

Pass with a correct match and at least three correct stages. Pass all three problems at a node and replace the quadratic block with a correct linear alternative to unlock the next node. The work bar uses simulated units for 10,000 items. It is not a benchmark.

A completed timed round earns 10 XP per correct stage. Consecutive matches within eight seconds multiply the match points up to three times. Only the improvement over the day's best on that problem is credited. Each duel pays 100 XP once. Streaks count consecutive UTC dates with XP.

## Engine connections

- The shared transition function validates each action. Keyword, pattern, sequence and trace results update the local Learning Coach's application, recognition, logic and debugging evidence. A duel updates efficiency on its linked topic. The coach profile is browser-local and separated by account.
- The next drill prioritizes due reviews, then combines unlocked progress, stage accuracy, coach weaknesses and recency. A pattern miss restarts that family's schedule. It uses days 1, 3 and 7 from the shared mastery schedule. Early repeats and the original question cannot advance it. Late reviews remain at least a day apart.
- The debrief requests a same-topic exercise from the learning engine when mapped, otherwise a same-topic reasoning round. Intelligence search supplies related DSA links separately. Follow-ups are unscored.
- Guests use browser storage. Signed-in players use the Supabase session and GET/POST /api/dsa-games/brain. MongoDB stores the current drill, progress and review state per user. The server uses its clock and a revision check to reject concurrent stale writes. Development can use volatile memory. Production requires MongoDB.
- The daily board shows ten random aliases ranked by XP. Optionally set BRAIN_REDIS_REST_URL and BRAIN_REDIS_REST_TOKEN on the server to cache only these rows for 30 seconds via Redis REST. Reads fall back to MongoDB. Guest activity stays separate.
- Answers ship with the educational client. Treat rankings as practice feedback. Neither scores nor the radar establish interview readiness.
