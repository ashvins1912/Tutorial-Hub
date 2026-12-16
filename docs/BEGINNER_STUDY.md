# Beginner study guide

## First session

From the original app, select **New version** to open `?version=2` in a separate browser tab. Switch back to the original tab to resume unfinished work. **Current app** opens the original home screen in the study tab. The sidebar also offers **Start here** for same-tab study. If you have never written a program, begin with **How a computer runs a program**. You can read the whole example without installing anything. Predict where the calculator stores the result, then use **Explain first line** and **Next line**. Reopen the saved file in your mind. Which information survives a restart?

Pick **Choose a learning path** to follow one goal. Each path adds all earlier lessons it depends on. Select **I practised this** after an attempt. **Continue path** finds the first lesson you have yet to practise. **Next lesson** always follows the complete course. A path is a suggestion and you can open any lesson. The **Review first** links inside other studios open prerequisite explanations without leaving an unfinished exercise.

| Goal | What to make | How to check your work |
|---|---|---|
| Write and test a program | A function adding prices | Try an empty list, a zero price and two calls with the same list. |
| Prepare for coding interviews | A sorted search and a repeat detector | Shuffle the input and explain which assumptions still hold. |
| Design a shopping cart | Two independent carts | Add an item twice to one cart and check the other remains empty. |
| Store orders and handle retries | A Python and SQLite checkout | Repeat one request and confirm the database contains one order. Change the basket under the same key and expect rejection. |
| Release a web service | A release and recovery plan | Identify one failure signal and explain how to handle a lost reply during recovery. |
| Build a search and AI demo | A small set of evidence cards | Answer a supported question, decline an unsupported one and show which new card changes the answer. |

**When you get stuck**, use the linked earlier lesson, then the return button. Read the common mistake and explain exactly where your prediction changed. Follow the source link with its reading prompt. Write a new example with different numbers before trying the transfer task.

The last lesson, bookmarks, goal and review dates are stored in this browser under the current user ID. Clearing site storage removes them. Spaced practice is opt-in and scheduled for days 1, 3, 7, 14 and 30 from the initial attempt. These are reminders and self-reports. The two quick checks per lesson give feedback from the signed-in server. They leave the mastery record unchanged. If the server is unavailable, the lesson, practice and project still work once the page has loaded.

## Try the five labs

| Lesson | Change one thing | Explain the result |
|---|---|---|
| Loops and a running total | Add each price once, then try a zero. | The number of processed items increases even when the total stays the same. |
| Binary search | Look for 23 in the default list, then look for 24. | 23 is at index 5. For 24 the remaining interval eventually becomes empty. Unsorted input is rejected because the search discards half on each step. |
| SQL tables and joins | Switch from INNER to LEFT with both orders assigned to Mira. | Mira matches two orders. Sam adds one row with a missing order. The result has three rows for two customers. |
| A checkout that survives retries | Keep the first order committed, then change the key. | A timeout can hide a successful purchase. A new key can create a second order. Reusing the original key and payload returns the first result. |
| Vectors and cosine similarity | Compare the same direction, a right angle and a zero vector. | Scores are 1 and 0 for the first two cases. The zero vector has no direction so the formula would divide by zero. |

For the checkout project, download **checkout.py** under **Build a checkout with Python and SQL**. Open the file in Python 3.12 IDLE and press F5. The output should be `Total 90`, `Total 90`, then `Orders 1`. The database lasts one run. No external payments, concurrent writers or real customer data are involved.

## Pattern workshops

Open **Pattern workshops** and choose a topic. **Understand** introduces the idea and a reading. **Visualize** has three walkthroughs. Pause on each step and predict what will change. You can also read the complete transcript. **Implement** compares time and memory and gives you a small program in Python, Java or JavaScript. **Practice** has two boundary cases, a debugging task, a problem combining techniques and related coding problems. **Master** asks you to adapt the idea. Write your own solution before revealing the explanation.

For example, when changing a minimum-coin problem into a counting problem, try making 4 from coins of values 1 and 2. The minimum is two coins. The three combinations are four ones, two ones and a two, and two twos. A minimum keeps only the cheapest choice and loses the other ways. Explain why reversing the order of the same coins should leave the count unchanged.

The 84 walkthroughs are authored teaching sequences. A replay can illustrate a different input from the example program. The 84 runnable programs have separate output checks. Self-study tasks and their visible answers cannot certify an unseen assessment. Only the three existing Pattern Forge pilots have published grading. Each of the other 25 topics needs an independent review and private assessment evidence before promotion.

## Offline reading and multiple tabs

Run `npm run export:study` in the repository after installing dependencies. Open `build/Tutorial-Hub-workbook.html` in a browser. It includes the paths, lessons, project, reading guides, pattern workshops, interview solutions and PDF page notes. Expand a section to see its examples. Interactive labs, quick-check feedback and saved progress require the application. External references need an internet connection.

In the application, open a second study tab with the same browser and account. Bookmark a lesson, switch to another lesson in the second tab, and record practice there. Both tabs should reflect the saved lessons and practice count while keeping their own reading positions. If browser storage is unavailable, changes can last only in the current tab.

## Interview practice

Open **Python practice** and choose **Arrays → Two Sum**. Read the question before expanding the hint. For the input [3, 3] and target 6, you need two different positions. At the first 3 the lookup table is empty. Saving position 0 makes it available at the second 3. That lookup returns [0, 1]. With only one 2 and target 4, the table is empty at the only lookup, so the answer is [].

Use **Next step** to follow the first call. Each highlighted line is about to execute. The display includes up to five selected simple variables and up to 24 recorded lines. Use **Download Python example** and open it in Python 3.12 IDLE to run all included calls. Try changing the second 3 to 4. Why does the first result become empty? Change the target to 7 to recover the pair.

A question can appear under more than one topic. The 293 entries share 263 distinct programs with 530 example calls. Each program states its own input conventions. For example, some list problems use a table of indices to make shared links visible. The coding platform may expect node objects instead. Some hints describe an alternative approach. Keep the practice examples separate from submission code and check the source problem before adapting a program.

### Maintaining the examples

Edit [the program data](../src/features/start/interviewPrograms.json) by slug. Use an alias only when the task and its assumptions are identical. Each call consists of literal example arguments for `solve`. The Python test executes checked-in curriculum code locally and checks the exact printed representation of every return value. After reviewing edits, run `python3.12 -I scripts/interview-examples.py --write` to refresh the trace file, inspect the changed steps and rerun without `--write`. The independent comparisons in [interview-reference.py](../tests/content-authoring/interview-reference.py) use small exhaustive inputs for selected algorithms. The browser reads snapshots and never executes submitted Python.

## Coverage and review boundaries

| Location | Included | Review still required |
|---|---|---|
| Start here | 14 foundation lessons and 10 applied lessons with examples, prerequisite links, practice, target readings and 48 checks | Independent technical and teaching review of each version, followed by beginner trials |
| Existing studios | Prerequisite help for each of the other 24 views, dedicated examples and readings for 23 DSA modules and 13 AI phases | Review individual legacy lessons and exercises, including runtime variants and linked claims |
| Pattern Forge | 28 small problems with guided traces, debugging prompts, transfer tasks and programs in Python 3.12, Java 21 and JavaScript on Node 22 | The three existing reference pilots retain their status. Confirm larger problem constraints, boundary tests, trace agreement and grading before promoting another topic. |
| Interview catalog | 293 practice entries across 22 topics with hints, Python examples, time costs and trace replays | Each official seed entry remains a draft. Verify source statements, constraints, judge compatibility and rubrics before promotion. Live records require a separate review. |
| Four masterbooks | Searchable reading notes for 79 physical pages with links into the original files | Compare every diagram and page with the source and supply accessible equivalents. The summaries omit some details. |
| Inventory | 25 views and all TypeScript curriculum files under source data folders are registered | Inspect the unclassified files in the detailed report for additional learner text. Utilities also appear in that list. |

## Correction log

These are local edits awaiting review. Each row gives a check another reviewer can reproduce and a source for the underlying concept.

| Topic | Reproduction and corrected interpretation | Reading |
|---|---|---|
| Object lifetime | Remove one of two names referring to the same list. The other name still reaches it. Cleanup timing depends on the implementation. | [Python data model, objects and values](https://docs.python.org/3.12/reference/datamodel.html#objects-values-and-types) |
| Price averages | Empty or invalid observations return None. A genuine zero and 100 average to 50. Python booleans need explicit exclusion because bool is a subclass of int. | [Boolean type](https://docs.python.org/3.12/library/stdtypes.html#boolean-type-bool) and [finite values](https://docs.python.org/3.12/library/math.html#math.isfinite) |
| Joins | Match two rows on one side to three with the same key on the other. Count six output pairs in addition to the work of locating candidates. | [PostgreSQL table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN) |
| Transport | Separate ordered bytes on an active TCP connection from proof of a committed application action. Independent QUIC streams can share congestion limits. | [TCP](https://www.rfc-editor.org/rfc/rfc9293.html) and [QUIC congestion control](https://www.rfc-editor.org/rfc/rfc9002.html#section-7) |
| Order retries | Compare a lost reply with a rolled-back transaction. Check key uniqueness and payload agreement, stock changes and event delivery separately. | [AWS, making retries safe](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) and [PostgreSQL transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html) |
| AI math | Compute the cosine for perpendicular vectors and for a zero vector. A score alone cannot establish meaning. Speed comparisons require measured inputs and an environment. | [Cosine similarity formula](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html) and [Python timing](https://docs.python.org/3.12/library/timeit.html) |
| Set similarity | Follow the actual loop for sets {a,b} and {b,c}. One shared item over three distinct items gives 1/3. Define an explicit convention for two empty sets. | [Python set operations](https://docs.python.org/3.12/library/stdtypes.html#set-types-set-frozenset) |

## Authoring and release checks

1. Work in [lessons.ts](../src/features/start/lessons.ts). Keep an existing ID stable. Give the learner a task they can demonstrate. Define each new term before use. Link only earlier prerequisites. Pair a familiar example with the precise rule and say where the analogy stops working.
2. Ask for a prediction. Show each instruction and explain which value changes and why. Specify the environment, inputs and exact output for code. Include a plausible wrong answer, how to diagnose it, an independent attempt and a different application.
3. Link a specific section of the primary documentation or a reputable textbook and give the reader something to look for. Check access, redirects, version and claim support. Record reviewer, date and version in the review evidence. A syntactically valid URL is only a starting point.
4. Keep answer keys in [server/data/startChecks.ts](../server/data/startChecks.ts). Supply two questions and feedback for every choice. Check that public question objects contain only prompts and options. Test an unknown lesson, invalid selection and retry after a failed request.
5. Add changed paths to [the registry](learning-surface-registry.json) and update the matching counts in [the quality audit](learning-content-quality-audit.json). Run `node scripts/reconcile-learning-ledger.mjs --write` and inspect the diff. It preserves existing evidence and rejects silent removal of paths. Use `npm run audit:study` to check the result without editing files.
6. Check keyboard navigation, focus after returning from prerequisites, the static transcript, pause and restart, screen reader output, contrast, 200% zoom, narrow screens, dark mode, cleared storage, expired sign-in and a failed request. Test both a fresh account and a returning learner. Record the device, action, expected behavior and actual result.
7. Ask a beginner to explain a new example, fix a seeded error and solve a changed problem without hints. Repeat after a delay. Record which prerequisite or explanation caused trouble. Keep the unit in pilot status until review evidence supports promotion.

From the project root with Node 22, JDK 21 and Python 3.12 installed, run the following after dependency setup.

```sh
npm run lint
npm run audit:study
npm run export:study
npm run audit:learning-surfaces
npm run audit:learning-content
node --import tsx scripts/study-coverage.mjs --details > /tmp/study-coverage.json
node --import tsx --test --test-concurrency=2 tests/*.test.mjs tests/*/*.test.mjs
npm run build
```

The detailed report includes the five stages per lesson, source paths requiring classification and interview draft status. Static inventory and program output checks cannot determine whether a beginner understood the lesson. Record human evidence separately in [the audit ledger](100_PERCENT_AUDIT_LEDGER.json).
