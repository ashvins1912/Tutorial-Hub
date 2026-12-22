# Version 2 learning library

Choose **New version** in the app header. This opens `?version=2` in another tab. The first screen has six subjects, search, a **Guided study** link and links to the original interactive studios. Use **Current app** to return to the original home. Shared problems and published lessons retain their own entry routes.

## Where to start

- **First time programming** — Select **Guided study** and start with **How a computer runs a program**. Predict the first result before revealing it. Use **Review first** for prerequisites. The [beginner study guide](BEGINNER_STUDY.md) explains the paths, labs and checks.
- **DSA** — Choose **Data structures & algorithms** → **Complete DSA course** → **2. Arrays**. Follow the worked example and change one input. In **DSA mastery roadmap**, pick the matching topic to check prerequisites and record practice. Use the Algorithm lab for traces and Python interview practice for boundary cases.
- **System design** — Open **System design academy** and begin with high-level versus low-level design. Follow one request through a case such as Netflix, then open **System Design Studio** for its interactive view. Compare the cost of a cache miss with a hit and identify where stale data could matter.
- **AI engineering** — Start with Python and array shapes in the foundations collection. Search for **NumPy arrays** and open the lesson in **AI Academy**. Try predicting the output shape of a matrix product. Later phases include deep learning, retrieval, agents, serving, fine-tuning and accelerators.

Search matches titles, summaries, module names and identifiers. Clear the search to browse all collections within a subject. **Previous** and **Next** follow the source order. **Return to reading** takes you from a studio back to the selected entry. Some studios support opening a specific lesson, others open their related lab or tab. Interactive tools, account history, published content and collaboration use the original application components and services.

## What changed

The earlier new-version route opened 24 introductory lessons. Its coverage check counted a first exercise per studio. That left the full course and roadmap components unreachable through the new landing page. The library now reads the same content objects used by the studios and exposes both DSA components with their own progress controls. The guided course remains at `?version=2&view=start`.

| Subject | Original studios | Collections | Indexed entries | Examples |
| --- | ---: | ---: | ---: | --- |
| Data structures & algorithms | 7 | 65 | 2,649 | 23 course lessons, 55 roadmap topics, 22 workbench topics, 108 algorithms, 28 patterns, 20 Senior Mastery Guide topics + 450 problems, 293 Python questions, recursion traces |
| System design | 3 | 51 | 668 | 103 academy topics, 30 cases, 30 backend days, 29 microservices lessons, 15 Senior SD apps + 12 core blocks, architecture and database diagrams |
| AI engineering | 2 | 37 | 526 | 157 academy lessons across 13 phases, five studio phases, 20 agent chapters, 200 questions, Spring AI and four PDF companions |
| Programming & web | 5 | 35 | 375 | Languages, object design, full-stack, FDE academy (10 phases, 36 lessons), concurrency and fuzzy search |
| Systems & cloud | 4 | 43 | 329 | Networks, operating systems, database internals, SQL playbook, deployment and incidents |
| Revision & community | 5 | 13 | 226 | Beginner lessons, analogies, Senior Playbook & signals, and learning paths. Revision, community and progress open in their native studios. |
| **Total** | **26** | **244** | **4,773** | Snapshot of checked-in content (`npm run audit:library`) |

Entries can overlap across collections. A quiz, a reference table and a lesson each count as an entry. Nested examples and problems stay with their parent record. These counts measure discoverability. They do not certify technical correctness, a beginner rewrite of each source, all live database variants, or every interaction inside a studio.

### Example links

Append a query to the app home URL. Bookmark the library reader to retain the selected record. Browser history restores previous screens.

- `?version=2&subject=dsa&shelf=dsa-complete-lessons.lessons&item=arrays`
- `?version=2&subject=design&shelf=case-studies&item=netflix`
- `?version=2&subject=ai&shelf=academy-foundations&item=numpy-arrays`

## Verification and maintenance

1. `npm run audit:library` reports counts and studio links. Run `npm run --silent audit:library -- --details > build-library.json` to list every collection and item URL.
2. `node --import tsx --test tests/content-authoring/library.test.mjs` compares all registered studios and every list in the 26 canonical bundles to the library. It checks ordering, URL round trips, global search targets, safe rendering of source data, hydrated replacement and curriculum IDs.
3. [Run the browser fixture](BEGINNER_STUDY.md#repeatable-integration-checks) to open the original studios, follow course, case and AI links, refresh a lesson, go back and check mobile and keyboard use. It uses a test identity and local content. Live sign-in, private data and external URLs require separate checks.
4. `npm run export:library` creates `build/library/index.html`, collection pages, the guided workbook and four source PDFs. Keep that folder together. The offline version is for reading. Use the app for simulations, scoring, audio and progress.
5. Keep canonical bundle mappings in `src/features/library/catalog.ts`, studio-specific teaching material in `supplement.ts` and studio links in `navigation.ts`. Reuse original data rather than copying lesson text. Assign stable IDs to new records. Reader links for records without an ID fall back to position and may change if reordered. Update counts after curriculum changes.
