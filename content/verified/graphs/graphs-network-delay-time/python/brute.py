def solve(times, n, k):
    INF = float('inf')
    d = {v: INF for v in range(1, n + 1)}
    d[k] = 0
    for _ in range(n):
        for u, v, w in times:
            if d[u] + w < d[v]:
                d[v] = d[u] + w
    ans = max(d.values())
    return -1 if ans == INF else ans
