def solve(n, flights, src, dst, k):
    INF = float('inf')
    cur = [INF] * n
    cur[src] = 0
    for _ in range(k + 1):
        nxt = cur[:]
        for a, c, p in flights:
            if cur[a] < INF and cur[a] + p < nxt[c]:
                nxt[c] = cur[a] + p
        cur = nxt
    return -1 if cur[dst] == INF else cur[dst]
