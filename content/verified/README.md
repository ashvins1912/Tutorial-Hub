# Verified problem content

Each problem here is authored in four implementations and checked by a script before it can be called verified.

## Layout

```
content/verified/<topic>/<slug>/
  problem.json          statement, complexity notes, examples, fixed and random case rules
  python/brute.py       solve(...) - the reference, written first
  python/optimal.py     solve(...) - the fast version
  java/Brute.java       same algorithm as brute.py, as a stdin/stdout program
  java/Optimal.java     same algorithm as optimal.py, as a stdin/stdout program
```

## Adding a problem

1. Write `problem.json`. Hand-compute at least three `examples`, including an empty input when the problem allows one. These check the brute force against answers worked out by hand, not against another implementation.
2. Write `python/brute.py` first, then `python/optimal.py`.
3. Translate both into Java with the same line-based I/O: each input is one line of comma-separated integers (an empty line means an empty array), and each answer is one output line (`true`/`false`, an integer, or comma-separated integers).
4. Run `npm run audit:verified`. A problem is verified only when every check passes.

## Output kinds

- `bool`: printed as `true` or `false`
- `int`: printed as a decimal integer
- `int_array`: printed as comma-separated integers, with an empty line for an empty array

## Running the checks

```bash
npm run audit:verified
```

The runner is `scripts/verify-verified-content.py`. It needs `python3`, `javac` and `java`.
