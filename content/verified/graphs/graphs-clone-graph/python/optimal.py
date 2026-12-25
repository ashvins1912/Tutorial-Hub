from collections import deque
def solve(adj):
    n = len(adj)
    norm_adj = [sorted(set(v % n for v in row)) for row in adj]
    clones = {}
    for start in range(n):
        if start in clones:
            continue
        clones[start] = []
        q = deque([start])
        while q:
            u = q.popleft()
            for v in norm_adj[u]:
                if v not in clones:
                    clones[v] = []
                    q.append(v)
                clones[u].append(v)
    return [sorted(clones[i]) for i in range(n)]
