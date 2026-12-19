def solve(n, flights, src, dst, k):
    adj = [[] for _ in range(n)]
    for a, c, p in flights:
        adj[a].append((c, p))
    best = [float('inf')]

    def go(v, cost, used):
        if v == dst:
            best[0] = min(best[0], cost)
            return
        if used == k + 1:
            return
        for w, p in adj[v]:
            go(w, cost + p, used + 1)

    go(src, 0, 0)
    return -1 if best[0] == float('inf') else best[0]
