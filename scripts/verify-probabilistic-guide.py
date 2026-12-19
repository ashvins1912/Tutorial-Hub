#!/usr/bin/env python3
"""Test the code blocks in docs/PROBABILISTIC_DATA_STRUCTURES_GUIDE.md against their guarantees.

Each ```python block tagged "# algo: <name>" runs in its own namespace. Tests use fixed seeds,
so results are repeatable. Statistical checks use bounds that a correct implementation meets
with a wide margin.

Run from the repository root:  python3 scripts/verify-probabilistic-guide.py
"""
import math
import os
import random
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DOC = os.path.join(ROOT, 'docs', 'PROBABILISTIC_DATA_STRUCTURES_GUIDE.md')


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def test_bloom(ns, rng):
    n, m, k = 800, 8000, 5
    bf = ns['BloomFilter'](m, k)
    members = rng.sample(range(10 ** 6), n)
    for x in members:
        bf.add(x)
    check(all(x in bf for x in members), 'bloom filter lost an added item (false negative)')
    member_set = set(members)
    trials = 4000
    probes = [x for x in rng.sample(range(2 * 10 ** 6, 3 * 10 ** 6), trials) if x not in member_set]
    false_positives = sum(1 for x in probes if x in bf)
    rate = false_positives / len(probes)
    expected = ns['BloomFilter'].expected_false_positive_rate(n, m, k)
    check(rate <= max(0.02, 3 * expected), 'bloom false-positive rate %.4f vs expected %.4f' % (rate, expected))


def test_count_min(ns, rng):
    eps, delta = 0.01, 0.01
    width, depth = ns['CountMinSketch'].dimensions(eps, delta)
    cms = ns['CountMinSketch'](width, depth)
    keys = list(range(500))
    weights = [1.0 / (i + 1) for i in keys]  # skewed, like real traffic
    truth = {}
    for _ in range(20000):
        key = rng.choices(keys, weights)[0]
        truth[key] = truth.get(key, 0) + 1
        cms.add(key)
    total = cms.total
    violations = 0
    for key in keys:
        est = cms.estimate(key)
        t = truth.get(key, 0)
        check(est >= t, 'count-min undercounted key %d: %d < %d' % (key, est, t))
        if est - t > eps * total:
            violations += 1
    check(violations / len(keys) <= 0.05, 'count-min error bound violated for %d keys' % violations)


def test_hyperloglog(ns, rng):
    hll = ns['HyperLogLog'](10)
    n = 20000
    items = [rng.randrange(10 ** 12) for _ in range(n)]
    exact = len(set(items))
    for x in items:
        hll.add(x)
    est = hll.estimate()
    check(abs(est - exact) / exact <= 0.15, 'hyperloglog estimate %.0f vs exact %d' % (est, exact))
    before = list(hll.registers)
    for x in items:
        hll.add(x)  # duplicates must not change registers
    check(hll.registers == before, 'hyperloglog changed on duplicate items')
    small = ns['HyperLogLog'](10)
    for x in range(50):
        small.add(x)
    check(abs(small.estimate() - 50) / 50 <= 0.25, 'hyperloglog small-range estimate %.1f' % small.estimate())


def test_reservoir(ns, rng):
    n, k, trials = 10, 3, 2000
    counts = [0] * n
    for _ in range(trials):
        sample = ns['reservoir_sample'](range(n), k, rng)
        check(len(sample) == k and len(set(sample)) == k, 'reservoir sample has wrong size or repeats')
        for x in sample:
            counts[x] += 1
    expected = trials * k / n  # 600
    sigma = math.sqrt(trials * (k / n) * (1 - k / n))
    for x, c in enumerate(counts):
        check(abs(c - expected) <= 5 * sigma, 'reservoir: item %d chosen %d times, expected about %.0f' % (x, c, expected))
    short = ns['reservoir_sample'](range(2), 5, rng)
    check(sorted(short) == [0, 1], 'reservoir with fewer items than k must return all of them')


def test_skip_list(ns, rng):
    sl = ns['SkipList'](random.Random(7))
    model = set()
    for _ in range(3000):
        op = rng.random()
        x = rng.randrange(300)
        if op < 0.5:
            check(sl.insert(x) == (x not in model), 'insert(%d) return value' % x)
            model.add(x)
        elif op < 0.8:
            check(sl.delete(x) == (x in model), 'delete(%d) return value' % x)
            model.discard(x)
        else:
            check((x in sl) == (x in model), 'contains(%d)' % x)
    check(sl.to_list() == sorted(model), 'skip list contents differ from the sorted set')
    check(sl.size == len(model), 'skip list size counter is wrong')


TESTS = {
    'bloom-filter': test_bloom,
    'count-min-sketch': test_count_min,
    'hyperloglog': test_hyperloglog,
    'reservoir-sampling': test_reservoir,
    'skip-list': test_skip_list,
}


def blocks(text):
    for match in re.finditer(r'```python\n(.*?)```', text, re.S):
        code = match.group(1)
        header = re.match(r'# algo: (\S+)', code)
        if header:
            yield header.group(1), code


def main():
    with open(DOC, encoding='utf-8') as fh:
        found = list(blocks(fh.read()))
    failures = 0
    for name, code in found:
        ns = {'__name__': 'guide_' + name.replace('-', '_')}
        try:
            exec(compile(code, name, 'exec'), ns)
            if name not in TESTS:
                raise AssertionError('no test registered for this block')
            TESTS[name](ns, random.Random(2026))
            print('PASS %s' % name)
        except Exception as exc:
            failures += 1
            print('FAIL %s: %s' % (name, exc))
    missing = sorted(set(TESTS) - {n for n, _ in found})
    for name in missing:
        failures += 1
        print('FAIL %s: test exists but the guide has no block' % name)
    print('%d block(s) checked; %s' % (len(found), 'all passed' if failures == 0 else '%d failure(s)' % failures))
    return 0 if failures == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
