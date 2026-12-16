"""Compare selected teaching programs to small exhaustive oracles."""
from itertools import product
from pathlib import Path
from runpy import run_path

source = run_path(str(Path(__file__).resolve().parents[2] / 'scripts/interview-examples.py'))
programs = source['DATA']['programs']
solutions = {slug: source['load_program'](slug, example) for slug, example in programs.items()}
checks = 0


def check(slug, expected, *args):
    global checks
    actual = solutions[slug](*args)
    assert actual == expected, (slug, args, actual, expected)
    checks += 1


for n in range(6):
    for values in product([-1, 0, 1], repeat=n):
        a = list(values)
        sums = [sum(a[i:j]) for i in range(n) for j in range(i + 1, n + 1)]
        if n:
            check('arrays-maximum-subarray-kadane-s-algorithm', max(sums), a)
        for target in [-1, 0, 1]:
            check('arrays-subarray-sum-equals-k', sums.count(target), a, target)
        for slug in solutions:
            if slug.startswith('sorting-') and slug.endswith('-sort') and 'radix' not in slug:
                check(slug, sorted(a), a[:])
        check('sorting-radix-sort', sorted(x + 1 for x in a), [x + 1 for x in a])
        for k in range(1, n + 1):
            check('sliding-window-sliding-window-maximum',
                  [max(a[i:i+k]) for i in range(n-k+1)], a, k)
        text = ''.join('abc'[x] for x in a)
        unique = [len(text[i:j]) for i in range(n) for j in range(i+1, n+1)
                  if len(set(text[i:j])) == j-i]
        check('strings-longest-substring-without-repeating-characters', max(unique, default=0), text)

print('Checked', checks, 'small reference comparisons')
