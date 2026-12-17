# Algorithm content verification report

This report records what was checked in the algorithm and coding content, how it was checked, what passed, and what is still missing. Every number below comes from a command you can rerun.

## How to reproduce

```bash
npm run test:dsa:inventory               # inventory structure (293 records)
npm run test:dsa:handwritten             # handwritten-notes curriculum
npm run test:dsa:completeness-pilot      # topic completeness pilot
npm run audit:solutions                  # runs every data-file solution against its own test cases
```

`audit:solutions` is defined in `package.json` and runs `scripts/verify-solution-records.ts`. It imports every file in `src/data/` that contains `solutionCode` or `referenceSolution`, finds each record that has a JavaScript function and a `testCases` list, runs each test in an isolated VM context with a 2-second timeout, and compares the JSON output against `expected`.

## Results

| Check | Result |
|---|---|
| `dsa-inventory` (293 records, 22 topics, unique slugs, no duplicate titles) | 4 / 4 tests pass |
| `dsa-handwritten` (handwritten-notes curriculum) | 2 / 2 tests pass |
| `dsa-completeness-pilot` | 32 / 32 tests pass |
| `arrays-batch-01` | 1 / 1 test passes |
| `audit:solutions`: solution records found | 99 across 15 data files |
| `audit:solutions`: test cases run | 252 |
| `audit:solutions`: test cases passed | **252** |
| `audit:solutions`: test cases failed | 0 |
| `audit:solutions`: solutions that failed to compile | 0 |

**What this means:** every JavaScript solution that has test cases in `src/data/` returns the expected output on those cases. A test passing does not prove the solution is correct for every input, so the cases are the limit of this check.

## Coverage gap

The verification above covers only the records that carry code. Measured against the 293-problem master inventory:

| Field | Records with it |
|---|---|
| `slug`, `title`, `topic`, `difficulty` | 293 / 293 |
| `solutionCode` or `referenceSolution` | **0 / 293** |
| `testCases` | **0 / 293** |
| `contentStatus = in-progress` | 293 / 293 |

The inventory lists problems, aliases and related titles. It does not yet teach any of them. The inventory test asserts this explicitly: records must not claim authored status. The 99 verified solutions live in separate lesson packs (`algorithmsAdvDp.ts`, `algorithmsAdvGraphs.ts`, `algorithmsMasterCorePack.ts` and others), not in the inventory.

Other gaps found in this review:

- **Languages:** the verifier checks JavaScript only. About 41 data files contain Python-style `def` code, and no Java is verified by any script.
- **Test strength:** the existing test cases are small (about 2.5 per solution: 252 tests across 99 solutions). They do not include random comparisons against a brute-force reference, which is the method taught in `PROBLEM_SOLVING_BRUTE_FORCE_TO_OPTIMAL.md`.
- **Documentation claims:** the README states that a complete topic must meet the Perfect Learning Platform Standard with per-topic sign-off. I did not find per-topic sign-off evidence for the inventory records in the repository.

## Recommended authoring standard for each problem

For a problem to count as verified, it needs all of the following:

1. A written brute-force solution, with its time and memory cost.
2. An optimized solution, with the pattern named and the reason it applies.
3. Test cases including empty input, one element, duplicates, negatives and the no-answer case.
4. A random-comparison test that checks the optimized solution against the brute force on small inputs.
5. A `verified` status set only when the verifier passes on that record.

## Next steps, in order

1. Add a required `bruteForceCode` and a randomized brute-force comparison to the verifier, so the verifier can check optimized solutions against a reference automatically.
2. Author the inventory in topic batches, starting with the topics that have the most existing verified solutions (arrays, dynamic programming, graphs).
3. Wire the verifier into CI, so a record cannot be marked verified unless it passes.
4. Extend the verifier to Python, using `python3 -I`, and add Java when a Java toolchain is available in CI.
