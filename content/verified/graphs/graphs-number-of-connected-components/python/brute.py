def solve(n, edges):
    adj = [[] for _ in range(n)]
    for a, c in edges:
        adj[a].append(c)
        adj[c].append(a)
    seen = [False] * n
    count = 0
    for s in range(n):
        if not seen[s]:
            count += 1
            seen[s] = True
            stack = [s]
            while stack:
                v = stack.pop()
                for w in adj[v]:
                    if not seen[w]:
                        seen[w] = True
                        stack.append(w)
    return count
