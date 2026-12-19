def solve(n, prereqs):
    adj = [[] for _ in range(n)]
    for a, c in prereqs:
        adj[c].append(a)
    for v in range(n):
        seen = set()
        stack = list(adj[v])
        while stack:
            x = stack.pop()
            if x == v:
                return False
            if x not in seen:
                seen.add(x)
                stack.extend(adj[x])
    return True
