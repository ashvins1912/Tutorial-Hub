import heapq

def solve(times, n, k):
    adj = {v: [] for v in range(1, n + 1)}
    for u, v, w in times:
        adj[u].append((v, w))
    dist = {}
    h = [(0, k)]
    while h:
        t, v = heapq.heappop(h)
        if v in dist:
            continue
        dist[v] = t
        for w2, nxt in ((w, x) for x, w in adj[v]):
            if nxt not in dist:
                heapq.heappush(h, (t + w2, nxt))
    if len(dist) < n:
        return -1
    return max(dist.values())
