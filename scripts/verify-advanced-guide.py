#!/usr/bin/env python3
"""Test the code blocks in docs/ADVANCED_ALGORITHMS_GUIDE.md against brute force.

Every ```python block whose first line is "# algo: <name>" is executed in its own
namespace, then compared with a brute-force reference on seeded random inputs.
A block fails if it raises or disagrees with the reference on any case.

Run from the repository root:  python3 scripts/verify-advanced-guide.py
"""
import itertools
import math
import os
import random
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DOC = os.path.join(ROOT, 'docs', 'ADVANCED_ALGORITHMS_GUIDE.md')
CASES = 400
SEED = 2026
INF = float('inf')


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def floyd(n, edges):
    """Brute-force all-pairs distances (handles negative weights; detects negative cycles)."""
    d = [[INF] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    for u, v, w in edges:
        d[u][v] = min(d[u][v], w)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d


def test_monotonic_stack(ns, rng):
    for _ in range(CASES):
        nums = [rng.randint(-5, 5) for _ in range(rng.randint(0, 9))]
        want = [next((j for j in range(i + 1, len(nums)) if nums[j] > nums[i]), -1)
                for i in range(len(nums))]
        check(ns['next_greater'](nums) == want, 'next_greater(%r)' % nums)
        heights = [rng.randint(0, 6) for _ in range(rng.randint(0, 9))]
        best = 0
        for i in range(len(heights)):
            for j in range(i, len(heights)):
                best = max(best, min(heights[i:j + 1]) * (j - i + 1))
        check(ns['largest_rectangle'](heights) == best, 'largest_rectangle(%r)' % heights)


def test_sliding_window_max(ns, rng):
    for _ in range(CASES):
        nums = [rng.randint(-9, 9) for _ in range(rng.randint(0, 12))]
        k = rng.randint(1, len(nums) + 2)
        want = [max(nums[i:i + k]) for i in range(max(0, len(nums) - k + 1))]
        got = ns['max_window'](nums, k)
        check(got == want, 'max_window(%r, %d) = %r, want %r' % (nums, k, got, want))


def test_kruskal(ns, rng):
    for _ in range(CASES):
        n = rng.randint(1, 6)
        edges = []
        for _ in range(rng.randint(0, 8)):
            u, v = rng.randrange(n), rng.randrange(n)
            edges.append((u, v, rng.randint(0, 9)))
        best = -1
        for combo in itertools.combinations(edges, n - 1):
            parent = list(range(n))

            def find(x):
                while parent[x] != x:
                    x = parent[x]
                return x
            ok = True
            total = 0
            for u, v, w in combo:
                ru, rv = find(u), find(v)
                if ru == rv:
                    ok = False
                    break
                parent[ru] = rv
                total += w
            if ok and len({find(x) for x in range(n)}) == 1:
                best = total if best == -1 else min(best, total)
        got = ns['kruskal'](n, edges)
        check(got == best, 'kruskal(%d, %r) = %r, want %r' % (n, edges, got, best))


def test_dijkstra(ns, rng):
    for _ in range(CASES):
        n = rng.randint(1, 6)
        edges = [(rng.randrange(n), rng.randrange(n), rng.randint(0, 9)) for _ in range(rng.randint(0, 12))]
        src = rng.randrange(n)
        d = floyd(n, edges)
        want = [int(d[src][v]) if d[src][v] != INF else -1 for v in range(n)]
        got = ns['dijkstra'](n, edges, src)
        check(got == want, 'dijkstra(%d, %r, %d) = %r, want %r' % (n, edges, src, got, want))


def test_topological_sort(ns, rng):
    for _ in range(CASES):
        n = rng.randint(1, 6)
        edges = [(rng.randrange(n), rng.randrange(n)) for _ in range(rng.randint(0, 10))]
        # A cycle exists iff some node reaches itself through at least one edge.
        has_cycle = any(cyc(n, edges, i) for i in range(n))
        order = ns['topo_order'](n, edges)
        if has_cycle:
            check(order is None, 'topo_order should be None for %r' % (edges,))
        else:
            check(order is not None and sorted(order) == list(range(n)),
                  'topo_order not a permutation for %r: %r' % (edges, order))
            pos = {node: i for i, node in enumerate(order)}
            check(all(pos[u] < pos[v] for u, v in edges), 'order breaks an edge: %r %r' % (edges, order))


def cyc(n, edges, start):
    """True iff start can reach itself through one or more edges."""
    seen = set()
    stack = [v for u, v in edges if u == start]
    while stack:
        x = stack.pop()
        if x == start:
            return True
        if x in seen:
            continue
        seen.add(x)
        stack.extend(v for u, v in edges if u == x)
    return False


def test_bellman_ford(ns, rng):
    for _ in range(CASES):
        n = rng.randint(1, 6)
        edges = [(rng.randrange(n), rng.randrange(n), rng.randint(-3, 9)) for _ in range(rng.randint(0, 10))]
        src = rng.randrange(n)
        d = floyd(n, edges)
        negative = any(d[src][v] < INF and d[v][v] < 0 for v in range(n))
        dist, got_negative = ns['bellman_ford'](n, edges, src)
        check(got_negative == negative, 'negative flag wrong for %r src %d' % (edges, src))
        if not negative:
            want = [int(d[src][v]) if d[src][v] < INF else None for v in range(n)]
            check(dist == want, 'bellman_ford(%r, %d) = %r, want %r' % (edges, src, dist, want))


def test_segment_tree(ns, rng):
    for _ in range(CASES // 4):
        n = rng.randint(1, 12)
        values = [rng.randint(-5, 9) for _ in range(n)]
        tree = ns['SegmentTree'](list(values))
        for _ in range(40):
            if rng.random() < 0.4:
                i, x = rng.randrange(n), rng.randint(-5, 9)
                values[i] = x
                tree.update(i, x)
            else:
                l = rng.randrange(n + 1)
                r = rng.randrange(l, n + 1)
                check(tree.query(l, r) == sum(values[l:r]), 'segment query(%d,%d) on %r' % (l, r, values))


def test_fenwick(ns, rng):
    for _ in range(CASES // 4):
        n = rng.randint(1, 12)
        values = [0] * n
        fen = ns['Fenwick'](n)
        for _ in range(40):
            if rng.random() < 0.5:
                i, delta = rng.randrange(n), rng.randint(-4, 6)
                values[i] += delta
                fen.add(i, delta)
            else:
                c = rng.randint(0, n)
                check(fen.prefix(c) == sum(values[:c]), 'fenwick prefix(%d) on %r' % (c, values))


def test_manacher(ns, rng):
    for _ in range(CASES):
        s = ''.join(rng.choice('ab') for _ in range(rng.randint(0, 12)))
        best = 0
        for i in range(len(s)):
            for j in range(i + 1, len(s) + 1):
                t = s[i:j]
                if t == t[::-1]:
                    best = max(best, len(t))
        check(ns['longest_palindrome'](s) == best, 'longest_palindrome(%r) want %d' % (s, best))


def test_kmp(ns, rng):
    for _ in range(CASES):
        text = ''.join(rng.choice('ab') for _ in range(rng.randint(0, 15)))
        pattern = ''.join(rng.choice('ab') for _ in range(rng.randint(1, 4)))
        want = [i for i in range(len(text) - len(pattern) + 1) if text[i:i + len(pattern)] == pattern]
        got = ns['kmp_find_all'](text, pattern)
        check(got == want, 'kmp(%r, %r) = %r, want %r' % (text, pattern, got, want))


def test_trie(ns, rng):
    for _ in range(CASES // 4):
        words = [''.join(rng.choice('ab$') for _ in range(rng.randint(0, 4))) for _ in range(rng.randint(0, 6))]
        trie = ns['Trie']()
        for w in words:
            trie.insert(w)
        for _ in range(20):
            q = ''.join(rng.choice('ab$') for _ in range(rng.randint(0, 4)))
            check(trie.search(q) == (q in words), 'search(%r) with %r' % (q, words))
            check(trie.starts_with(q) == any(w.startswith(q) for w in words),
                  'starts_with(%r) with %r' % (q, words))


def test_bitmask_dp(ns, rng):
    for _ in range(CASES // 8):
        n = rng.randint(1, 6)
        dist = [[0 if i == j else rng.randint(1, 9) for j in range(n)] for i in range(n)]
        best = INF
        others = list(range(1, n))
        for perm in itertools.permutations(others):
            path = [0] + list(perm) + [0]
            cost = sum(dist[path[i]][path[i + 1]] for i in range(n))
            best = min(best, cost)
        if n == 1:
            best = 0
        got = ns['min_cycle_tour'](dist)
        check(got == best, 'min_cycle_tour(%r) = %r, want %r' % (dist, got, best))


def test_lca(ns, rng):
    for _ in range(CASES // 4):
        n = rng.randint(1, 10)
        parent = [0] + [rng.randrange(i) for i in range(1, n)]
        lca = ns['build_lca'](parent)

        def ancestors(v):
            out = [v]
            while parent[out[-1]] != out[-1]:
                out.append(parent[out[-1]])
            return out
        for _ in range(20):
            u, v = rng.randrange(n), rng.randrange(n)
            au = set(ancestors(u))
            want = next(x for x in ancestors(v) if x in au)
            got = lca(u, v)
            check(got == want, 'lca(%d, %d) on %r = %r, want %r' % (u, v, parent, got, want))


def test_sparse_table(ns, rng):
    for _ in range(CASES // 4):
        n = rng.randint(1, 12)
        values = [rng.randint(-9, 9) for _ in range(n)]
        range_min = ns['build_sparse'](values)
        for l in range(n):
            for r in range(l, n):
                check(range_min(l, r) == min(values[l:r + 1]), 'range_min(%d,%d) on %r' % (l, r, values))


TESTS = {
    'monotonic-stack': test_monotonic_stack,
    'sliding-window-max': test_sliding_window_max,
    'union-find-kruskal': test_kruskal,
    'dijkstra': test_dijkstra,
    'topological-sort': test_topological_sort,
    'bellman-ford': test_bellman_ford,
    'segment-tree': test_segment_tree,
    'fenwick-tree': test_fenwick,
    'manacher': test_manacher,
    'kmp': test_kmp,
    'trie': test_trie,
    'bitmask-dp': test_bitmask_dp,
    'binary-lifting-lca': test_lca,
    'sparse-table': test_sparse_table,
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
    names = [name for name, _ in found]
    failures = 0
    for name, code in found:
        rng = random.Random(SEED)
        ns = {'__name__': 'guide_' + name.replace('-', '_')}
        try:
            exec(compile(code, name, 'exec'), ns)
            if name not in TESTS:
                raise AssertionError('no test registered for this block')
            TESTS[name](ns, rng)
            print('PASS %s' % name)
        except Exception as exc:  # report every failure, not just the first
            failures += 1
            print('FAIL %s: %s' % (name, exc))
    missing = sorted(set(TESTS) - set(names))
    for name in missing:
        failures += 1
        print('FAIL %s: test exists but the guide has no block' % name)
    print('%d block(s) checked; %s' % (len(found), 'all passed' if failures == 0 else '%d failure(s)' % failures))
    return 0 if failures == 0 else 1


if __name__ == '__main__':
    sys.exit(main())
