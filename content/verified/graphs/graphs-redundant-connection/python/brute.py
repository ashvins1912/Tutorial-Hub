def solve(edges):
    def connected(sub, a, c):
        adj = [[] for _ in range(5)]
        for x, y in sub:
            adj[x].append(y)
            adj[y].append(x)
        seen = {a}
        stack = [a]
        while stack:
            v = stack.pop()
            for w in adj[v]:
                if w not in seen:
                    seen.add(w)
                    stack.append(w)
        return c in seen

    for i, (a, c) in enumerate(edges):
        if connected(edges[:i], a, c):
            return [a, c]
    return []
