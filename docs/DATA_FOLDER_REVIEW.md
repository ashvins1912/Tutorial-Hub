# Data folder review (src/data)

This review covers the 132 files in `src/data/` (about 7.6 MB, roughly 137,000 lines of TypeScript). Every number below was measured with the command shown next to it. Where a check could not be run here, that is stated.

## Summary

| Check | Result | How measured |
|---|---|---|
| Type errors inside `src/data` | **0** | `tsc --ignoreConfig --noEmit --skipLibCheck src/data/*.ts` |
| Solution code and its test cases | 99 solutions, 252 cases, **all pass** | `npm run audit:solutions` |
| Master inventory structure | 293 records, 22 topics, unique slugs, **all pass** | `npm run test:dsa:inventory` |
| Real `as any` casts | **0** (one text match was prose) | grep for `as any` |
| `@ts-ignore` / `@ts-expect-error` | **0** | grep |
| `FIXME` markers | **0** | grep |
| `TODO` inside a solution | **0** | awk over `solutionCode` / `referenceSolution` blocks |
| `TODO` in starter stubs or hints | 145 | grep and awk classification |
| Duplicate slugs | 1 (`edit-distance`, two modules) | grep for `slug:` |
| Duplicate exported names | 2 names, each in separate modules | grep for `export` |
| Barrel re-export conflicts | **0** | checked both `export *` barrels |

## Details

### Type checking

Running the type checker over `src/data` reports zero errors. The repository-wide run reports 26 errors, but they come from this environment, not from the code:

- 24 are "cannot find module" errors for `react`, `lucide-react` and `@supabase/supabase-js`, because dependencies are not installed here (`npm install` is blocked in this session).
- 2 are `import.meta.env` errors in `src/lib/supabase.ts`. They disappear when the project's `tsconfig.json` loads Vite's client types, which this command bypasses.

These should be rechecked with `npm run lint` in a normal install.

### Verified solutions

The 99 JavaScript solutions in `src/data` carry 252 test cases. All of them pass. This does not prove the solutions are correct for every input, but it is the strongest check available for the code that exists.

### Learner stubs (TODO markers)

All 145 `TODO` markers are learner prompts, not gaps in the content:

- 104 sit inside `starterCode` blocks, and 10 inside `hint` blocks (JavaScript and Java stubs).
- 31 use Python `#` or SQL `--` comments inside starter code in the Python and database lesson files.
- None sits inside a `solutionCode` or `referenceSolution`.

This matches the intent: a starter file shows where the learner should write code.

### Duplicate slugs and names

- **`edit-distance`** appears in two places in `src/data/fuzzyCurriculumModules.ts` (lines 745 and 932). Both point at LeetCode problem 72, with different titles: "Edit Distance (Levenshtein)" and "Edit Distance". Both entries are harmless, but the titles should be made consistent. This is not fixed in this review because it changes app content that the app's own tests have not been run against.
- **`PRACTICE_CHALLENGES`** and **`StoryboardFrame`** are each exported from separate modules. The two barrel files (`springAi2CurriculumData.ts` and `desiMentalModelsData.ts`) re-export their type modules and do not define these names themselves, so there is no conflict.

### Size and language

- The largest files are `dsaCompleteLessons.ts` (about 308 KB), `systemDesignMockInterviewData.ts` (about 208 KB) and `caseStudies30MasterbookData.ts` (about 197 KB). Files this size are hard to review and slow to diff; splitting them by topic would help maintainers.
- 122 of the 132 files contain non-ASCII text. This is expected for curriculum prose, but it means any tool that assumes ASCII will misread them.

## Recommended follow-up

1. Make the two `edit-distance` titles consistent.
2. Run `npm run lint` and the Vite build in an environment with dependencies installed, to confirm the 26 environment errors clear.
3. Split the three largest data files by topic.
4. Add `npm run audit:solutions` to CI, so solution regressions are caught automatically.

## How to reproduce

```bash
npm run audit:solutions
npm run test:dsa:inventory
tsc --ignoreConfig --noEmit --skipLibCheck --jsx react-jsx --target ES2022 --module ESNext --moduleResolution bundler src/data/*.ts
grep -rn -E "\bTODO\b" src/data | wc -l
```
