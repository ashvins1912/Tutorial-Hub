# DSA Arcade

Open DSA Games, search by number, title, topic or difficulty, then choose Play. Match foundation cards, order the pipeline and submit code. Samples are for practice. Completing the mission requires both puzzles and a full passing submission. The Learning Coach also launches these missions from the corresponding topics.

| Difficulty | Missions |
| --- | ---: |
| Easy | 55 |
| Medium | 174 |
| Hard | 71 |
| Total | 300 |

The original ten IDs and progress remain intact. The other 290 missions cover 28 pattern IDs and 108 algorithm IDs. Each topic has at least two tasks with different return contracts. Some advanced tasks isolate a single operation, such as identifying level edges before implementing a blocking flow. Completing the set does not establish mastery of every algorithm.

## Judge

Choose JavaScript, Python or Java in Code Judge. The starter defines the signature. New missions accept one flat integer array and return an integer. Pair and triple records occupy consecutive positions. The original ten use their own signatures. Java expects static methods inside a supplied Main class with java.util imported. Drafts are saved locally by language. Worked references are JavaScript.

The app serves Pyodide and Java WebAssembly assets under /judge from installed packages. Deploy the whole dist directory. Python and Java load on demand and have a 45-second limit including setup. Java requires WebAssembly GC and supports the TeaVM library subset. Imported custom problems retain their JavaScript judge.

These are browser practice workers. Only run trusted code. Hidden cases are bundled with the client and can be inspected. The results are unsuitable for tamper-resistant certification. Original JavaScript missions retain heuristic complexity feedback. For output-only evaluation the 500 code points come from correctness, with no inferred efficiency score.

## Verification

Run npm run test:learning-engine with JDK 21, then npm run test:study-browser with Chrome, playwright-core and axe-core available. Run npm run lint and npm run build before shipping.

The bank stores fixed inputs and expected outputs produced during authoring. Tests replay all 3,232 cases, check every topic route and language signature, and compare selected references with separate controls. Replaying the author's answers catches regressions but cannot independently prove every answer. When adding a task, check its constraints, answer contract and complexity against a second implementation or hand-worked examples.
