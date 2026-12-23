# DSA Content Consolidation Audit & Single-Reader Architecture

**Author role:** Technical Author & Information Architect  
**Goal:** Eliminate scattered DSA reading across multiple tabs so a learner can read, trace, study code templates, review pitfalls, and pick practice problems for any DSA topic in **one single readable place**.

---

## 1. Diagnosis: Where DSA Content Was Scattered

Before this consolidation, reading a single DSA topic (e.g., *Arrays & Hashing*) required hopping across **up to 6 different surfaces**:

| # | Surface / Route | What DSA Content Lived There | Fragmentation Issue |
| --- | --- | --- | --- |
| 1 | `workspace` → **Curriculum** (`CurriculumWorkbench` / `TheoryMentalModelPane`) | 22 core tracks, analogy, constraints, dry-run stepper, code progression, bug traps, mutation ladder | Split across 4 forced tabs (`01 Intuition` → `04 Code & Ladder`); teaser banner kicked readers out to `roadmap`! |
| 2 | `roadmap` → **Mastery Guide (20+450)** (`SeniorMasteryStudySuite`) | 20 full DSA chapters (analogy, signals, pattern tables, Java templates, canonical dry-run, practice) + 450-problem bank | Separate copy of topic reading; 5 companion links kicked readers out to `revision` and `languages`! |
| 3 | `revision` → **Senior Playbook** (`BruteForceSignalsSection` + `CoreArrayPatternsSection`) | Clue-to-pattern table, Boyer-Moore voting (`n/2`, `n/3`), string search, 10 Java array patterns, 12 LC classics, 6 brute-force families, 28 keyword rules, Big-O chart | Core array/string reading buried inside Quick Revision Hub instead of the DSA topic chapters! |
| 4 | `languages` → **Java Toolkit & Custom DS** | Java collections toolkit (6) + 12 Custom Data Structures (LRU, LFU, RandomizedSet, TimeMap, All-O(1), In-Memory FS, Snapshot Array, Hit Counter, Blocking Queue, Consistent Hashing, Bloom Filter, Design Twitter) | Interview DS implementations separated from `Linked Lists`, `Arrays`, `Tries`, `Queues`, and `Heaps`! |
| 5 | `?version=2` Library → **Complete DSA Course (23 lessons)** & **Complete DSA Roadmap (55 topics)** | Narrative first-principles explanations, goals, recognition cues, and common mistakes (`src/data/dsaCompleteLessons.ts`) | Invisible from the main **Curriculum** workspace; only discoverable via the Version 2 reader! |
| 6 | `roadmap` → **4 Other Problem Bank Tabs** (`28-Pattern`, `Product 44 / Master 92`, `Topic & Company 48`, `High-ROI 50`) | Overlapping curated problem lists | Useful as practice filters, but competing with reading tabs inside Topic Bank. |
| 7 | `algorithms` → **Algorithms Studio** (6 tabs: `108-Algo`, `73-Algo Blueprint`, `Pattern Drill`, `Sorting Race`, `Recursion Lab`, `Architecture SVG`) | Deep individual algorithm visualizers & interactive stepping labs | Interactive lab role is distinct, though overlaps conceptually with Curriculum topics. |
| 8 | `pattern-forge`, `dsa-games`, `solver`, `sprint`, `start` | Practice workshops, arcade challenges, problem analyzer, 14-day schedule, beginner Python practice | Valid *practice/tool* surfaces — should NOT duplicate core chapter prose. |

---

## 2. What Was Consolidated Right Now (Single Readable Place)

**Canonical DSA Reading Home:** **`Curriculum` (`workspace`) → `00 Full Read` (default tab)**

Every one of the **22 Curriculum topics** now opens directly into a **single scrollable chapter** with a quick anchor jump strip (`Mental Model` · `Course Deep Dive` · `Senior Guide & Java` · `Core Templates` · `Custom DS` · `Practice Bank` · `Bug Traps`):

1. **Unified Registry:** [`src/data/dsaUnifiedChapterRegistry.ts`](../src/data/dsaUnifiedChapterRegistry.ts) maps **100%** of previously scattered DSA reading records with **zero orphans** (verified by `src/features/topics/dsaUnifiedChapterRegistry.test.ts`):
   - **22 / 22** Curriculum tracks
   - **20 / 20** Senior Mastery Guide chapters (including previously dropped secondary topics: `big-o`, `bst`, `topo-dsu`, `shortest-paths`, `dp-2d-advanced`, `seg-bit-math`)
   - **23 / 23** Complete DSA Course lessons (narrative mental models, goals, recognition cues, common mistakes)
   - **13 / 13** Boyer-Moore & Core Array Pattern Java templates (+ clue-to-pattern table & constraints on `Arrays & Hashing` and `Sorting`)
   - **12 / 12** Custom Data Structures in Java (expandable right inside `Arrays`, `Queues`, `Linked Lists`, `Binary Search`, `Tries`, `Heaps`, `Bit Manipulation`, and `Fuzzy Search`)
   - **Topic-scoped Top-450 Problem Bank** (searchable inline right inside each chapter)
2. **Inline Chapter Renderer:** [`src/features/topics/components/UnifiedDsaChapterExtras.tsx`](../src/features/topics/components/UnifiedDsaChapterExtras.tsx) mounted inside [`src/features/topics/components/TheoryMentalModelPane.tsx`](../src/features/topics/components/TheoryMentalModelPane.tsx) as the default **`00 Full Read`** view, while keeping the 4 focused interactive stage views (`01 Intuition`, `02 Dry-Run`, `03 Build Logic`, `04 Code & Ladder`) accessible alongside it.
3. **Single-Home Navigation Links:**
   - [`src/components/QuickRevisionHub.tsx`](../src/components/QuickRevisionHub.tsx) now routes every `onJumpToTopic` click straight into the unified **`Curriculum`** chapter (`workspace`) instead of `roadmap → senior-guide`.
   - [`src/features/senior-mastery/SeniorMasteryStudySuite.tsx`](../src/features/senior-mastery/SeniorMasteryStudySuite.tsx) displays a primary **Read Complete Chapter in One Place (Curriculum)** button when embedded in Topic Bank.
   - [`src/features/topics/components/CurriculumWorkbench.tsx`](../src/features/topics/components/CurriculumWorkbench.tsx) listens for `workspace` deep-link events so any studio jumps directly to the exact unified chapter.

---

## 3. Recommended Next Consolidation Waves (Structural Cleanup)

These were intentionally kept untouched in this pass to preserve existing routes, bookmarks, saved learner progress, and architectural integrity tests:

1. **Merge the 5 Problem Bank tabs in `roadmap`** (`28-Pattern`, `Product 44 / Master 92`, `Big-Tech 48`, `High-ROI 50`, `Top-450`) into **one deduplicated, filterable Problem Explorer** with collection/company/pattern/difficulty facets (saving learners from checking 5 overlapping tables).
2. **Keep `Quick Revision Hub` strictly for active recall:** Move the full reading tables (`BruteForceSignalsSection` / `CoreArrayPatternsSection`) to be reference overlays only, while keeping spaced-retrieval flashcards, personal notes, and 1-page cheat sheets as the hub's primary focus.
3. **Unify `CompleteDsaCourse` / `CompleteDsaRoadmap` code examples** directly inside the `Full Read` chapter (currently goals, mental model, recognition cues, and pitfalls are rendered inline; code/worked examples remain expandable in `?version=2` Library until verified side-by-side against the Java/Python/TS solutions).
4. **Clear separation of concerns across the sidebar:**
   - **Read & Understand (1 home):** `Curriculum` (`workspace` → `00 Full Read`)
   - **Visualize & Step-Trace (labs):** `Algorithms Studio` (`algorithms`) & right-hand interactive pane in `Curriculum`
   - **Practice & Assess:** `Topic Bank` (unified sheet), `Games Arcade`, `Logic Solver`, `Sprint`
   - **Recall:** `Quick Revision Hub` (flashcards, notes, due review queue)
