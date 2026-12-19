from collections import deque

def solve(n, prereqs):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, c in prereqs:
        adj[c].append(a)
        indeg[a] += 1
    q = deque(v for v in range(n) if indeg[v] == 0)
    done = 0
    while q:
        v = q.popleft()
        done += 1
        for w in adj[v]:
            indeg[w] -= 1
            if indeg[w] == 0:
                q.append(w)
    return done == n
